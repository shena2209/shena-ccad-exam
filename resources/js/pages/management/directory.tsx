import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { Pencil, Plus, Search, Trash2, Users } from 'lucide-react';
import { FormEvent, useMemo, useState } from 'react';

import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type SharedData } from '@/types';

type Entity = 'students' | 'teachers' | 'sections';
type RecordRow = Record<string, unknown> & {
    id: number;
    latest_grade?: { section?: { grade_level: number; section_name: string } };
    subjects?: { subject_name: string }[];
};
type Field = { name: string; label: string; type?: string; options?: string[] };

interface DirectoryProps {
    entity: Entity;
    records: { data: RecordRow[]; links: { url: string | null; label: string; active: boolean }[]; total: number };
    filters: { search?: string; grade_level?: string };
}

const configs: Record<Entity, { title: string; singular: string; fields: Field[]; columns: { key: string; label: string }[] }> = {
    students: {
        title: 'Students Management',
        singular: 'Student',
        fields: [
            { name: 'student_lrn', label: '12-digit LRN' },
            { name: 'student_name', label: 'Full name' },
        ],
        columns: [
            { key: 'student_lrn', label: 'LRN' },
            { key: 'student_name', label: 'Student name' },
            { key: 'class', label: 'Grade / section' },
        ],
    },
    teachers: {
        title: 'Teachers Management',
        singular: 'Teacher',
        fields: [
            { name: 'teacher_code', label: 'Teacher ID' },
            { name: 'teacher_name', label: 'Full name' },
        ],
        columns: [
            { key: 'teacher_code', label: 'Teacher ID' },
            { key: 'teacher_name', label: 'Teacher name' },
            { key: 'subjects', label: 'Assigned subjects' },
        ],
    },
    sections: {
        title: 'Sections Management',
        singular: 'Section',
        fields: [
            { name: 'section_name', label: 'Section name' },
            { name: 'grade_level', label: 'Grade level', type: 'select', options: ['7', '8', '9', '10', '11', '12'] },
            { name: 'strand', label: 'Strand (optional)' },
        ],
        columns: [
            { key: 'section_name', label: 'Section name' },
            { key: 'grade_level', label: 'Grade level' },
            { key: 'strand', label: 'Strand' },
            { key: 'grades_count', label: 'Enrolled records' },
        ],
    },
};

function displayValue(record: RecordRow, key: string): string {
    if (key === 'class') {
        const latest = record.latest_grade;
        return latest?.section ? `Grade ${latest.section.grade_level} · ${latest.section.section_name}` : 'Not enrolled';
    }

    if (key === 'subjects') {
        return record.subjects?.map((subject) => subject.subject_name).join(', ') || 'No subjects assigned';
    }

    return String(record[key] ?? '—');
}

export default function Directory({ entity, records, filters }: DirectoryProps) {
    const config = configs[entity];
    const { flash, errors } = usePage<SharedData>().props;
    const [search, setSearch] = useState(filters.search ?? '');
    const [gradeLevel, setGradeLevel] = useState(filters.grade_level ?? '');
    const [editing, setEditing] = useState<RecordRow | null>(null);
    const [showForm, setShowForm] = useState(false);
    const initialData = useMemo(
        () => Object.fromEntries(config.fields.map((field) => [field.name, ''])) as Record<string, string>,
        [config],
    );
    const form = useForm<Record<string, string>>(initialData);
    const breadcrumbs: BreadcrumbItem[] = [{ title: 'Dashboard', href: '/dashboard' }, { title: config.title, href: `/${entity}` }];

    const openForm = (record?: RecordRow) => {
        setEditing(record ?? null);
        form.clearErrors();
        form.setData(Object.fromEntries(config.fields.map((field) => [field.name, String(record?.[field.name] ?? '')])));
        setShowForm(true);
    };

    const submit = (event: FormEvent) => {
        event.preventDefault();
        const options = { onSuccess: () => setShowForm(false) };
        if (editing) {
            form.put(`/${entity}/${editing.id}`, options);
        } else {
            form.post(`/${entity}`, options);
        }
    };

    const searchRecords = (event: FormEvent) => {
        event.preventDefault();
        router.get(`/${entity}`, { search, grade_level: gradeLevel }, { preserveState: true, replace: true });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={config.title} />
            <div className="space-y-6 p-4 md:p-8">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                    <div>
                        <p className="text-sm font-medium text-blue-700">School directory</p>
                        <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">{config.title}</h1>
                        <p className="mt-2 text-sm text-slate-500">Keep school records accurate and up to date.</p>
                    </div>
                    {flash?.success && <p role="status" className="rounded-lg bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">{flash.success}</p>}
                    {errors?.record && <p role="alert" className="rounded-lg bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800">{errors.record}</p>}
                    <Button onClick={() => openForm()} className="bg-blue-700 hover:bg-blue-800">
                        <Plus /> Add {config.singular}
                    </Button>
                </div>

                <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                    <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-2 text-sm font-semibold text-slate-700"><Users className="size-4 text-blue-700" /> {records.total} records</div>
                        <form onSubmit={searchRecords} className="flex flex-wrap gap-2">
                            {entity === 'students' && <select aria-label="Filter by grade level" value={gradeLevel} onChange={(event) => setGradeLevel(event.target.value)} className="h-10 rounded-md border bg-white px-3 text-sm"><option value="">All grade levels</option>{[7, 8, 9, 10, 11, 12].map((level) => <option key={level} value={level}>Grade {level}</option>)}</select>}
                            <div className="relative w-full sm:w-80">
                                <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                                <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={`Search ${entity}...`} className="pl-9" />
                            </div>
                            <Button type="submit" variant="outline">Search</Button>
                        </form>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                                <tr>{config.columns.map((column) => <th key={column.key} className="px-5 py-3 font-semibold">{column.label}</th>)}<th className="px-5 py-3 text-right">Actions</th></tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {records.data.map((record) => (
                                    <tr key={record.id} className="hover:bg-slate-50/70">
                                        {config.columns.map((column) => <td key={column.key} className="px-5 py-4 text-slate-700">{displayValue(record, column.key)}</td>)}
                                        <td className="px-5 py-4">
                                            <div className="flex justify-end gap-1">
                                                <Button variant="ghost" size="icon" aria-label={`Edit ${config.singular}`} onClick={() => openForm(record)}><Pencil className="size-4 text-blue-700" /></Button>
                                                <Button variant="ghost" size="icon" aria-label={`Delete ${config.singular}`} onClick={() => window.confirm(entity === 'students' ? 'Deleting this student also deletes their grades. Continue?' : `Delete this ${config.singular.toLowerCase()}?`) && router.delete(`/${entity}/${record.id}`)}><Trash2 className="size-4 text-rose-600" /></Button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {records.data.length === 0 && <tr><td colSpan={config.columns.length + 1} className="px-5 py-14 text-center text-slate-500">No records found.</td></tr>}
                            </tbody>
                        </table>
                    </div>
                    <div className="flex flex-wrap justify-end gap-1 border-t border-slate-100 p-3">
                        {records.links.map((link, index) => link.url ? (
                            <Link key={index} href={link.url} preserveScroll className={`rounded-lg px-3 py-1.5 text-sm ${link.active ? 'bg-blue-700 text-white' : 'text-slate-600 hover:bg-slate-100'}`} dangerouslySetInnerHTML={{ __html: link.label }} />
                        ) : <span key={index} className="rounded-lg px-3 py-1.5 text-sm text-slate-300" dangerouslySetInnerHTML={{ __html: link.label }} />)}
                    </div>
                </section>
            </div>

            {showForm && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && setShowForm(false)}>
                    <form onSubmit={submit} className="w-full max-w-lg space-y-5 rounded-2xl bg-white p-6 shadow-2xl">
                        <div>
                            <h2 className="text-xl font-bold text-slate-900">{editing ? `Edit ${config.singular}` : `Add ${config.singular}`}</h2>
                            <p className="mt-1 text-sm text-slate-500">Enter the details below.</p>
                        </div>
                        {config.fields.map((field) => (
                            <div key={field.name} className="grid gap-2">
                                <Label htmlFor={field.name}>{field.label}</Label>
                                {field.type === 'select' ? (
                                    <select id={field.name} value={form.data[field.name] ?? ''} onChange={(event) => form.setData(field.name, event.target.value)} className="h-10 rounded-md border border-input bg-white px-3 text-sm">
                                        <option value="">Select grade level</option>{field.options?.map((option) => <option key={option} value={option}>{option}</option>)}
                                    </select>
                                ) : <Input
                                    id={field.name}
                                    value={form.data[field.name] ?? ''}
                                    maxLength={entity === 'students' && field.name === 'student_lrn' ? 12 : undefined}
                                    inputMode={entity === 'students' && field.name === 'student_lrn' ? 'numeric' : undefined}
                                    onChange={(event) => {
                                        const value = entity === 'students' && field.name === 'student_lrn'
                                            ? event.target.value.replace(/\D/g, '').slice(0, 12)
                                            : event.target.value;
                                        form.setData(field.name, value);
                                    }}
                                />}
                                <InputError message={form.errors[field.name]} />
                            </div>
                        ))}
                        <div className="flex justify-end gap-2 pt-2">
                            <Button type="button" variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
                            <Button type="submit" disabled={form.processing} className="bg-blue-700 hover:bg-blue-800">{form.processing ? 'Saving...' : 'Save record'}</Button>
                        </div>
                    </form>
                </div>
            )}
        </AppLayout>
    );
}
