<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreStudentRequest;
use App\Http\Requests\DirectoryFilterRequest;
use App\Http\Requests\UpdateStudentRequest;
use App\Services\StudentService;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class StudentController extends Controller
{
    public function index(DirectoryFilterRequest $request, StudentService $service): Response
    {
        return Inertia::render('management/directory', [
            'entity' => 'students',
            'records' => $service->paginate($request->validated()),
            'filters' => $request->validated(),
        ]);
    }

    public function store(StoreStudentRequest $request, StudentService $service): RedirectResponse
    {
        $service->create($request->validated());

        return back()->with('success', 'Student added.');
    }

    public function update(UpdateStudentRequest $request, int $student, StudentService $service): RedirectResponse
    {
        $service->update($request->validated(), $student);

        return back()->with('success', 'Student updated.');
    }

    public function destroy(int $student, StudentService $service): RedirectResponse
    {
        $service->delete($student);

        return back()->with('success', 'Student and associated grade records deleted.');
    }
}
