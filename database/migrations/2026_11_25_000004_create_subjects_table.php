<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('subjects', function (Blueprint $table) {
            $table->id();
            $table->string('subject_code', 20)->unique();
            $table->string('subject_name');
            $table->foreignId('teacher_id')->constrained()->restrictOnDelete();
            $table->timestamps();
            $table->index('teacher_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('subjects');
    }
};
