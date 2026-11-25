<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreTeacherRequest extends FormRequest
{
    protected function prepareForValidation(): void
    {
        if ($this->has('teacher_code')) {
            $this->merge(['teacher_code' => strtoupper(trim(strip_tags((string) $this->input('teacher_code'))))]);
        }
    }

    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    public function rules(): array
    {
        return [
            'teacher_code' => ['required', 'string', 'max:20', Rule::unique('teachers', 'teacher_code')],
            'teacher_name' => ['required', 'string', 'max:255'],
        ];
    }
}
