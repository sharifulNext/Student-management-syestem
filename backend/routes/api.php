<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\StudentController;

Route::get('/test', function () {
    return response()->json([
        'success' => true,
        'message' => 'API is working!',
    ]);
});

Route::get('/debug-runtime', function () {
    return response()->json([
        'php_binary' => PHP_BINARY,
        'php_ini' => php_ini_loaded_file(),
        'pdo_sqlite_loaded' => extension_loaded('pdo_sqlite'),
        'sqlite3_loaded' => extension_loaded('sqlite3'),
        'pdo_drivers' => PDO::getAvailableDrivers(),
    ]);
});

Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

// logout route
Route::middleware('auth:sanctum')->group(function () {

    Route::post('/logout', [AuthController::class, 'logout']);

    Route::get('/me', [AuthController::class, 'me']);
    // Student profile routes
    Route::post('/student/profile', [StudentController::class, 'store']);
    Route::get('/student/profile', [StudentController::class, 'show']);
    Route::put('/student/profile', [StudentController::class, 'update']);

    // admin can view all students
    Route::get('/students', [StudentController::class, 'index']);
    Route::get('/students/{id}', [StudentController::class, 'showStudent']);
    Route::delete('/students/{id}', [StudentController::class, 'destroy']);
    Route::put('/students/{id}', [StudentController::class, 'adminUpdate']);
    Route::get('/admin/analytics', [StudentController::class, 'analytics']);
    Route::post('/student/profile/image', [StudentController::class,'uploadProfileImage']);
    Route::post('/admin/students', [StudentController::class,'adminStore']);

});