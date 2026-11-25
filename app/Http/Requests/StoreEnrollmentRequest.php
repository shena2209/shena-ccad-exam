<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

class StoreEnrollmentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    public function rules(): array
    {
        return [
            'student_lrn' => ['required', 'string', 'regex:/^[0-9\s-]{1,24}$/'],
            'student_name' => ['required', 'string', 'max:255'],
            'section_id' => ['required', 'integer', 'exists:sections,id'],
            'subject_id' => ['required', 'integer', 'exists:subjects,id'],
        ];
    }

    public function after(): array
    {
        return [
            function (Validator $validator): void {
                if ($validator->errors()->isNotEmpty()) {
                    return;
                }

                $digits = preg_replace('/\D+/', '', (string) $this->input('student_lrn'));

                if (strlen($digits) < 1 || strlen($digits) > 12) {
                    $validator->errors()->add('student_lrn', 'The LRN must contain 1 to 12 digits.');

                    return;
                }

            },
        ];
    }
}
