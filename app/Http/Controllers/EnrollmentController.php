<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreEnrollmentRequest;
use App\Services\StudentGradeService;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class EnrollmentController extends Controller
{
    public function create(StudentGradeService $service): Response
    {
        return Inertia::render('management/enrollment', $service->creationData());
    }

    public function store(StoreEnrollmentRequest $request, StudentGradeService $service): RedirectResponse
    {
        $service->enrollStudent($request->validated());

        return to_route('student-grades.index')->with('success', 'Student enrolled successfully.');
    }
}
