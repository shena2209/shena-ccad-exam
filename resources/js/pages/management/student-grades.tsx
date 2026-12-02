import { Head, Link, router, useForm } from '@inertiajs/react';
import { ClipboardList, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { FormEvent, useState } from 'react';

import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';

type Grade = {
    id: number;
    student: { student_lrn: string; student_name: string };
    section: { id: number; section_name: string; grade_level: number };
    subject: { id: number; subject_code: string; subject_name: string };
    prelim_grade: string | null;
    midterm_grade: string | null;
    final_grade: string | null;
    quarter_1_grade: string | null;
    quarter_2_grade: string | null;
    quarter_3_grade: string | null;
    quarter_4_grade: string | null;
    semester_1_grade: string | null;
    semester_2_grade: string | null;
    computed_gpa: number | null;
    pass_fail_status: string | null;
};
type Option = { id: number; student_lrn?: string; student_name?: string; section_name?: string; grade_level?: number; subject_code?: string; subject_name?: string };
type Paginated<T> = { data: T[]; links: { url: string | null; label: string; active: boolean }[]; total: number };

const quarterPeriods = [
    { field: 'quarter_1_grade', label: 'First quarter' },
    { field: 'quarter_2_grade', label: 'Second quarter' },
    { field: 'quarter_3_grade', label: 'Third quarter' },
    { field: 'quarter_4_grade', label: 'Fourth quarter' },
] as const;
const semesterPeriods = [
    { field: 'semester_1_grade', label: 'First semester' },
    { field: 'semester_2_grade', label: 'Second semester' },
] as const;

function formatPeriodGrades(grade: Grade): string {
    const periods = grade.section.grade_level <= 10
        ? quarterPeriods.map(({ field, label }) => ({ label, value: grade[field] }))
        : semesterPeriods.map(({ field, label }) => ({ label, value: grade[field] }));
    const recordedPeriods = periods
        .filter((period) => period.value !== null)
        .map((period) => `${period.label}: ${period.value}`)
        .join(' · ');

    if (recordedPeriods) {
        return recordedPeriods;
    }

    if (grade.prelim_grade !== null) {
        return `Legacy — Prelim: ${grade.prelim_grade} · Midterm: ${grade.midterm_grade} · Final: ${grade.final_grade}`;
    }

    return 'Pending';
}

export default function StudentGradesPage({ grades, sections, subjects }: { grades: Paginated<Grade>; students: Option[]; sections: Option[]; subjects: Option[] }) {
    const [query, setQuery] = useState('');
    const [editing, setEditing] = useState<Grade | null>(null);
    const [showForm, setShowForm] = useState(false);
    const form = useForm({
        student_lrn: '',
        student_name: '',
        section_id: '',
        subject_id: '',
        quarter_1_grade: '',
        quarter_2_grade: '',
        quarter_3_grade: '',
        quarter_4_grade: '',
        semester_1_grade: '',
        semester_2_grade: '',
    });
    const breadcrumbs: BreadcrumbItem[] = [{ title: 'Dashboard', href: '/dashboard' }, { title: 'Student Grades', href: '/student-grades' }];
    const visible = grades.data.filter((grade) => `${grade.student.student_name} ${grade.student.student_lrn} ${grade.subject.subject_name}`.toLowerCase().includes(query.toLowerCase()));
    const selectedSection = sections.find((section) => String(section.id) === form.data.section_id);
    const gradingPeriods = selectedSection?.grade_level
        ? selectedSection.grade_level <= 10 ? quarterPeriods : semesterPeriods
        : [];
    const editingLegacyGrade = editing !== null
        && editing.quarter_1_grade === null
        && editing.quarter_2_grade === null
        && editing.quarter_3_grade === null
        && editing.quarter_4_grade === null
        && editing.semester_1_grade === null
        && editing.semester_2_grade === null
        && editing.prelim_grade !== null;

    const openForm = (grade?: Grade) => {
        setEditing(grade ?? null);
        form.clearErrors();
        form.setData({
            student_lrn: grade?.student.student_lrn ?? '',
            student_name: grade?.student.student_name ?? '',
            section_id: String(grade?.section.id ?? ''),
            subject_id: String(grade?.subject.id ?? ''),
            quarter_1_grade: grade?.quarter_1_grade ?? '',
            quarter_2_grade: grade?.quarter_2_grade ?? '',
            quarter_3_grade: grade?.quarter_3_grade ?? '',
            quarter_4_grade: grade?.quarter_4_grade ?? '',
            semester_1_grade: grade?.semester_1_grade ?? '',
            semester_2_grade: grade?.semester_2_grade ?? '',
        });
        setShowForm(true);
    };

    const submit = (event: FormEvent) => {
        event.preventDefault();
        const options = { onSuccess: () => setShowForm(false) };
        if (editing) form.put(route('student-grades.update', editing.id), options);
        else form.post(route('student-grades.store'), options);
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Student Grades" />
            <div className="space-y-6 p-4 md:p-8">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                    <div><p className="text-sm font-medium text-blue-700">Academic records</p><h1 className="mt-1 text-3xl font-bold tracking-tight">Student Grades</h1><p className="mt-2 text-sm text-slate-500">Record marks and monitor computed GPA and pass status.</p></div>
                    <div className="flex gap-2"><Button asChild variant="outline"><Link href={route('enrollment.create')}>Enroll student</Link></Button><Button onClick={() => openForm()} className="bg-blue-700 hover:bg-blue-800"><Plus /> Record grades</Button></div>
                </div>
                <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                    <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between"><div className="flex items-center gap-2 text-sm font-semibold text-slate-700"><ClipboardList className="size-4 text-blue-700" /> {grades.total} grade records</div><div className="relative w-full sm:w-80"><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" /><Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search student or subject..." className="pl-9" /></div></div>
                    <div className="overflow-x-auto"><table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr>{['Student', 'Subject', 'Section', 'Grading periods', 'Average', 'Status', 'Actions'].map((title) => <th key={title} className="px-4 py-3">{title}</th>)}</tr></thead>
                        <tbody className="divide-y divide-slate-100">{visible.map((grade) => <tr key={grade.id} className="hover:bg-slate-50/70">
                            <td className="px-4 py-4"><div className="font-semibold text-slate-800">{grade.student.student_name}</div><div className="text-xs text-slate-500">{grade.student.student_lrn}</div></td>
                            <td className="px-4 py-4">{grade.subject.subject_name}</td><td className="px-4 py-4">{grade.section.section_name} · G{grade.section.grade_level}</td>
                            <td className="px-4 py-4">{formatPeriodGrades(grade)}</td>
                            <td className="px-4 py-4 font-semibold">{grade.computed_gpa?.toFixed(2) ?? '—'}</td>
                            <td className="px-4 py-4"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${grade.pass_fail_status === 'Passed' ? 'bg-emerald-100 text-emerald-700' : grade.pass_fail_status === 'Failed' ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-700'}`}>{grade.pass_fail_status ?? 'Pending'}</span></td>
                            <td className="px-4 py-4"><div className="flex justify-end gap-1"><Button variant="ghost" size="icon" aria-label="Edit grades" onClick={() => openForm(grade)}><Pencil className="size-4 text-blue-700" /></Button><Button variant="ghost" size="icon" aria-label="Delete grade" onClick={() => window.confirm('Delete this grade record?') && router.delete(route('student-grades.destroy', grade.id))}><Trash2 className="size-4 text-rose-600" /></Button></div></td>
                        </tr>)}
                        {visible.length === 0 && <tr><td colSpan={7} className="px-5 py-14 text-center text-slate-500">No grade records found.</td></tr>}</tbody>
                    </table></div>
                    <div className="flex justify-end gap-1 border-t border-slate-100 p-3">{grades.links.map((link, index) => link.url ? <Link key={index} href={link.url} preserveScroll className={`rounded-lg px-3 py-1.5 text-sm ${link.active ? 'bg-blue-700 text-white' : 'text-slate-600 hover:bg-slate-100'}`} dangerouslySetInnerHTML={{ __html: link.label }} /> : <span key={index} className="px-3 py-1.5 text-sm text-slate-300" dangerouslySetInnerHTML={{ __html: link.label }} />)}</div>
                </section>
            </div>
            {showForm && <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4"><form onSubmit={submit} className="my-auto w-full max-w-xl space-y-4 rounded-2xl bg-white p-6 shadow-2xl">
                <div><h2 className="text-xl font-bold">{editing ? 'Edit grade record' : 'Record student grades'}</h2><p className="mt-1 text-sm text-slate-500">{editingLegacyGrade ? 'Legacy marks are preserved. Enter the new grading-period marks below.' : 'GPA and status are calculated automatically.'}</p></div>
                <div className="grid gap-4 sm:grid-cols-2">
                    <div className="grid gap-2"><Label>Student LRN</Label><Input value={form.data.student_lrn} maxLength={12} inputMode="numeric" onChange={(event) => form.setData('student_lrn', event.target.value.replace(/\D/g, '').slice(0, 12))} /><InputError message={form.errors.student_lrn} /></div>
                    <div className="grid gap-2"><Label>Student name</Label><Input value={form.data.student_name} onChange={(event) => form.setData('student_name', event.target.value)} /><InputError message={form.errors.student_name} /></div>
                <div className="grid gap-2"><Label>Section</Label><select value={form.data.section_id} onChange={(event) => form.setData({
                    ...form.data,
                    section_id: event.target.value,
                    quarter_1_grade: '',
                    quarter_2_grade: '',
                    quarter_3_grade: '',
                    quarter_4_grade: '',
                    semester_1_grade: '',
                    semester_2_grade: '',
                })} className="h-10 rounded-md border bg-white px-3 text-sm"><option value="">Select section</option>{sections.map((section) => <option key={section.id} value={section.id}>Grade {section.grade_level} · {section.section_name}</option>)}</select><InputError message={form.errors.section_id} /></div>
                    <div className="grid gap-2"><Label>Subject</Label><select value={form.data.subject_id} onChange={(event) => form.setData('subject_id', event.target.value)} className="h-10 rounded-md border bg-white px-3 text-sm"><option value="">Select subject</option>{subjects.map((subject) => <option key={subject.id} value={subject.id}>{subject.subject_name}</option>)}</select><InputError message={form.errors.subject_id} /></div>
                {gradingPeriods.map(({ field, label }) => <div key={field} className="grid gap-2"><Label>{label}</Label><Input type="number" min="0" max="100" step="0.01" required value={form.data[field]} onChange={(event) => form.setData(field, event.target.value)} /><InputError message={form.errors[field]} /></div>)}
                {gradingPeriods.length === 0 && <p className="text-sm text-slate-500 sm:col-span-2">Select a section to see the grading periods for its grade level.</p>}
                </div>
                <div className="flex justify-end gap-2"><Button type="button" variant="outline" onClick={() => setShowForm(false)}>Cancel</Button><Button disabled={form.processing} className="bg-blue-700 hover:bg-blue-800">{form.processing ? 'Saving...' : 'Save grades'}</Button></div>
            </form></div>}
        </AppLayout>
    );
}
