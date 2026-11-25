<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Casts\Attribute;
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
        ];
    }

    protected function computedGpa(): Attribute
    {
        return Attribute::make(
            get: fn (): ?float => $this->hasCompleteGrades() ? round($this->gradeAverage(), 2) : null,
        );
    }

    protected function passFailStatus(): Attribute
    {
        return Attribute::make(
            get: fn (): ?string => $this->hasCompleteGrades()
                ? ($this->gradeAverage() < 75.0 ? 'Failed' : 'Passed')
                : null,
        );
    }

    private function hasCompleteGrades(): bool
    {
        return $this->prelim_grade !== null
            && $this->midterm_grade !== null
            && $this->final_grade !== null;
    }

    private function gradeAverage(): float
    {
        return ((float) $this->prelim_grade + (float) $this->midterm_grade + (float) $this->final_grade) / 3;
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
