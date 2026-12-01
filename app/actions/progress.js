'use server';
import { headers } from 'next/headers';
import { desc, eq, sql } from 'drizzle-orm';
import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { playerProgress, user } from '@/lib/db/schema';
import { STORY, isValidNode } from '@/lib/game/story';
async function getUserId() {
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session?.user)
        throw new Error('Unauthorized');
    return session.user.id;
}
export async function getProgress() {
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session?.user)
        return null;
    const rows = await db.select().from(playerProgress).where(eq(playerProgress.userId, session.user.id)).limit(1);
    return rows[0] ?? null;
}
export async function saveStory(storyNode, path) {
    const userId = await getUserId();
    if (!isValidNode(storyNode))
        throw new Error('Invalid story node');
    const cleanPath = path.filter(isValidNode).slice(-20);
    const pathText = cleanPath.join(',') || 'prologue';
    const chapter = STORY[storyNode].chapter;
    await db
        .insert(playerProgress)
        .values({ userId, storyNode, path: pathText, chapter, updatedAt: new Date() })
        .onConflictDoUpdate({
        target: playerProgress.userId,
        set: { storyNode, path: pathText, chapter, updatedAt: new Date() },
    });
}
export async function recordResult(won) {
    const userId = await getUserId();
    await db
        .insert(playerProgress)
        .values({ userId, wins: won ? 1 : 0, losses: won ? 0 : 1, updatedAt: new Date() })
        .onConflictDoUpdate({
        target: playerProgress.userId,
        set: {
            wins: won ? sql `${playerProgress.wins} + 1` : playerProgress.wins,
            losses: won ? playerProgress.losses : sql `${playerProgress.losses} + 1`,
            updatedAt: new Date(),
        },
    });
}
export async function getLeaderboard() {
    return db
        .select({ name: user.name, wins: playerProgress.wins, losses: playerProgress.losses, storyNode: playerProgress.storyNode })
        .from(playerProgress)
        .innerJoin(user, eq(user.id, playerProgress.userId))
        .orderBy(desc(playerProgress.wins), playerProgress.losses)
        .limit(10);
}
