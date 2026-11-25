<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('sections', function (Blueprint $table) {
            $table->id();
            $table->string('section_name', 100);
            $table->unsignedTinyInteger('grade_level');
            $table->string('strand', 50)->nullable();
            $table->timestamps();
            $table->unique(['grade_level', 'section_name']);
            $table->index('grade_level');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('sections');
    }
};
