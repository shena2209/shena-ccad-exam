<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Student extends Model
{
    protected $fillable = [
        'student_lrn',
        'student_name',
    ];

    public function grades(): HasMany
    {
        return $this->hasMany(StudentGrade::class);
    }

    public function latestGrade(): HasOne
    {
        return $this->hasOne(StudentGrade::class)->latestOfMany();
    }

    public function subjects(): BelongsToMany
    {
        return $this->belongsToMany(Subject::class, 'student_grades')
            ->withPivot([
                'id',
                'section_id',
                'prelim_grade',
                'midterm_grade',
                'final_grade',
                'quarter_1_grade',
                'quarter_2_grade',
                'quarter_3_grade',
                'quarter_4_grade',
                'semester_1_grade',
                'semester_2_grade',
            ])
            ->withTimestamps();
    }
}
