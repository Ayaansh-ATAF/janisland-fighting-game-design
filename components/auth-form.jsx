'use client';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Swords } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { authClient } from '@/lib/auth-client';
export function AuthForm({ mode }) {
    const router = useRouter();
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(false);
    const isSignUp = mode === 'sign-up';
    const onSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        setLoading(true);
        const form = new FormData(e.currentTarget);
        const email = String(form.get('email') ?? '').trim();
        const password = String(form.get('password') ?? '');
        const name = String(form.get('name') ?? '').trim();
        const result = isSignUp ? await authClient.signUp.email({ email, password, name }) : await authClient.signIn.email({ email, password });
        setLoading(false);
        if (result.error) {
            setError(isSignUp ? 'Could not create your account. Try a different email or a longer password.' : 'Invalid email or password.');
            return;
        }
        router.push('/');
        router.refresh();
    };
    const inputClass = 'h-10 rounded-md border border-input bg-background/60 px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40';
    return (_jsxs("main", { className: "relative flex min-h-dvh items-center justify-center px-4 py-10", children: [_jsx(Image, { src: "/stages/castle.png", alt: "", fill: true, sizes: "100vw", className: "object-cover opacity-30", priority: true }), _jsx("div", { className: "absolute inset-0 bg-gradient-to-b from-background/60 to-background" }), _jsxs("div", { className: "relative flex w-full max-w-sm flex-col gap-6 rounded-xl border border-border bg-card/90 p-6 backdrop-blur md:p-8", children: [_jsxs(Link, { href: "/", className: "flex items-center justify-center gap-2 font-display text-2xl font-bold tracking-widest text-primary", children: [_jsx(Swords, { className: "size-6", "aria-hidden": true }), " Janisland"] }), _jsxs("div", { className: "text-center", children: [_jsx("h1", { className: "font-display text-xl font-bold", children: isSignUp ? 'Forge Your Legend' : 'Return, Champion' }), _jsx("p", { className: "text-sm text-muted-foreground", children: isSignUp ? 'Create an account to save your path and wins.' : 'Sign in to continue your story.' })] }), _jsxs("form", { onSubmit: onSubmit, className: "flex flex-col gap-4", children: [isSignUp && (_jsxs("label", { className: "flex flex-col gap-1.5 text-sm font-medium", children: ["Champion name", _jsx("input", { name: "name", required: true, maxLength: 40, autoComplete: "nickname", className: inputClass })] })), _jsxs("label", { className: "flex flex-col gap-1.5 text-sm font-medium", children: ["Email", _jsx("input", { name: "email", type: "email", required: true, autoComplete: "email", className: inputClass })] }), _jsxs("label", { className: "flex flex-col gap-1.5 text-sm font-medium", children: ["Password", _jsx("input", { name: "password", type: "password", required: true, minLength: 8, autoComplete: isSignUp ? 'new-password' : 'current-password', className: inputClass })] }), error && (_jsx("p", { role: "alert", className: "text-sm text-destructive", children: error })), _jsx(Button, { type: "submit", size: "lg", disabled: loading, className: "font-display tracking-widest", children: loading ? 'Please wait...' : isSignUp ? 'Create Account' : 'Sign In' })] }), _jsxs("p", { className: "text-center text-sm text-muted-foreground", children: [isSignUp ? 'Already a champion? ' : 'New to Janisland? ', _jsx(Link, { href: isSignUp ? '/sign-in' : '/sign-up', className: "font-semibold text-primary hover:underline", children: isSignUp ? 'Sign in' : 'Create an account' })] }), _jsx(Link, { href: "/", className: "text-center text-xs text-muted-foreground hover:text-foreground", children: "Play as guest" })] })] }));
}
