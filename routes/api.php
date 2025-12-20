<?php

use App\Http\Controllers\AnalyzeController;
use Illuminate\Support\Facades\Route;

Route::post('/analyze', [AnalyzeController::class, 'analyze']);
Route::get('/history', [AnalyzeController::class, 'history']);
Route::get('/analysis/{id}', [AnalyzeController::class, 'show']);

Route::get('/health', function () {
    return response()->json([
        'status' => 'ok',
        'timestamp' => now()->toIso8601String()
    ]);
});