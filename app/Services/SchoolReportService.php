<?php

namespace App\Services;

use App\Models\Section;
use App\Models\StudentGrade;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\LazyCollection;

class SchoolReportService
{
    public function exportRows(?int $gradeLevel): LazyCollection
    {
        $query = StudentGrade::query()
            ->with(['student', 'section', 'subject'])
            ->whereNotNull('prelim_grade')
            ->whereNotNull('midterm_grade')
            ->whereNotNull('final_grade');

        if ($gradeLevel !== null) {
            $query->whereHas('section', fn (Builder $builder) => $builder->where('grade_level', $gradeLevel));
        }

        return $query->lazyById(500)->map(fn (StudentGrade $grade): array => [
            $grade->student->student_lrn,
            $grade->student->student_name,
            $grade->section->grade_level,
            $grade->section->section_name,
            $grade->subject->subject_name,
            $grade->prelim_grade,
            $grade->midterm_grade,
            $grade->final_grade,
            $grade->computed_gpa,
            $grade->pass_fail_status,
        ]);
    }

    public function report(?int $gradeLevel): array
    {
        $grades = StudentGrade::query()
            ->with(['student', 'section', 'subject'])
            ->whereNotNull('prelim_grade')
            ->whereNotNull('midterm_grade')
            ->whereNotNull('final_grade');

        if ($gradeLevel !== null) {
            $grades->whereHas('section', fn (Builder $query) => $query->where('grade_level', $gradeLevel));
        }

        $base = clone $grades;
        $average = '(prelim_grade + midterm_grade + final_grade) / 3';
        $total = (clone $base)->count();
        $passed = (clone $base)->whereRaw("{$average} >= 75")->count();

        $distribution = (clone $base)
            ->selectRaw("CASE
                WHEN {$average} >= 90 THEN '90-100'
                WHEN {$average} >= 80 THEN '80-89'
                WHEN {$average} >= 75 THEN '75-79'
                ELSE 'Below 75'
            END AS band, COUNT(*) AS total")
            ->groupBy('band')
            ->pluck('total', 'band');

        return [
            'gradeLevels' => Section::query()->distinct()->orderBy('grade_level')->pluck('grade_level'),
            'selectedGradeLevel' => $gradeLevel,
            'summary' => [
                'total' => $total,
                'average_gpa' => $total === 0 ? 0 : round((clone $base)->selectRaw("AVG({$average}) AS value")->value('value'), 2),
                'passed' => $passed,
                'passing_rate' => $total === 0 ? 0 : round(($passed / $total) * 100, 1),
            ],
            'distribution' => collect(['75-79', '80-89', '90-100', 'Below 75'])
                ->map(fn (string $band): array => ['band' => $band, 'count' => (int) ($distribution[$band] ?? 0)])
                ->values(),
            'grades' => $grades->latest()->paginate(15)->withQueryString(),
        ];
    }
}
