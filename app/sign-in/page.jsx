import { jsx as _jsx } from "react/jsx-runtime";
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth';
import { AuthForm } from '@/components/auth-form';
export const metadata = { title: 'Sign in | Janisland' };
export default async function SignInPage() {
    const session = await auth.api.getSession({ headers: await headers() });
    if (session?.user)
        redirect('/');
    return _jsx(AuthForm, { mode: "sign-in" });
}
