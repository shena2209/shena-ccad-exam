<?php

namespace App\Http\Requests;

use Illuminate\Validation\Rule;

class UpdateTeacherRequest extends StoreTeacherRequest
{
    public function rules(): array
    {
        return [
            'teacher_code' => ['required', 'string', 'max:20', Rule::unique('teachers', 'teacher_code')->ignore($this->route('teacher'))],
            'teacher_name' => ['required', 'string', 'max:255'],
        ];
    }
}
