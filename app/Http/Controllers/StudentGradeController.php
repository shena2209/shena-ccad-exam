<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreStudentGradeRequest;
use App\Http\Requests\UpdateStudentGradeRequest;
use App\Services\StudentGradeService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class StudentGradeController extends Controller
{
    public function index(Request $request, StudentGradeService $service): JsonResponse|Response
    {
        $grades = $service->paginatedGrades();

        if ($request->expectsJson()) {
            return response()->json($grades);
        }

        return Inertia::render('management/student-grades', [
            'grades' => $grades,
            ...$service->gradeEntryData(),
        ]);
    }

    public function create(Request $request, StudentGradeService $service): JsonResponse|Response
    {
        if ($request->expectsJson()) {
            return response()->json($service->creationData());
        }

        return Inertia::render('management/student-grades', [
            'grades' => $service->paginatedGrades(),
            ...$service->gradeEntryData(),
        ]);
    }

    public function store(StoreStudentGradeRequest $request, StudentGradeService $service): JsonResponse|RedirectResponse
    {
        $grade = $service->createStudentGrade($request->validated());

        return $request->expectsJson()
            ? response()->json($grade, 201)
            : to_route('student-grades.index')->with('success', 'Grades recorded.');
    }

    public function update(UpdateStudentGradeRequest $request, int $student_grade, StudentGradeService $service): JsonResponse|RedirectResponse
    {
        $grade = $service->updateStudentGrade($request->validated(), $student_grade);

        return $request->expectsJson()
            ? response()->json($grade)
            : to_route('student-grades.index')->with('success', 'Grades updated.');
    }

    public function destroy(Request $request, int $student_grade, StudentGradeService $service): JsonResponse|RedirectResponse
    {
        $service->deleteStudentGrade($student_grade);

        return $request->expectsJson()
            ? response()->json([], 204)
            : to_route('student-grades.index')->with('success', 'Grade record deleted.');
    }
}
