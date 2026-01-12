<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\FlightController;

Route::prefix('v1')->group(function () {
    // Public routes
    Route::get('flights', [FlightController::class, 'index']);
    Route::get('flights/{id}', [FlightController::class, 'show']);
    Route::post('login', [AuthController::class, 'login']);

    // Protected routes
    Route::middleware('auth:sanctum')->group(function () {
        Route::post('logout', [AuthController::class, 'logout']);
        Route::post('flights', [FlightController::class, 'store']);
        Route::put('flights/{id}', [FlightController::class, 'update']);
        Route::delete('flights/{id}', [FlightController::class, 'destroy']);
    });
});