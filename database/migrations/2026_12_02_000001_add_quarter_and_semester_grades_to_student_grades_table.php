<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('student_grades', function (Blueprint $table) {
            $table->decimal('quarter_1_grade', 5, 2)->nullable();
            $table->decimal('quarter_2_grade', 5, 2)->nullable();
            $table->decimal('quarter_3_grade', 5, 2)->nullable();
            $table->decimal('quarter_4_grade', 5, 2)->nullable();
            $table->decimal('semester_1_grade', 5, 2)->nullable();
            $table->decimal('semester_2_grade', 5, 2)->nullable();
        });

    }

    public function down(): void
    {
        Schema::table('student_grades', function (Blueprint $table) {
            $table->dropColumn([
                'quarter_1_grade',
                'quarter_2_grade',
                'quarter_3_grade',
                'quarter_4_grade',
                'semester_1_grade',
                'semester_2_grade',
            ]);
        });
    }
};
