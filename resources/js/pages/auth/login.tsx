import { Head, useForm } from '@inertiajs/react';
import { GraduationCap, LoaderCircle, LockKeyhole } from 'lucide-react';
import { FormEventHandler } from 'react';

import InputError from '@/components/input-error';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface LoginForm extends Record<string, string | boolean> {
    login: string;
    password: string;
    remember: boolean;
}

interface LoginProps {
    status?: string;
    canResetPassword: boolean;
}

export default function Login({ status, canResetPassword }: LoginProps) {
    const { data, setData, post, processing, errors, reset } = useForm<LoginForm>({
        login: '',
        password: '',
        remember: false,
    });

    const submit: FormEventHandler = (event) => {
        event.preventDefault();
        post(route('login'), { onFinish: () => reset('password') });
    };

    return (
        <div className="min-h-screen bg-slate-100 p-4 text-slate-900">
            <Head title="Sign in" />
            <div className="mx-auto flex min-h-[calc(100vh-2rem)] max-w-5xl overflow-hidden rounded-3xl bg-white shadow-2xl shadow-slate-900/10">
                <aside className="relative hidden w-[43%] flex-col justify-between overflow-hidden bg-gradient-to-br from-blue-950 via-blue-900 to-blue-700 p-10 text-white md:flex">
                    <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(circle at 20% 75%, #93c5fd 0, transparent 35%), linear-gradient(160deg, transparent 50%, #0f172a 100%)' }} />
                    <div className="relative inline-flex size-fit rounded-2xl bg-white/10 p-4 ring-1 ring-white/20">
                        <GraduationCap className="size-10" />
                    </div>
                    <div className="relative">
                        <p className="text-sm font-semibold tracking-[0.3em] text-blue-200">HS GRADES</p>
                        <h1 className="mt-3 text-4xl font-bold tracking-tight">School records,<br />made simpler.</h1>
                        <p className="mt-4 max-w-xs text-sm leading-6 text-blue-100">High School Student Grading &amp; Class Enrollment System</p>
                    </div>
                    <p className="relative text-xs text-blue-200">Learn · Enroll · Excel</p>
                </aside>
                <main className="flex flex-1 items-center justify-center px-6 py-12 sm:px-12">
                    <div className="w-full max-w-sm">
                        <div className="mb-8 flex items-center gap-3 text-blue-900 md:hidden">
                            <GraduationCap className="size-9" />
                            <span className="text-xl font-bold">HS Grades</span>
                        </div>
                        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-700">Administrator portal</p>
                        <h2 className="mt-3 text-3xl font-bold tracking-tight">Welcome back!</h2>
                        <p className="mt-2 text-sm text-slate-500">Sign in to continue to your dashboard.</p>
                        <form className="mt-8 space-y-5" onSubmit={submit}>
                            <div className="grid gap-2">
                                <Label htmlFor="login">Username or email</Label>
                                <Input
                                    id="login"
                                    type="text"
                                    required
                                    autoFocus
                                    autoComplete="username"
                                    value={data.login}
                                    onChange={(event) => setData('login', event.target.value)}
                                    placeholder="Enter your username or email"
                                    className="h-12 rounded-xl"
                                />
                                <InputError message={errors.login} />
                            </div>
                            <div className="grid gap-2">
                                <div className="flex items-center justify-between">
                                    <Label htmlFor="password">Password</Label>
                                    {canResetPassword && <TextLink href={route('password.request')} className="text-sm text-blue-700">Forgot password?</TextLink>}
                                </div>
                                <div className="relative">
                                    <LockKeyhole className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                                    <Input
                                        id="password"
                                        type="password"
                                        required
                                        autoComplete="current-password"
                                        value={data.password}
                                        onChange={(event) => setData('password', event.target.value)}
                                        placeholder="Enter your password"
                                        className="h-12 rounded-xl pl-10"
                                    />
                                </div>
                                <InputError message={errors.password} />
                            </div>
                            <label className="flex items-center gap-2 text-sm text-slate-600">
                                <input
                                    type="checkbox"
                                    checked={data.remember}
                                    onChange={(event) => setData('remember', event.target.checked)}
                                    className="size-4 rounded border-slate-300 text-blue-700 focus:ring-blue-700"
                                />
                                Remember me
                            </label>
                            <Button type="submit" className="h-12 w-full rounded-xl bg-blue-700 text-base hover:bg-blue-800" disabled={processing}>
                                {processing && <LoaderCircle className="size-4 animate-spin" />}
                                Sign in
                            </Button>
                        </form>
                        {status && <p className="mt-5 text-center text-sm font-medium text-emerald-700">{status}</p>}
                    </div>
                </main>
            </div>
        </div>
    );
}
