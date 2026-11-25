<?php

namespace App\Http\Controllers;

use App\Http\Requests\SchoolReportRequest;
use App\Services\SchoolReportService;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class SchoolReportController extends Controller
{
    public function index(SchoolReportRequest $request, SchoolReportService $service): Response
    {
        $validated = $request->validated();

        return Inertia::render('management/reports', $service->report(
            isset($validated['grade_level']) ? (int) $validated['grade_level'] : null
        ));
    }

    public function export(SchoolReportRequest $request, SchoolReportService $service): StreamedResponse
    {
        $validated = $request->validated();
        $rows = $service->exportRows(isset($validated['grade_level']) ? (int) $validated['grade_level'] : null);

        return response()->streamDownload(function () use ($rows): void {
            $output = fopen('php://output', 'w');
            fputcsv($output, ['LRN', 'Student', 'Grade Level', 'Section', 'Subject', 'Prelim', 'Midterm', 'Final', 'GPA', 'Status']);

            foreach ($rows as $row) {
                fputcsv($output, $row);
            }

            fclose($output);
        }, 'school-grades-report.csv', ['Content-Type' => 'text/csv']);
    }
}
