<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('student_grades', function (Blueprint $table) {
            $table->decimal('prelim_grade', 5, 2)->nullable()->change();
            $table->decimal('midterm_grade', 5, 2)->nullable()->change();
            $table->decimal('final_grade', 5, 2)->nullable()->change();
        });
    }

    public function down(): void
    {
        DB::table('student_grades')->whereNull('prelim_grade')->update(['prelim_grade' => 0]);
        DB::table('student_grades')->whereNull('midterm_grade')->update(['midterm_grade' => 0]);
        DB::table('student_grades')->whereNull('final_grade')->update(['final_grade' => 0]);

        Schema::table('student_grades', function (Blueprint $table) {
            $table->decimal('prelim_grade', 5, 2)->nullable(false)->change();
            $table->decimal('midterm_grade', 5, 2)->nullable(false)->change();
            $table->decimal('final_grade', 5, 2)->nullable(false)->change();
        });
    }
};
