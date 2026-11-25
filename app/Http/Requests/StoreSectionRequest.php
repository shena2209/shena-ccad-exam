<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreSectionRequest extends FormRequest
{
    protected function prepareForValidation(): void
    {
        if ($this->has('section_name')) {
            $this->merge(['section_name' => trim(strip_tags((string) $this->input('section_name')))]);
        }
    }

    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    public function rules(): array
    {
        return [
            'section_name' => ['required', 'string', 'max:100', Rule::unique('sections', 'section_name')->where('grade_level', $this->input('grade_level'))],
            'grade_level' => ['required', 'integer', 'between:7,12'],
            'strand' => ['nullable', 'string', 'max:50'],
        ];
    }
}
