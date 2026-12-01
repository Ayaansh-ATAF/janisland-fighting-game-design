'use client';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import useSWR from 'swr';
import { ArrowLeft, Trophy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { getLeaderboard } from '@/app/actions/progress';
import { STORY } from '@/lib/game/story';
import { cn } from '@/lib/utils';
export function Leaderboard({ onBack }) {
    const { data, isLoading, error } = useSWR('leaderboard', () => getLeaderboard());
    return (_jsxs("section", { className: "mx-auto flex w-full max-w-3xl flex-col gap-6", "aria-labelledby": "lb-title", children: [_jsxs("div", { className: "flex items-center gap-4", children: [_jsxs(Button, { variant: "ghost", onClick: onBack, children: [_jsx(ArrowLeft, { className: "size-4" }), " Back"] }), _jsx("h2", { id: "lb-title", className: "font-display text-3xl font-bold text-primary", children: "Hall of Champions" })] }), isLoading && _jsx("p", { className: "text-muted-foreground", children: "Summoning the champions..." }), error && _jsx("p", { className: "text-destructive", children: "Could not load the Hall of Champions." }), data && data.length === 0 && _jsx("p", { className: "text-muted-foreground", children: "No champions yet. Sign in and win a battle to be the first." }), data && data.length > 0 && (_jsx("ol", { className: "flex flex-col gap-2", children: data.map((row, i) => (_jsxs("li", { className: cn('flex items-center gap-4 rounded-lg border bg-card p-4', i === 0 ? 'border-primary' : 'border-border'), children: [_jsx("span", { className: cn('flex size-9 shrink-0 items-center justify-center rounded-full font-display font-bold', i === 0 ? 'bg-primary text-primary-foreground' : 'bg-secondary'), children: i === 0 ? _jsx(Trophy, { className: "size-4", "aria-label": "First place" }) : i + 1 }), _jsxs("div", { className: "min-w-0 flex-1", children: [_jsx("p", { className: "truncate font-semibold", children: row.name }), _jsx("p", { className: "text-xs text-muted-foreground", children: STORY[row.storyNode]?.title ?? 'The Fall of Janisland' })] }), _jsxs("div", { className: "text-right", children: [_jsx("p", { className: "font-display text-xl font-bold text-primary", children: row.wins }), _jsxs("p", { className: "text-xs text-muted-foreground", children: [row.losses, " losses"] })] })] }, i))) }))] }));
}
