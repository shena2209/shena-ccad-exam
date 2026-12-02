<?php

namespace Tests\Feature;

use App\Models\Section;
use App\Models\Student;
use App\Models\StudentGrade;
use App\Models\Subject;
use App\Models\Teacher;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SchoolGradingTest extends TestCase
{
    use RefreshDatabase;

    public function test_student_grade_creation_formats_lrn_and_derives_gpa_and_status(): void
    {
        $this->actingAs(User::factory()->create());

        $teacher = Teacher::create(['teacher_code' => 'T001', 'teacher_name' => 'Ms. Reyes']);
        $subject = Subject::create([
            'subject_code' => 'MATH',
            'subject_name' => 'Mathematics',
            'teacher_id' => $teacher->id,
        ]);
        $section = Section::create([
            'section_name' => 'STEM 1',
            'grade_level' => 11,
            'strand' => 'STEM',
        ]);

        $response = $this->postJson('/student-grades', [
            'student_lrn' => '12345',
            'student_name' => '<b>Alex Student</b>',
            'section_id' => $section->id,
            'subject_id' => $subject->id,
            'semester_1_grade' => '75',
            'semester_2_grade' => '75',
        ]);

        $response->assertCreated()
            ->assertJsonPath('student.student_lrn', '000000012345')
            ->assertJsonPath('student.student_name', 'Alex Student')
            ->assertJsonPath('computed_gpa', 75)
            ->assertJsonPath('pass_fail_status', 'Passed');

        $this->assertDatabaseHas('student_grades', [
            'student_id' => Student::firstOrFail()->id,
            'subject_id' => $subject->id,
        ]);

        $this->get('/reports?grade_level=11')->assertInertia(fn ($page) => $page
            ->where('summary.total', 1)
            ->where('summary.average_gpa', 75)
            ->where('grades.data.0.semester_1_grade', '75.00'));
    }

    public function test_grades_seven_through_ten_require_and_average_all_four_quarters(): void
    {
        $this->actingAs(User::factory()->create());
        $teacher = Teacher::create(['teacher_code' => 'T010', 'teacher_name' => 'Ms. Garcia']);
        $subject = Subject::create([
            'subject_code' => 'ENG',
            'subject_name' => 'English',
            'teacher_id' => $teacher->id,
        ]);
        $section = Section::create(['section_name' => 'Grade 10A', 'grade_level' => 10]);
        $payload = [
            'student_lrn' => '12345',
            'student_name' => 'Jordan Student',
            'section_id' => $section->id,
            'subject_id' => $subject->id,
            'quarter_1_grade' => 70,
            'quarter_2_grade' => 80,
            'quarter_3_grade' => 90,
        ];

        $this->postJson('/student-grades', $payload)
            ->assertUnprocessable()
            ->assertJsonValidationErrors('quarter_4_grade');

        $response = $this->postJson('/student-grades', [...$payload, 'quarter_4_grade' => 100]);

        $response->assertCreated()
            ->assertJsonPath('quarter_1_grade', '70.00')
            ->assertJsonPath('quarter_4_grade', '100.00')
            ->assertJsonPath('computed_gpa', 85)
            ->assertJsonPath('pass_fail_status', 'Passed');

        $this->get('/reports?grade_level=10')->assertInertia(fn ($page) => $page
            ->where('summary.total', 1)
            ->where('summary.average_gpa', 85)
            ->where('grades.data.0.quarter_4_grade', '100.00'));
    }

    public function test_grade_status_is_failed_below_the_passing_threshold(): void
    {
        $student = Student::create(['student_lrn' => '000000000001', 'student_name' => 'Jamie']);
        $teacher = Teacher::create(['teacher_code' => 'T002', 'teacher_name' => 'Mr. Cruz']);
        $subject = Subject::create([
            'subject_code' => 'SCI',
            'subject_name' => 'Science',
            'teacher_id' => $teacher->id,
        ]);
        $section = Section::create(['section_name' => 'HUMSS 1', 'grade_level' => 12]);
        $grade = StudentGrade::create([
            'student_id' => $student->id,
            'section_id' => $section->id,
            'subject_id' => $subject->id,
            'prelim_grade' => 74,
            'midterm_grade' => 74,
            'final_grade' => 74,
        ]);

        $this->assertSame(74.0, $grade->computed_gpa);
        $this->assertSame('Failed', $grade->pass_fail_status);
        $this->assertArrayNotHasKey('computed_gpa', $grade->getAttributes());
    }

    public function test_status_uses_unrounded_average_at_the_passing_boundary(): void
    {
        $student = Student::create(['student_lrn' => '000000000002', 'student_name' => 'Casey']);
        $teacher = Teacher::create(['teacher_code' => 'T006', 'teacher_name' => 'Ms. Garcia']);
        $subject = Subject::create([
            'subject_code' => 'ART',
            'subject_name' => 'Art',
            'teacher_id' => $teacher->id,
        ]);
        $section = Section::create(['section_name' => 'TVL 1', 'grade_level' => 11]);
        $grade = StudentGrade::create([
            'student_id' => $student->id,
            'section_id' => $section->id,
            'subject_id' => $subject->id,
            'semester_1_grade' => 74.99,
            'semester_2_grade' => 75,
        ]);

        $this->assertSame(75.0, $grade->computed_gpa);
        $this->assertSame('Failed', $grade->pass_fail_status);
    }

    public function test_existing_student_can_receive_grades_for_multiple_subjects(): void
    {
        $this->actingAs(User::factory()->create());

        $teacher = Teacher::create(['teacher_code' => 'T004', 'teacher_name' => 'Mr. Santos']);
        $math = Subject::create([
            'subject_code' => 'MATH',
            'subject_name' => 'Mathematics',
            'teacher_id' => $teacher->id,
        ]);
        $science = Subject::create([
            'subject_code' => 'SCI',
            'subject_name' => 'Science',
            'teacher_id' => $teacher->id,
        ]);
        $section = Section::create(['section_name' => 'STEM 2', 'grade_level' => 11]);

        foreach ([$math, $science] as $subject) {
            $this->postJson('/student-grades', [
                'student_lrn' => '12-345',
                'student_name' => 'Taylor Student',
                'section_id' => $section->id,
                'subject_id' => $subject->id,
                'semester_1_grade' => 80,
                'semester_2_grade' => 90,
            ])->assertCreated();
        }

        $this->assertDatabaseCount('students', 1);
        $this->assertDatabaseCount('student_grades', 2);
    }

    public function test_duplicate_student_subject_enrollment_is_rejected_by_the_service(): void
    {
        $this->actingAs(User::factory()->create());
        $teacher = Teacher::create(['teacher_code' => 'T009', 'teacher_name' => 'Ms. Tan']);
        $subject = Subject::create([
            'subject_code' => 'CHEM',
            'subject_name' => 'Chemistry',
            'teacher_id' => $teacher->id,
        ]);
        $section = Section::create(['section_name' => 'STEM 4', 'grade_level' => 12]);
        $payload = [
            'student_lrn' => '55555',
            'student_name' => 'Riley Student',
            'section_id' => $section->id,
            'subject_id' => $subject->id,
        ];

        $this->postJson('/enrollment', $payload)->assertRedirect('/student-grades');
        $this->postJson('/enrollment', $payload)->assertUnprocessable()
            ->assertJsonValidationErrors('subject_id');

        $this->assertDatabaseCount('students', 1);
        $this->assertDatabaseCount('student_grades', 1);
    }

    public function test_subject_and_student_grade_can_be_updated_through_their_controllers(): void
    {
        $this->actingAs(User::factory()->create());

        $teacher = Teacher::create(['teacher_code' => 'T005', 'teacher_name' => 'Mrs. Dela Cruz']);
        $subject = Subject::create([
            'subject_code' => 'HIST',
            'subject_name' => 'History',
            'teacher_id' => $teacher->id,
        ]);
        $section = Section::create(['section_name' => 'ABM 1', 'grade_level' => 12]);
        $student = Student::create(['student_lrn' => '000000000123', 'student_name' => 'Morgan Student']);
        $grade = StudentGrade::create([
            'student_id' => $student->id,
            'section_id' => $section->id,
            'subject_id' => $subject->id,
            'prelim_grade' => 70,
            'midterm_grade' => 70,
            'final_grade' => 70,
        ]);

        $this->putJson("/subjects/{$subject->id}", [
            'subject_code' => 'history',
            'subject_name' => 'World History',
            'teacher_id' => $teacher->id,
        ])->assertOk()->assertJsonPath('subject_code', 'HISTORY');

        $this->putJson("/student-grades/{$grade->id}", [
            'student_lrn' => '123-456',
            'student_name' => 'Morgan Student',
            'section_id' => $section->id,
            'subject_id' => $subject->id,
            'semester_1_grade' => 70,
            'semester_2_grade' => 80,
        ])->assertOk()
            ->assertJsonPath('student.student_lrn', '000000123456')
            ->assertJsonPath('computed_gpa', 75)
            ->assertJsonPath('pass_fail_status', 'Passed');
    }

    public function test_subject_index_eager_loads_teacher_and_paginates(): void
    {
        $this->actingAs(User::factory()->create());
        $teacher = Teacher::create(['teacher_code' => 'T003', 'teacher_name' => 'Mrs. Lee']);
        Subject::create([
            'subject_code' => 'ENG',
            'subject_name' => 'English',
            'teacher_id' => $teacher->id,
        ]);

        $this->getJson('/subjects')
            ->assertOk()
            ->assertJsonPath('data.0.teacher.teacher_name', 'Mrs. Lee');
    }

    public function test_enrollment_creates_a_pending_grade_record(): void
    {
        $this->actingAs(User::factory()->create());
        $teacher = Teacher::create(['teacher_code' => 'T007', 'teacher_name' => 'Mr. Wilson']);
        $subject = Subject::create([
            'subject_code' => 'PE',
            'subject_name' => 'Physical Education',
            'teacher_id' => $teacher->id,
        ]);
        $section = Section::create(['section_name' => 'GAS 2', 'grade_level' => 11]);

        $this->post('/enrollment', [
            'student_lrn' => '987654321',
            'student_name' => 'Jordan Student',
            'section_id' => $section->id,
            'subject_id' => $subject->id,
        ])->assertRedirect('/student-grades');

        $grade = StudentGrade::firstOrFail();
        $this->assertNull($grade->computed_gpa);
        $this->assertNull($grade->pass_fail_status);
        $this->assertNull($grade->prelim_grade);
    }

    public function test_directory_page_is_rendered_and_student_lrn_is_normalized(): void
    {
        $this->actingAs(User::factory()->create());

        $this->get('/students')
            ->assertOk()
            ->assertInertia(fn ($page) => $page->component('management/directory')->where('entity', 'students'));

        $this->post('/students', [
            'student_lrn' => '123-45',
            'student_name' => '  <b>Sam Student</b> ',
        ])->assertRedirect();

        $this->assertDatabaseHas('students', [
            'student_lrn' => '000000012345',
            'student_name' => 'Sam Student',
        ]);
    }

    public function test_student_lrn_rejects_more_than_twelve_digits(): void
    {
        $this->actingAs(User::factory()->create())
            ->post('/students', [
                'student_lrn' => '1234567890123',
                'student_name' => 'Sam Student',
            ])
            ->assertSessionHasErrors('student_lrn');

        $this->assertDatabaseCount('students', 0);
    }

    public function test_school_pages_and_reports_are_available(): void
    {
        $this->actingAs(User::factory()->create());

        $this->get('/subjects')
            ->assertOk()
            ->assertInertia(fn ($page) => $page->component('management/subjects'));
        $this->get('/student-grades')
            ->assertOk()
            ->assertInertia(fn ($page) => $page->component('management/student-grades'));
        $this->get('/enrollment')
            ->assertOk()
            ->assertInertia(fn ($page) => $page->component('management/enrollment'));
        $this->get('/reports')
            ->assertOk()
            ->assertInertia(fn ($page) => $page->component('management/reports'));
        $this->get('/reports/export')->assertNotFound();
    }

    public function test_dashboard_and_reports_aggregate_recorded_grades(): void
    {
        $this->actingAs(User::factory()->create());
        $teacher = Teacher::create(['teacher_code' => 'T008', 'teacher_name' => 'Ms. Lim']);
        $subject = Subject::create([
            'subject_code' => 'BIO',
            'subject_name' => 'Biology',
            'teacher_id' => $teacher->id,
        ]);
        $section = Section::create(['section_name' => 'STEM 3', 'grade_level' => 11]);

        foreach ([90, 60] as $index => $mark) {
            $student = Student::create([
                'student_lrn' => str_pad((string) ($index + 10), 12, '0', STR_PAD_LEFT),
                'student_name' => 'Student '.$index,
            ]);
            StudentGrade::create([
                'student_id' => $student->id,
                'section_id' => $section->id,
                'subject_id' => $subject->id,
                'prelim_grade' => $mark,
                'midterm_grade' => $mark,
                'final_grade' => $mark,
            ]);
        }

        $this->get('/dashboard')->assertInertia(fn ($page) => $page
            ->where('totals.passing_rate', 50)
            ->where('distribution.0.count', 1)
            ->where('distribution.3.count', 1));

        $this->get('/reports?grade_level=11')->assertInertia(fn ($page) => $page
            ->where('summary.total', 2)
            ->where('summary.passing_rate', 50)
            ->where('selectedGradeLevel', 11));
    }
}
