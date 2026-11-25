<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateSubjectRequest extends FormRequest
{
    protected function prepareForValidation(): void
    {
        if ($this->has('subject_code')) {
            $this->merge([
                'subject_code' => strtoupper(trim(strip_tags((string) $this->input('subject_code')))),
            ]);
        }
    }

    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    public function rules(): array
    {
        $subjectId = $this->route('subject');

        return [
            'subject_code' => ['required', 'string', 'max:20', Rule::unique('subjects', 'subject_code')->ignore($subjectId)],
            'subject_name' => ['required', 'string', 'max:255'],
            'teacher_id' => ['required', 'integer', 'exists:teachers,id'],
        ];
    }

    public function messages(): array
    {
        return [
            'subject_code.required' => 'Enter a subject code.',
            'subject_code.unique' => 'That subject code is already in use.',
            'subject_name.required' => 'Enter a subject name.',
            'teacher_id.exists' => 'Select an existing teacher.',
        ];
    }
}
