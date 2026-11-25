<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreSectionRequest;
use App\Http\Requests\DirectoryFilterRequest;
use App\Http\Requests\UpdateSectionRequest;
use App\Services\SectionService;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class SectionController extends Controller
{
    public function index(DirectoryFilterRequest $request, SectionService $service): Response
    {
        return Inertia::render('management/directory', [
            'entity' => 'sections',
            'records' => $service->paginate($request->validated()),
            'filters' => $request->validated(),
        ]);
    }

    public function store(StoreSectionRequest $request, SectionService $service): RedirectResponse
    {
        $service->create($request->validated());

        return back()->with('success', 'Section added.');
    }

    public function update(UpdateSectionRequest $request, int $section, SectionService $service): RedirectResponse
    {
        $service->update($request->validated(), $section);

        return back()->with('success', 'Section updated.');
    }

    public function destroy(int $section, SectionService $service): RedirectResponse
    {
        $service->delete($section);

        return back()->with('success', 'Section deleted.');
    }
}
