<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreTeacherRequest;
use App\Http\Requests\DirectoryFilterRequest;
use App\Http\Requests\UpdateTeacherRequest;
use App\Services\TeacherService;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class TeacherController extends Controller
{
    public function index(DirectoryFilterRequest $request, TeacherService $service): Response
    {
        return Inertia::render('management/directory', [
            'entity' => 'teachers',
            'records' => $service->paginate($request->validated()),
            'filters' => $request->validated(),
        ]);
    }

    public function store(StoreTeacherRequest $request, TeacherService $service): RedirectResponse
    {
        $service->create($request->validated());

        return back()->with('success', 'Teacher added.');
    }

    public function update(UpdateTeacherRequest $request, int $teacher, TeacherService $service): RedirectResponse
    {
        $service->update($request->validated(), $teacher);

        return back()->with('success', 'Teacher updated.');
    }

    public function destroy(int $teacher, TeacherService $service): RedirectResponse
    {
        $service->delete($teacher);

        return back()->with('success', 'Teacher deleted.');
    }
}
