![smart_brief_generator_png](smart_brief_generator.png)
# Smart Brief → Task Generator

## Problem
Klienci często dostarczają nieuporządkowane opisy zadań.
Celem aplikacji jest automatyczne przekształcenie takiego opisu w czytelny plan działań.

## Rozwiązanie
Webowa aplikacja wykorzystująca modele LLM do analizy tekstu i generowania:

* podsumowania,
* listy zadań,
* otwartych pytań,
* potencjalnych ryzyk.

## Zakres MVP

* REST API do analizy tekstu
* integracja z OpenAI
* walidacja i obsługa błędów
* zapis historii analiz
* prosty frontend do prezentacji wyników

## Technologie

* Laravel
* OpenAI API
* SQLite
* Docker Compose

## Dlaczego tak
Projekt skupia się na:
* realnym użyciu LLM w aplikacji webowej,
* separacji logiki AI od reszty systemu,
* szybkim dostarczaniu MVP z możliwością dalszej rozbudowy.

# Konfiguracja
Skopiuj `.env.example` do `.env` i dodaj swój klucz API:
```env
OPENAI_API_KEY=sk-your-api-key-here
```
# Uruchomienie
### Pierwsze uruchomienie (tylko raz)
```bash
docker-compose exec app php artisan migrate
docker-compose exec app php artisan key:generate
```

## Terminal 1 - Backend (Docker):
```nginx 
docker compose up
```
## Terminal 2 - Frontend (React):
```nginx 
cd smart-brief-frontend
npm start
```
# ✅ Gotowe!
**Frontend:** http://localhost:3000\
**Backend:** http://localhost:8080\
**API:** http://localhost:8080/api

**Endpointy wystawione przez backend:**
- POST `/api/analyze` - analiza tekstu
- GET `/api/history` - historia
- GET `/api/analysis/{id}` - szczegóły
- GET `/api/health` - health check

## 📡 API Endpoints

### POST /api/analyze
Analizuje input i generuje strukturę.

**Request:**
```json
{
  "input": "Klient chce system do zarządzania zamówieniami...",
  "output_type": "tasks"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "result": {
      "summary": "Podsumowanie...",
      "tasks": ["Zadanie 1", "Zadanie 2"],
      "questions": ["Pytanie 1"],
      "risks": ["Ryzyko 1"]
    },
    "created_at": "2024-01-01T12:00:00Z"
  }
}
```

### GET /api/history
Zwraca ostatnie analizy.

**Query params:**
- `limit` (optional, default: 10)

### GET /api/analysis/{id}
Zwraca szczegóły konkretnej analizy.

### GET /api/health
Health check endpoint.

## 🧪 Testowanie API

### cURL
```bash
curl -X POST http://localhost:8080/api/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "input": "Potrzebujemy system CRM z integracją mailową",
    "output_type": "tasks"
  }'
```
