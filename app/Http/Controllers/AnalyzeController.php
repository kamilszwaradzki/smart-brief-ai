<?php

namespace App\Http\Controllers;

use App\Models\Analysis;
use App\Services\LlmClient;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Validator;

class AnalyzeController extends Controller
{
    private LlmClient $llmClient;

    public function __construct(LlmClient $llmClient)
    {
        $this->llmClient = $llmClient;
    }

    public function analyze(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'input' => 'required|string|min:10|max:5000',
            'output_type' => 'required|in:tasks,stories,technical'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation error',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $input = $request->input('input');
            $outputType = $request->input('output_type');

            // Analyze with LLM
            $result = $this->llmClient->analyze($input, $outputType);

            // Save to database
            $analysis = Analysis::create([
                'input' => $input,
                'output_type' => $outputType,
                'result' => $result,
                'ip_address' => $request->ip(),
            ]);

            return response()->json([
                'success' => true,
                'data' => [
                    'id' => $analysis->id,
                    'result' => $result,
                    'created_at' => $analysis->created_at->toIso8601String()
                ]
            ]);

        } catch (\Exception $e) {
            Log::error('Analysis Error', [
                'message' => $e->getMessage(),
                'input' => $request->input('input')
            ]);

            return response()->json([
                'success' => false,
                'message' => 'An error occurred during analysis. Please try again.',
                'error' => config('app.debug') ? $e->getMessage() : null
            ], 500);
        }
    }

    public function history(Request $request): JsonResponse
    {
        try {
            $limit = $request->input('limit', 10);
            
            $analyses = Analysis::orderBy('created_at', 'desc')
                ->limit($limit)
                ->get()
                ->map(function ($analysis) {
                    return [
                        'id' => $analysis->id,
                        'input' => substr($analysis->input, 0, 100) . (strlen($analysis->input) > 100 ? '...' : ''),
                        'output_type' => $analysis->output_type,
                        'result' => $analysis->result,
                        'created_at' => $analysis->created_at->toIso8601String()
                    ];
                });

            return response()->json([
                'success' => true,
                'data' => $analyses
            ]);

        } catch (\Exception $e) {
            Log::error('History Error', ['message' => $e->getMessage()]);

            return response()->json([
                'success' => false,
                'message' => 'Failed to retrieve history'
            ], 500);
        }
    }

    public function show(Request $request, int $id): JsonResponse
    {
        try {
            $analysis = Analysis::findOrFail($id);

            return response()->json([
                'success' => true,
                'data' => [
                    'id' => $analysis->id,
                    'input' => $analysis->input,
                    'output_type' => $analysis->output_type,
                    'result' => $analysis->result,
                    'created_at' => $analysis->created_at->toIso8601String()
                ]
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Analysis not found'
            ], 404);
        }
    }
}