import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, GraduationCap, UserPlus } from 'lucide-react';
import { FormEvent, useState } from 'react';

import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';

type Student = { id: number; student_lrn: string; student_name: string };
type Section = { id: number; section_name: string; grade_level: number; strand?: string };
type Subject = { id: number; subject_code: string; subject_name: string; teacher?: { teacher_name: string } };

export default function EnrollmentPage({ students, sections, subjects }: { students: Student[]; sections: Section[]; subjects: Subject[] }) {
    const [existingStudent, setExistingStudent] = useState('');
    const [gradeLevel, setGradeLevel] = useState('');
    const form = useForm({ student_lrn: '', student_name: '', section_id: '', subject_id: '' });
    const breadcrumbs: BreadcrumbItem[] = [{ title: 'Dashboard', href: '/dashboard' }, { title: 'Enrollment', href: '/enrollment' }];
    const levels = [...new Set(sections.map((section) => section.grade_level))].sort();
    const visibleSections = sections.filter((section) => !gradeLevel || String(section.grade_level) === gradeLevel);

    const chooseStudent = (value: string) => {
        setExistingStudent(value);
        const student = students.find((item) => String(item.id) === value);
        form.setData({
            ...form.data,
            student_lrn: student?.student_lrn ?? '',
            student_name: student?.student_name ?? '',
        });
    };

    const submit = (event: FormEvent) => {
        event.preventDefault();
        form.post(route('enrollment.store'));
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Enrollment" />
            <div className="mx-auto max-w-3xl space-y-6 p-4 md:p-8">
                <div><p className="text-sm font-medium text-blue-700">Class enrollment</p><h1 className="mt-1 text-3xl font-bold tracking-tight">Enroll a student</h1><p className="mt-2 text-sm text-slate-500">Choose a student, grade level, section, and subject.</p></div>
                <form onSubmit={submit} className="space-y-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
                    <div className="flex items-start gap-3 rounded-xl bg-blue-50 p-4 text-sm text-blue-900"><GraduationCap className="mt-0.5 size-5 shrink-0" /><p>Enrollment creates a grade record with pending marks. Record prelim, midterm, and final grades later in Student Grades.</p></div>
                    <div className="grid gap-2"><Label htmlFor="student">Student</Label><select id="student" value={existingStudent} onChange={(event) => chooseStudent(event.target.value)} className="h-11 rounded-lg border bg-white px-3 text-sm"><option value="">Add a new student</option>{students.map((student) => <option key={student.id} value={student.id}>{student.student_name} · {student.student_lrn}</option>)}</select></div>
                    {existingStudent === '' && <div className="grid gap-4 sm:grid-cols-2"><div className="grid gap-2"><Label htmlFor="student_lrn">Student LRN</Label><Input id="student_lrn" value={form.data.student_lrn} maxLength={12} inputMode="numeric" onChange={(event) => form.setData('student_lrn', event.target.value.replace(/\D/g, '').slice(0, 12))} placeholder="12-digit LRN" /><InputError message={form.errors.student_lrn} /></div><div className="grid gap-2"><Label htmlFor="student_name">Student name</Label><Input id="student_name" value={form.data.student_name} onChange={(event) => form.setData('student_name', event.target.value)} /><InputError message={form.errors.student_name} /></div></div>}
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="grid gap-2"><Label htmlFor="grade_level">Grade level</Label><select id="grade_level" value={gradeLevel} onChange={(event) => { setGradeLevel(event.target.value); form.setData('section_id', ''); }} className="h-11 rounded-lg border bg-white px-3 text-sm"><option value="">Select grade level</option>{levels.map((level) => <option key={level} value={level}>Grade {level}</option>)}</select></div>
                        <div className="grid gap-2"><Label htmlFor="section_id">Section</Label><select id="section_id" value={form.data.section_id} onChange={(event) => form.setData('section_id', event.target.value)} className="h-11 rounded-lg border bg-white px-3 text-sm"><option value="">Select section</option>{visibleSections.map((section) => <option key={section.id} value={section.id}>{section.section_name}{section.strand ? ` · ${section.strand}` : ''}</option>)}</select><InputError message={form.errors.section_id} /></div>
                    </div>
                    <div className="grid gap-2"><Label htmlFor="subject_id">Subject</Label><select id="subject_id" value={form.data.subject_id} onChange={(event) => form.setData('subject_id', event.target.value)} className="h-11 rounded-lg border bg-white px-3 text-sm"><option value="">Select subject</option>{subjects.map((subject) => <option key={subject.id} value={subject.id}>{subject.subject_name} ({subject.subject_code}){subject.teacher ? ` · ${subject.teacher.teacher_name}` : ''}</option>)}</select><InputError message={form.errors.subject_id} /></div>
                    <div className="flex flex-col-reverse justify-between gap-3 border-t border-slate-100 pt-5 sm:flex-row"><Button asChild variant="outline"><Link href="/student-grades"><ArrowLeft /> Back to grades</Link></Button><Button disabled={form.processing} className="bg-blue-700 hover:bg-blue-800"><UserPlus /> {form.processing ? 'Enrolling...' : 'Enroll student'}</Button></div>
                </form>
            </div>
        </AppLayout>
    );
}
