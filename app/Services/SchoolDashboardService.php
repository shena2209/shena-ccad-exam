<?php

namespace App\Services;

use App\Models\Student;
use App\Models\StudentGrade;
use App\Models\Subject;
use App\Models\Teacher;

class SchoolDashboardService
{
    public function overview(): array
    {
        $gradedRecords = StudentGrade::query()
            ->whereNotNull('prelim_grade')
            ->whereNotNull('midterm_grade')
            ->whereNotNull('final_grade');
        $average = '(prelim_grade + midterm_grade + final_grade) / 3';
        $gradeCount = (clone $gradedRecords)->count();
        $passingCount = (clone $gradedRecords)->whereRaw("{$average} >= 75")->count();

        $distribution = (clone $gradedRecords)
            ->selectRaw("CASE
                WHEN {$average} >= 90 THEN '90+'
                WHEN {$average} >= 80 THEN '80-89'
                WHEN {$average} >= 75 THEN '75-79'
                ELSE '<75'
            END AS band, COUNT(*) AS total")
            ->groupBy('band')
            ->pluck('total', 'band')
            ->all();

        return [
            'totals' => [
                'students' => Student::count(),
                'subjects' => Subject::count(),
                'teachers' => Teacher::count(),
                'passing_rate' => $gradeCount === 0 ? 0 : round(($passingCount / $gradeCount) * 100, 1),
            ],
            'distribution' => collect(['90+', '80-89', '75-79', '<75'])
                ->map(fn (string $band): array => [
                    'band' => $band,
                    'count' => (int) ($distribution[$band] ?? 0),
                ])->values(),
            'recentGrades' => StudentGrade::with(['student', 'subject'])
                ->whereNotNull('final_grade')
                ->latest()
                ->limit(6)
                ->get(),
        ];
    }
}
