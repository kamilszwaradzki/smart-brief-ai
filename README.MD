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

# Uruchomienie
```nginx 
docker compose up