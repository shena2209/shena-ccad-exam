<?php

use App\Http\Controllers\DashboardController;
use App\Http\Controllers\EnrollmentController;
use App\Http\Controllers\SectionController;
use App\Http\Controllers\SchoolReportController;
use App\Http\Controllers\StudentController;
use App\Http\Controllers\StudentGradeController;
use App\Http\Controllers\SubjectController;
use App\Http\Controllers\TeacherController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('welcome');
})->name('home');

Route::middleware(['auth'])->group(function () {
    Route::get('dashboard', DashboardController::class)->name('dashboard');

    Route::resource('subjects', SubjectController::class)
        ->only(['index', 'create', 'store', 'update', 'destroy']);
    Route::resource('student-grades', StudentGradeController::class)
        ->only(['index', 'create', 'store', 'update', 'destroy']);

    Route::resource('students', StudentController::class)->only(['index', 'store', 'update', 'destroy']);
    Route::resource('teachers', TeacherController::class)->only(['index', 'store', 'update', 'destroy']);
    Route::resource('sections', SectionController::class)->only(['index', 'store', 'update', 'destroy']);

    Route::get('enrollment', [EnrollmentController::class, 'create'])->name('enrollment.create');
    Route::post('enrollment', [EnrollmentController::class, 'store'])->name('enrollment.store');
    Route::get('reports', [SchoolReportController::class, 'index'])->name('reports.index');
    Route::get('reports/export', [SchoolReportController::class, 'export'])->name('reports.export');
});

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
