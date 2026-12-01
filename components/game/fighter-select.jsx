'use client';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import Image from 'next/image';
import { useState } from 'react';
import { ArrowLeft, Swords } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { FIGHTERS, HEROES, STAGES } from '@/lib/game/fighters';
const DIFFICULTIES = [
    { label: 'Squire', value: 0.2 },
    { label: 'Knight', value: 0.5 },
    { label: 'Champion', value: 0.8 },
    { label: 'Legend', value: 1 },
];
function StatBar({ label, value, max }) {
    return (_jsxs("div", { className: "flex items-center gap-2 text-xs", children: [_jsx("span", { className: "w-14 text-muted-foreground", children: label }), _jsx("div", { className: "h-1.5 flex-1 overflow-hidden rounded-full bg-secondary", children: _jsx("div", { className: "h-full rounded-full bg-primary", style: { width: `${Math.min(100, (value / max) * 100)}%` } }) })] }));
}
function FighterCard({ f, selected, tag, onClick }) {
    return (_jsxs("button", { type: "button", onClick: onClick, "aria-pressed": Boolean(selected), className: cn('group relative aspect-[3/4] overflow-hidden rounded-md border-2 bg-card text-left transition', selected === 'p1' && 'border-primary ring-2 ring-primary/40', selected === 'p2' && 'border-accent ring-2 ring-accent/40', !selected && 'border-border hover:border-primary/60'), children: [_jsx(Image, { src: f.portrait, alt: f.name, fill: true, sizes: "(max-width: 768px) 33vw, 160px", className: "object-cover transition group-hover:scale-105" }), _jsxs("div", { className: "absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent p-2 pt-8", children: [_jsx("p", { className: "font-display text-xs font-bold leading-tight text-foreground", children: f.name }), _jsx("p", { className: "text-[10px] text-muted-foreground", children: f.kingdom })] }), tag && (_jsx("span", { className: cn('absolute left-1.5 top-1.5 rounded px-1.5 py-0.5 text-[10px] font-bold', selected === 'p2' ? 'bg-accent text-accent-foreground' : 'bg-primary text-primary-foreground'), children: tag }))] }));
}
function FighterDetail({ f, label, accent }) {
    return (_jsxs("div", { className: "flex gap-4 rounded-lg border border-border bg-card/80 p-4", children: [_jsx("div", { className: "relative size-24 shrink-0 overflow-hidden rounded-md border border-border", children: _jsx(Image, { src: f.portrait, alt: "", fill: true, sizes: "96px", className: "object-cover" }) }), _jsxs("div", { className: "flex min-w-0 flex-1 flex-col gap-1.5", children: [_jsx("p", { className: cn('text-[10px] font-bold uppercase tracking-widest', accent ? 'text-accent' : 'text-primary'), children: label }), _jsx("h3", { className: "font-display text-lg font-bold leading-tight", children: f.name }), _jsx("p", { className: "text-xs text-muted-foreground", children: f.title }), _jsx("p", { className: "text-xs leading-relaxed text-foreground/80", children: f.bio }), _jsxs("p", { className: "text-xs", children: [_jsx("span", { className: "text-muted-foreground", children: "Special: " }), _jsx("span", { className: "font-semibold", style: { color: f.special.color }, children: f.special.name })] }), _jsxs("div", { className: "mt-1 flex flex-col gap-1", children: [_jsx(StatBar, { label: "Health", value: f.stats.hp, max: 130 }), _jsx(StatBar, { label: "Power", value: f.stats.power, max: 1.2 }), _jsx(StatBar, { label: "Speed", value: f.stats.speed, max: 1.4 }), _jsx(StatBar, { label: "Defense", value: f.stats.defense, max: 1.2 })] })] })] }));
}
export function FighterSelect({ mode, onBack, onConfirm }) {
    const roster = mode === 'story' ? HEROES : FIGHTERS;
    const [p1, setP1] = useState(roster[0]);
    const [p2, setP2] = useState(FIGHTERS.find((f) => f.id === 'goblin') ?? FIGHTERS[1]);
    const [picking, setPicking] = useState('p1');
    const [stageId, setStageId] = useState(STAGES[0].id);
    const [ai, setAi] = useState(DIFFICULTIES[1].value);
    const twoSlots = mode !== 'story';
    const p2Label = mode === 'versus' ? 'Player 2' : 'CPU Opponent';
    const pick = (f) => {
        if (!twoSlots || picking === 'p1') {
            setP1(f);
            if (twoSlots)
                setPicking('p2');
        }
        else {
            setP2(f);
            setPicking('p1');
        }
    };
    return (_jsxs("section", { className: "mx-auto flex w-full max-w-6xl flex-col gap-6", "aria-labelledby": "select-title", children: [_jsxs("div", { className: "flex items-center justify-between gap-4", children: [_jsxs(Button, { variant: "ghost", onClick: onBack, children: [_jsx(ArrowLeft, { className: "size-4" }), " Back"] }), _jsx("h2", { id: "select-title", className: "text-balance text-center font-display text-2xl font-bold tracking-wide text-primary md:text-3xl", children: mode === 'story' ? 'Choose Your Champion' : mode === 'versus' ? 'Local Multiplayer' : 'Versus CPU' }), _jsx("div", { className: "w-20", "aria-hidden": true })] }), twoSlots && (_jsxs("div", { className: "flex justify-center gap-2", role: "tablist", "aria-label": "Player being selected", children: [_jsx(Button, { role: "tab", "aria-selected": picking === 'p1', variant: picking === 'p1' ? 'default' : 'outline', size: "sm", onClick: () => setPicking('p1'), children: "Picking Player 1" }), _jsxs(Button, { role: "tab", "aria-selected": picking === 'p2', variant: picking === 'p2' ? 'default' : 'outline', size: "sm", onClick: () => setPicking('p2'), className: picking === 'p2' ? 'bg-accent text-accent-foreground hover:bg-accent/90' : '', children: ["Picking ", p2Label] })] })), _jsx("div", { className: "grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-8", children: roster.map((f) => {
                    const sel = f.id === p1.id && f.id === p2.id && twoSlots ? 'p1' : f.id === p1.id ? 'p1' : twoSlots && f.id === p2.id ? 'p2' : null;
                    const tag = [f.id === p1.id ? 'P1' : null, twoSlots && f.id === p2.id ? (mode === 'versus' ? 'P2' : 'CPU') : null].filter(Boolean).join(' / ');
                    return _jsx(FighterCard, { f: f, selected: sel, tag: tag || undefined, onClick: () => pick(f) }, f.id);
                }) }), _jsxs("div", { className: cn('grid gap-4', twoSlots && 'md:grid-cols-2'), children: [_jsx(FighterDetail, { f: p1, label: "Player 1" }), twoSlots && _jsx(FighterDetail, { f: p2, label: p2Label, accent: true })] }), twoSlots && (_jsxs("div", { className: "flex flex-col gap-4 md:flex-row md:items-end md:justify-between", children: [_jsxs("fieldset", { className: "flex flex-col gap-2", children: [_jsx("legend", { className: "mb-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground", children: "Battlefield" }), _jsx("div", { className: "flex flex-wrap gap-2", children: STAGES.map((s) => (_jsxs("button", { type: "button", onClick: () => setStageId(s.id), "aria-pressed": stageId === s.id, className: cn('relative h-16 w-28 overflow-hidden rounded-md border-2 text-left', stageId === s.id ? 'border-primary' : 'border-border opacity-70 hover:opacity-100'), children: [_jsx(Image, { src: s.image, alt: "", fill: true, sizes: "112px", className: "object-cover" }), _jsx("span", { className: "absolute inset-x-0 bottom-0 bg-black/70 px-1.5 py-0.5 text-[10px] font-semibold", children: s.name })] }, s.id))) })] }), mode === 'cpu' && (_jsxs("fieldset", { className: "flex flex-col gap-2", children: [_jsx("legend", { className: "mb-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground", children: "Difficulty" }), _jsx("div", { className: "flex flex-wrap gap-2", children: DIFFICULTIES.map((d) => (_jsx(Button, { size: "sm", variant: ai === d.value ? 'default' : 'outline', onClick: () => setAi(d.value), "aria-pressed": ai === d.value, children: d.label }, d.label))) })] }))] })), _jsx("div", { className: "flex justify-center", children: _jsxs(Button, { size: "lg", className: "px-10 font-display text-base tracking-widest", onClick: () => onConfirm(p1, twoSlots ? p2 : null, stageId, ai), children: [_jsx(Swords, { className: "size-5" }), " ", mode === 'story' ? 'Begin the Journey' : 'Fight!'] }) })] }));
}
