<?php

namespace App\Http\Requests;

use Illuminate\Validation\Rule;

class UpdateSectionRequest extends StoreSectionRequest
{
    public function rules(): array
    {
        return [
            'section_name' => [
                'required',
                'string',
                'max:100',
                Rule::unique('sections', 'section_name')
                    ->where('grade_level', $this->input('grade_level'))
                    ->ignore($this->route('section')),
            ],
            'grade_level' => ['required', 'integer', 'between:7,12'],
            'strand' => ['nullable', 'string', 'max:50'],
        ];
    }
}
