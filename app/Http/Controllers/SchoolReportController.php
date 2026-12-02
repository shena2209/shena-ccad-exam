<?php

namespace App\Http\Controllers;

use App\Http\Requests\SchoolReportRequest;
use App\Services\SchoolReportService;
use Inertia\Inertia;
use Inertia\Response;

class SchoolReportController extends Controller
{
    public function index(SchoolReportRequest $request, SchoolReportService $service): Response
    {
        $validated = $request->validated();

        return Inertia::render('management/reports', $service->report(
            isset($validated['grade_level']) ? (int) $validated['grade_level'] : null
        ));
    }

}
