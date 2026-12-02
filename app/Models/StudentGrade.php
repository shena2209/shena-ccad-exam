<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class StudentGrade extends Model
{
    protected $fillable = [
        'student_id',
        'section_id',
        'subject_id',
        'prelim_grade',
        'midterm_grade',
        'final_grade',
        'quarter_1_grade',
        'quarter_2_grade',
        'quarter_3_grade',
        'quarter_4_grade',
        'semester_1_grade',
        'semester_2_grade',
    ];

    protected $appends = [
        'computed_gpa',
        'pass_fail_status',
    ];

    protected function casts(): array
    {
        return [
            'prelim_grade' => 'decimal:2',
            'midterm_grade' => 'decimal:2',
            'final_grade' => 'decimal:2',
            'quarter_1_grade' => 'decimal:2',
            'quarter_2_grade' => 'decimal:2',
            'quarter_3_grade' => 'decimal:2',
            'quarter_4_grade' => 'decimal:2',
            'semester_1_grade' => 'decimal:2',
            'semester_2_grade' => 'decimal:2',
        ];
    }

    protected function computedGpa(): Attribute
    {
        return Attribute::make(
            get: function (): ?float {
                $average = $this->gradeAverage();

                return $average === null ? null : round($average, 2);
            },
        );
    }

    protected function passFailStatus(): Attribute
    {
        return Attribute::make(
            get: function (): ?string {
                $average = $this->gradeAverage();

                return $average === null ? null : ($average < 75.0 ? 'Failed' : 'Passed');
            },
        );
    }

    public function scopeFinalized(Builder $query): Builder
    {
        return $query
            ->join('sections', 'sections.id', '=', 'student_grades.section_id')
            ->whereRaw(self::gradeAverageExpression().' IS NOT NULL');
    }

    public static function gradeAverageExpression(): string
    {
        return "CASE
            WHEN sections.grade_level BETWEEN 7 AND 10
                AND student_grades.quarter_1_grade IS NOT NULL
                AND student_grades.quarter_2_grade IS NOT NULL
                AND student_grades.quarter_3_grade IS NOT NULL
                AND student_grades.quarter_4_grade IS NOT NULL
                THEN (student_grades.quarter_1_grade + student_grades.quarter_2_grade + student_grades.quarter_3_grade + student_grades.quarter_4_grade) / 4
            WHEN sections.grade_level BETWEEN 11 AND 12
                AND student_grades.semester_1_grade IS NOT NULL
                AND student_grades.semester_2_grade IS NOT NULL
                THEN (student_grades.semester_1_grade + student_grades.semester_2_grade) / 2
            WHEN student_grades.prelim_grade IS NOT NULL
                AND student_grades.midterm_grade IS NOT NULL
                AND student_grades.final_grade IS NOT NULL
                THEN (student_grades.prelim_grade + student_grades.midterm_grade + student_grades.final_grade) / 3
            ELSE NULL
        END";
    }

    private function gradeAverage(): ?float
    {
        $gradeLevel = $this->section?->grade_level;

        if ($gradeLevel >= 7 && $gradeLevel <= 10) {
            $quarters = [
                $this->quarter_1_grade,
                $this->quarter_2_grade,
                $this->quarter_3_grade,
                $this->quarter_4_grade,
            ];

            if (! in_array(null, $quarters, true)) {
                return array_sum(array_map('floatval', $quarters)) / 4;
            }
        } elseif ($gradeLevel >= 11 && $gradeLevel <= 12) {
            if ($this->semester_1_grade !== null && $this->semester_2_grade !== null) {
                return ((float) $this->semester_1_grade + (float) $this->semester_2_grade) / 2;
            }
        }

        if ($this->prelim_grade !== null && $this->midterm_grade !== null && $this->final_grade !== null) {
            return ((float) $this->prelim_grade + (float) $this->midterm_grade + (float) $this->final_grade) / 3;
        }

        return null;
    }

    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }

    public function section(): BelongsTo
    {
        return $this->belongsTo(Section::class);
    }

    public function subject(): BelongsTo
    {
        return $this->belongsTo(Subject::class);
    }
}
