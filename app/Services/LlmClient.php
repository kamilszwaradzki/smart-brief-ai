<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class LlmClient
{
    private string $apiKey;
    private string $model;
    private int $maxTokens;
    private float $temperature;

    public function __construct()
    {
        $this->apiKey = config('services.openai.api_key');
        $this->model = config('services.openai.model', 'gpt-4-turbo-preview');
        $this->maxTokens = config('services.openai.max_tokens', 1500);
        $this->temperature = config('services.openai.temperature', 0.7);
    }

    public function analyze(string $input, string $outputType): array
    {
        $prompt = $this->buildPrompt($input, $outputType);

        try {
            $response = Http::timeout(30)
                ->withHeaders([
                    'Authorization' => 'Bearer ' . $this->apiKey,
                    'Content-Type' => 'application/json',
                ])
                ->post('https://api.openai.com/v1/chat/completions', [
                    'model' => $this->model,
                    'messages' => [
                        [
                            'role' => 'system',
                            'content' => 'You are a helpful assistant that analyzes project descriptions and extracts structured information. Always respond with valid JSON only.'
                        ],
                        [
                            'role' => 'user',
                            'content' => $prompt
                        ]
                    ],
                    'max_tokens' => $this->maxTokens,
                    'temperature' => $this->temperature,
                ]);

            if (!$response->successful()) {
                Log::error('OpenAI API Error', [
                    'status' => $response->status(),
                    'body' => $response->body()
                ]);
                throw new \Exception('API request failed: ' . $response->status());
            }

            $data = $response->json();
            $content = $data['choices'][0]['message']['content'] ?? '';

            // Extract JSON from response
            $content = trim($content);
            if (preg_match('/```json\s*(.*?)\s*```/s', $content, $matches)) {
                $content = $matches[1];
            }

            $result = json_decode($content, true);

            if (json_last_error() !== JSON_ERROR_NONE) {
                throw new \Exception('Invalid JSON response from API');
            }

            return $this->validateAndNormalizeResult($result);

        } catch (\Exception $e) {
            Log::error('LLM Analysis Error', [
                'message' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            throw $e;
        }
    }

    private function buildPrompt(string $input, string $outputType): string
    {
        $prompts = [
            'tasks' => "Analyze the following chaotic project description and extract structured information. Respond ONLY with valid JSON in this exact format:

{
  \"summary\": \"Brief 2-3 sentence summary\",
  \"tasks\": [\"task 1\", \"task 2\", \"task 3\"],
  \"questions\": [\"question 1\", \"question 2\"],
  \"risks\": [\"risk 1\", \"risk 2\"]
}

Project description:
{$input}",

            'stories' => "Analyze the following description and create user stories. Respond ONLY with valid JSON in this exact format:

{
  \"summary\": \"Brief project summary\",
  \"tasks\": [\"As a [role] I want [feature] so that [benefit]\", \"User Story 2\", \"User Story 3\"],
  \"questions\": [\"technical question 1\", \"business question 2\"],
  \"risks\": [\"implementation risk 1\", \"business risk 2\"]
}

Description:
{$input}",

            'technical' => "Analyze the following description and create a technical plan. Respond ONLY with valid JSON in this exact format:

{
  \"summary\": \"Technical requirements summary\",
  \"tasks\": [\"technical step 1 with technology\", \"step 2\", \"step 3\"],
  \"questions\": [\"architectural question 1\", \"dependency question 2\"],
  \"risks\": [\"technical risk 1\", \"performance risk 2\"]
}

Description:
{$input}"
        ];

        return $prompts[$outputType] ?? $prompts['tasks'];
    }

    private function validateAndNormalizeResult(array $result): array
    {
        $normalized = [
            'summary' => $result['summary'] ?? 'No summary provided',
            'tasks' => $result['tasks'] ?? [],
            'questions' => $result['questions'] ?? [],
            'risks' => $result['risks'] ?? []
        ];

        // Ensure arrays
        foreach (['tasks', 'questions', 'risks'] as $key) {
            if (!is_array($normalized[$key])) {
                $normalized[$key] = [];
            }
        }

        return $normalized;
    }
}