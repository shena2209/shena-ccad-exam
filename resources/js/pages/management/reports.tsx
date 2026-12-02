import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';

type ReportProps = {
    gradeLevels: number[];
    selectedGradeLevel: number | null;
    summary: { total: number; average_gpa: number; passed: number; passing_rate: number };
    distribution: { band: string; count: number }[];
    grades: {
        data: {
            id: number;
            student: { student_name: string; student_lrn: string };
            section: { section_name: string; grade_level: number };
            subject: { subject_name: string };
            prelim_grade: string | null;
            midterm_grade: string | null;
            final_grade: string | null;
            quarter_1_grade: string | null;
            quarter_2_grade: string | null;
            quarter_3_grade: string | null;
            quarter_4_grade: string | null;
            semester_1_grade: string | null;
            semester_2_grade: string | null;
            computed_gpa: number;
            pass_fail_status: string;
        }[];
        links: { url: string | null; label: string; active: boolean }[];
    };
};

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Dashboard', href: '/dashboard' }, { title: 'Reports', href: '/reports' }];

function formatPeriods(grade: ReportProps['grades']['data'][number]): string {
    const periods = grade.section.grade_level <= 10
        ? [
            ['Q1', grade.quarter_1_grade],
            ['Q2', grade.quarter_2_grade],
            ['Q3', grade.quarter_3_grade],
            ['Q4', grade.quarter_4_grade],
        ]
        : [
            ['Sem 1', grade.semester_1_grade],
            ['Sem 2', grade.semester_2_grade],
        ];
    const recorded = periods
        .filter(([, value]) => value !== null)
        .map(([label, value]) => `${label}: ${value}`)
        .join(' · ');

    return recorded || `Legacy — Prelim: ${grade.prelim_grade} · Midterm: ${grade.midterm_grade} · Final: ${grade.final_grade}`;
}

export default function ReportsPage({ gradeLevels, selectedGradeLevel, summary, distribution, grades }: ReportProps) {
    const maxCount = Math.max(1, ...distribution.map((item) => item.count));

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Academic Reports" />
            <div className="space-y-6 p-4 md:p-8">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                    <div><p className="text-sm font-medium text-blue-700">Academic insights</p><h1 className="mt-1 text-3xl font-bold tracking-tight">Reports</h1><p className="mt-2 text-sm text-slate-500">Review class performance and passing rates.</p></div>
                </div>
                <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white p-4">
                    <label htmlFor="grade_level" className="text-sm font-medium text-slate-700">Grade level</label>
                    <select
                        id="grade_level"
                        name="grade_level"
                        value={selectedGradeLevel ?? ''}
                        onChange={(event) => {
                            const value = event.currentTarget.value;
                            router.get(route('reports.index'), value ? { grade_level: value } : {}, {
                                preserveScroll: true,
                                replace: true,
                            });
                        }}
                        className="h-10 min-w-48 rounded-lg border bg-white px-3 text-sm"
                    >
                        <option value="">All grades</option>
                        {gradeLevels.map((level) => <option key={level} value={level}>Grade {level}</option>)}
                    </select>
                </div>
                <div className="grid gap-4 sm:grid-cols-3">
                    {[{ label: 'Average GPA', value: summary.average_gpa.toFixed(2) }, { label: 'Passing rate', value: `${summary.passing_rate}%` }, { label: 'Graded records', value: summary.total }].map((item) => <div key={item.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><p className="text-sm text-slate-500">{item.label}</p><p className="mt-3 text-3xl font-bold text-slate-900">{item.value}</p></div>)}
                </div>
                <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <h2 className="font-semibold text-slate-900">GPA performance</h2><p className="mt-1 text-sm text-slate-500">Number of graded enrollments by GPA band</p>
                    <div className="mt-7 grid h-48 grid-cols-4 items-end gap-5 border-b border-slate-100 px-2">
                        {distribution.map((item, index) => <div key={item.band} className="flex h-full flex-col items-center justify-end gap-2"><span className="text-xs font-semibold text-slate-600">{item.count}</span><div className={`w-full max-w-24 rounded-t-lg ${['bg-amber-400', 'bg-emerald-500', 'bg-blue-600', 'bg-rose-400'][index]}`} style={{ height: `${Math.max(3, (item.count / maxCount) * 70)}%` }} /><span className="mb-2 text-xs text-slate-500">{item.band}</span></div>)}
                    </div>
                </section>
                <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                    <div className="border-b border-slate-100 p-5"><h2 className="font-semibold text-slate-900">Class summary</h2><p className="mt-1 text-sm text-slate-500">{summary.passed} passed out of {summary.total} graded enrollments</p></div>
                    <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr><th className="px-5 py-3">Student</th><th className="px-5 py-3">Section</th><th className="px-5 py-3">Subject</th><th className="px-5 py-3">Grading periods</th><th className="px-5 py-3">Average</th><th className="px-5 py-3">Status</th></tr></thead><tbody className="divide-y divide-slate-100">{grades.data.map((grade) => <tr key={grade.id}><td className="px-5 py-3">{grade.student.student_name}</td><td className="px-5 py-3">Grade {grade.section.grade_level} · {grade.section.section_name}</td><td className="px-5 py-3">{grade.subject.subject_name}</td><td className="px-5 py-3">{formatPeriods(grade)}</td><td className="px-5 py-3 font-semibold">{Number(grade.computed_gpa).toFixed(2)}</td><td className="px-5 py-3"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${grade.pass_fail_status === 'Passed' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>{grade.pass_fail_status}</span></td></tr>)}</tbody></table></div>
                    <div className="flex justify-end gap-1 border-t border-slate-100 p-3">{grades.links.map((link, index) => link.url ? <Link key={index} href={link.url} preserveScroll className={`rounded-lg px-3 py-1.5 text-sm ${link.active ? 'bg-blue-700 text-white' : 'text-slate-600 hover:bg-slate-100'}`} dangerouslySetInnerHTML={{ __html: link.label }} /> : <span key={index} className="px-3 py-1.5 text-sm text-slate-300" dangerouslySetInnerHTML={{ __html: link.label }} />)}</div>
                </section>
            </div>
        </AppLayout>
    );
}
