<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreSubjectRequest;
use App\Http\Requests\UpdateSubjectRequest;
use App\Services\SubjectService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SubjectController extends Controller
{
    public function index(Request $request, SubjectService $service): JsonResponse|Response
    {
        $subjects = $service->paginatedSubjects();

        if ($request->expectsJson()) {
            return response()->json($subjects);
        }

        return Inertia::render('management/subjects', [
            'subjects' => $subjects,
            ...$service->creationData(),
        ]);
    }

    public function create(Request $request, SubjectService $service): JsonResponse|Response
    {
        $data = $service->creationData();

        return $request->expectsJson()
            ? response()->json($data)
            : Inertia::render('management/subjects', ['subjects' => $service->paginatedSubjects(), ...$data]);
    }

    public function store(StoreSubjectRequest $request, SubjectService $service): JsonResponse|RedirectResponse
    {
        $subject = $service->createSubject($request->validated());

        return $request->expectsJson()
            ? response()->json($subject, 201)
            : to_route('subjects.index')->with('success', 'Subject added.');
    }

    public function update(UpdateSubjectRequest $request, int $subject, SubjectService $service): JsonResponse|RedirectResponse
    {
        $updated = $service->updateSubject($request->validated(), $subject);

        return $request->expectsJson()
            ? response()->json($updated)
            : to_route('subjects.index')->with('success', 'Subject updated.');
    }

    public function destroy(Request $request, int $subject, SubjectService $service): JsonResponse|RedirectResponse
    {
        $service->deleteSubject($subject);

        return $request->expectsJson()
            ? response()->json([], 204)
            : to_route('subjects.index')->with('success', 'Subject deleted.');
    }
}
