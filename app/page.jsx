import { jsx as _jsx } from "react/jsx-runtime";
import { headers } from 'next/headers';
import { auth } from '@/lib/auth';
import { getProgress } from '@/app/actions/progress';
import { GameApp } from '@/components/game/game-app';
export default async function Page() {
    const session = await auth.api.getSession({ headers: await headers() });
    const progress = session?.user ? await getProgress() : null;
    const user = session?.user ? { name: session.user.name, email: session.user.email } : null;
    return (_jsx(GameApp, { user: user, initialProgress: progress ? { storyNode: progress.storyNode, path: progress.path, wins: progress.wins, losses: progress.losses } : null }, session?.user?.id ?? 'guest'));
}
