import { Head, Link } from '@inertiajs/react';
import { ArrowRight, BookOpen, CheckCircle2, GraduationCap, Users, UserRound } from 'lucide-react';

import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';

type DashboardProps = {
    totals: { students: number; subjects: number; teachers: number; passing_rate: number };
    distribution: { band: string; count: number }[];
    recentGrades: {
        id: number;
        student: { student_name: string };
        subject: { subject_name: string };
        computed_gpa: number | null;
        pass_fail_status: string | null;
    }[];
};

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Dashboard', href: '/dashboard' }];

export default function Dashboard({ totals, distribution, recentGrades }: DashboardProps) {
    const maxCount = Math.max(1, ...distribution.map((item) => item.count));
    const stats = [
        { label: 'Total students', value: totals.students, icon: Users, tone: 'bg-blue-50 text-blue-700' },
        { label: 'Subjects', value: totals.subjects, icon: BookOpen, tone: 'bg-violet-50 text-violet-700' },
        { label: 'Teachers', value: totals.teachers, icon: UserRound, tone: 'bg-cyan-50 text-cyan-700' },
        { label: 'Passing rate', value: `${totals.passing_rate}%`, icon: CheckCircle2, tone: 'bg-emerald-50 text-emerald-700' },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />
            <div className="space-y-7 p-4 md:p-8">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                    <div><p className="text-sm font-medium text-blue-700">School overview</p><h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">Dashboard</h1><p className="mt-2 text-sm text-slate-500">A quick view of your academic records and student performance.</p></div>
                    <Link href="/enrollment" className="inline-flex items-center gap-2 self-start rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-800">Enroll a student <ArrowRight className="size-4" /></Link>
                </div>
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {stats.map((stat) => <div key={stat.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex items-center justify-between"><span className="text-sm font-medium text-slate-500">{stat.label}</span><span className={`rounded-xl p-2.5 ${stat.tone}`}><stat.icon className="size-5" /></span></div><p className="mt-4 text-3xl font-bold tracking-tight text-slate-900">{stat.value}</p></div>)}
                </div>
                <div className="grid gap-5 xl:grid-cols-[1fr_1.25fr]">
                    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                        <div className="flex items-start justify-between"><div><h2 className="font-semibold text-slate-900">GPA Distribution</h2><p className="mt-1 text-sm text-slate-500">Students grouped by computed GPA</p></div><GraduationCap className="size-5 text-blue-700" /></div>
                        <div className="mt-8 flex h-52 items-end justify-around gap-4 border-b border-slate-100 px-2">
                            {distribution.map((item, index) => <div key={item.band} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                                <span className="text-xs font-semibold text-slate-600">{item.count}</span>
                                <div className={`w-full max-w-14 rounded-t-lg ${['bg-blue-600', 'bg-sky-500', 'bg-emerald-500', 'bg-amber-400'][index]}`} style={{ height: `${Math.max(4, (item.count / maxCount) * 72)}%` }} />
                                <span className="mb-2 text-xs text-slate-500">{item.band}</span>
                            </div>)}
                        </div>
                        <p className="mt-4 text-xs text-slate-400">Only records with all required grading periods completed are included.</p>
                    </section>
                    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                        <div className="flex items-center justify-between border-b border-slate-100 p-5"><div><h2 className="font-semibold text-slate-900">Recent Grades</h2><p className="mt-1 text-sm text-slate-500">Latest recorded academic results</p></div><Link href="/student-grades" className="inline-flex items-center gap-1 text-sm font-semibold text-blue-700 hover:text-blue-900">View all <ArrowRight className="size-4" /></Link></div>
                        <div className="divide-y divide-slate-100">
                            {recentGrades.map((grade) => <div key={grade.id} className="flex items-center justify-between gap-3 px-5 py-4"><div className="min-w-0"><p className="truncate text-sm font-semibold text-slate-800">{grade.student.student_name}</p><p className="mt-1 truncate text-xs text-slate-500">{grade.subject.subject_name}</p></div><div className="flex shrink-0 items-center gap-3"><span className="text-sm font-semibold text-slate-800">{grade.computed_gpa?.toFixed(2) ?? '—'}</span><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${grade.pass_fail_status === 'Passed' ? 'bg-emerald-100 text-emerald-700' : grade.pass_fail_status === 'Failed' ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-700'}`}>{grade.pass_fail_status ?? 'Pending'}</span></div></div>)}
                            {recentGrades.length === 0 && <p className="px-5 py-12 text-center text-sm text-slate-500">No grades recorded yet.</p>}
                        </div>
                    </section>
                </div>
            </div>
        </AppLayout>
    );
}
