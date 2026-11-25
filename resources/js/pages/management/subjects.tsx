import { Head, Link, router, useForm } from '@inertiajs/react';
import { BookOpen, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { FormEvent, useState } from 'react';

import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';

type Teacher = { id: number; teacher_code: string; teacher_name: string };
type Subject = { id: number; subject_code: string; subject_name: string; teacher: Teacher };
type Paginated<T> = { data: T[]; links: { url: string | null; label: string; active: boolean }[]; total: number };

export default function SubjectsPage({ subjects, teachers }: { subjects: Paginated<Subject>; teachers: Teacher[] }) {
    const [query, setQuery] = useState('');
    const [editing, setEditing] = useState<Subject | null>(null);
    const [showForm, setShowForm] = useState(false);
    const form = useForm({ subject_code: '', subject_name: '', teacher_id: '' });
    const breadcrumbs: BreadcrumbItem[] = [{ title: 'Dashboard', href: '/dashboard' }, { title: 'Subjects', href: '/subjects' }];
    const shownSubjects = subjects.data.filter((subject) => `${subject.subject_code} ${subject.subject_name} ${subject.teacher?.teacher_name}`.toLowerCase().includes(query.toLowerCase()));

    const openForm = (subject?: Subject) => {
        setEditing(subject ?? null);
        form.clearErrors();
        form.setData({
            subject_code: subject?.subject_code ?? '',
            subject_name: subject?.subject_name ?? '',
            teacher_id: String(subject?.teacher?.id ?? ''),
        });
        setShowForm(true);
    };

    const submit = (event: FormEvent) => {
        event.preventDefault();
        const options = { onSuccess: () => setShowForm(false) };
        if (editing) form.put(route('subjects.update', editing.id), options);
        else form.post(route('subjects.store'), options);
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Subjects" />
            <div className="space-y-6 p-4 md:p-8">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                    <div><p className="text-sm font-medium text-blue-700">Curriculum</p><h1 className="mt-1 text-3xl font-bold tracking-tight">Subjects Management</h1><p className="mt-2 text-sm text-slate-500">Manage course subjects and their assigned teachers.</p></div>
                    <Button onClick={() => openForm()} className="bg-blue-700 hover:bg-blue-800"><Plus /> Add Subject</Button>
                </div>
                <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                    <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-2 text-sm font-semibold text-slate-700"><BookOpen className="size-4 text-blue-700" /> {subjects.total} subjects</div>
                        <div className="relative w-full sm:w-80"><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" /><Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search subject..." className="pl-9" /></div>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-5 py-3">Subject code</th><th className="px-5 py-3">Subject name</th><th className="px-5 py-3">Assigned teacher</th><th className="px-5 py-3 text-right">Actions</th></tr></thead>
                            <tbody className="divide-y divide-slate-100">
                                {shownSubjects.map((subject) => <tr key={subject.id} className="hover:bg-slate-50/70"><td className="px-5 py-4 font-semibold text-slate-800">{subject.subject_code}</td><td className="px-5 py-4">{subject.subject_name}</td><td className="px-5 py-4">{subject.teacher?.teacher_name ?? '—'}</td><td className="px-5 py-4"><div className="flex justify-end gap-1"><Button variant="ghost" size="icon" aria-label="Edit subject" onClick={() => openForm(subject)}><Pencil className="size-4 text-blue-700" /></Button><Button variant="ghost" size="icon" aria-label="Delete subject" onClick={() => window.confirm('Delete this subject?') && router.delete(route('subjects.destroy', subject.id))}><Trash2 className="size-4 text-rose-600" /></Button></div></td></tr>)}
                                {shownSubjects.length === 0 && <tr><td colSpan={4} className="px-5 py-14 text-center text-slate-500">No subjects found.</td></tr>}
                            </tbody>
                        </table>
                    </div>
                    <div className="flex justify-end gap-1 border-t border-slate-100 p-3">{subjects.links.map((link, index) => link.url ? <Link key={index} href={link.url} preserveScroll className={`rounded-lg px-3 py-1.5 text-sm ${link.active ? 'bg-blue-700 text-white' : 'text-slate-600 hover:bg-slate-100'}`} dangerouslySetInnerHTML={{ __html: link.label }} /> : <span key={index} className="px-3 py-1.5 text-sm text-slate-300" dangerouslySetInnerHTML={{ __html: link.label }} />)}</div>
                </section>
            </div>
            {showForm && <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"><form onSubmit={submit} className="w-full max-w-lg space-y-5 rounded-2xl bg-white p-6 shadow-2xl">
                <div><h2 className="text-xl font-bold">{editing ? 'Edit subject' : 'Add subject'}</h2><p className="mt-1 text-sm text-slate-500">Assign the subject to a teacher.</p></div>
                <div className="grid gap-2"><Label htmlFor="subject_code">Subject code</Label><Input id="subject_code" value={form.data.subject_code} onChange={(event) => form.setData('subject_code', event.target.value)} /><InputError message={form.errors.subject_code} /></div>
                <div className="grid gap-2"><Label htmlFor="subject_name">Subject name</Label><Input id="subject_name" value={form.data.subject_name} onChange={(event) => form.setData('subject_name', event.target.value)} /><InputError message={form.errors.subject_name} /></div>
                <div className="grid gap-2"><Label htmlFor="teacher_id">Assigned teacher</Label><select id="teacher_id" value={form.data.teacher_id} onChange={(event) => form.setData('teacher_id', event.target.value)} className="h-10 rounded-md border border-input bg-white px-3 text-sm"><option value="">Select teacher</option>{teachers.map((teacher) => <option key={teacher.id} value={teacher.id}>{teacher.teacher_name} ({teacher.teacher_code})</option>)}</select><InputError message={form.errors.teacher_id} /></div>
                <div className="flex justify-end gap-2"><Button type="button" variant="outline" onClick={() => setShowForm(false)}>Cancel</Button><Button disabled={form.processing} className="bg-blue-700 hover:bg-blue-800">{form.processing ? 'Saving...' : 'Save subject'}</Button></div>
            </form></div>}
        </AppLayout>
    );
}
