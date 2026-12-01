'use client';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useRef, useState } from 'react';
import { Pause, Play, LogOut, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { aiInput, createAIMemory, createMatch, H, stepMatch, W } from '@/lib/game/engine';
import { renderMatch } from '@/lib/game/render';
import { getStage } from '@/lib/game/fighters';
import { TouchControls } from './touch-controls';
const P1_KEYS = { left: ['KeyA'], right: ['KeyD'], up: ['KeyW', 'Space'], down: ['KeyS'], light: ['KeyJ'], heavy: ['KeyK'], special: ['KeyL'] };
const P2_KEYS = {
    left: ['ArrowLeft'],
    right: ['ArrowRight'],
    up: ['ArrowUp'],
    down: ['ArrowDown'],
    light: ['Comma', 'Numpad1'],
    heavy: ['Period', 'Numpad2'],
    special: ['Slash', 'Numpad3'],
};
const GAME_CODES = new Set([...Object.values(P1_KEYS).flat(), ...Object.values(P2_KEYS).flat()]);
function readInput(map, held, pressed, touch) {
    const isHeld = (k) => map[k].some((c) => held.has(c)) || Boolean(touch?.held[k]);
    const isPressed = (k) => map[k].some((c) => pressed.has(c)) || Boolean(touch?.pressed[k]);
    return {
        left: isHeld('left'),
        right: isHeld('right'),
        down: isHeld('down'),
        up: isPressed('up'),
        light: isPressed('light'),
        heavy: isPressed('heavy'),
        special: isPressed('special'),
    };
}
function loadImage(src) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = src;
    return img;
}
export function FightScreen({ config, onFinish, onQuit }) {
    const canvasRef = useRef(null);
    const matchRef = useRef(null);
    const pausedRef = useRef(false);
    const touchRef = useRef({ held: {}, pressed: {} });
    const [paused, setPaused] = useState(false);
    const [runKey, setRunKey] = useState(0);
    const onFinishRef = useRef(onFinish);
    onFinishRef.current = onFinish;
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas)
            return;
        const ctx = canvas.getContext('2d');
        if (!ctx)
            return;
        const match = createMatch(config.p1, config.p2, config.mods1, config.mods2);
        matchRef.current = match;
        const stage = getStage(config.stageId);
        const rootStyle = getComputedStyle(document.documentElement);
        const assets = {
            stage: loadImage(stage.image),
            portraits: [loadImage(config.p1.portrait), loadImage(config.p2.portrait)],
            displayFont: rootStyle.getPropertyValue('--font-cinzel').trim() || 'Georgia, serif',
            bodyFont: rootStyle.getPropertyValue('--font-inter').trim() || 'system-ui, sans-serif',
            tint: stage.tint,
            labels: config.mode === 'versus' ? ['PLAYER 1', 'PLAYER 2'] : ['PLAYER 1', config.mode === 'story' ? 'ENEMY' : 'CPU'],
        };
        const held = new Set();
        const pressed = new Set();
        const ai = createAIMemory();
        const onKeyDown = (e) => {
            if (e.code === 'Escape' || e.code === 'KeyP') {
                pausedRef.current = !pausedRef.current;
                setPaused(pausedRef.current);
                return;
            }
            if (GAME_CODES.has(e.code))
                e.preventDefault();
            if (!held.has(e.code))
                pressed.add(e.code);
            held.add(e.code);
        };
        const onKeyUp = (e) => held.delete(e.code);
        const onBlur = () => held.clear();
        window.addEventListener('keydown', onKeyDown);
        window.addEventListener('keyup', onKeyUp);
        window.addEventListener('blur', onBlur);
        let raf = 0;
        let last = performance.now();
        let acc = 0;
        let finished = false;
        const STEP = 1000 / 60;
        const loop = (now) => {
            acc += Math.min(100, now - last);
            last = now;
            while (acc >= STEP) {
                acc -= STEP;
                if (!pausedRef.current && !finished) {
                    const touch = touchRef.current;
                    const i1 = readInput(P1_KEYS, held, pressed, touch);
                    const i2 = config.mode === 'versus' ? readInput(P2_KEYS, held, pressed) : aiInput(match, 1, config.aiLevel, ai);
                    stepMatch(match, [i1, i2]);
                    pressed.clear();
                    touch.pressed = {};
                    if (match.phase === 'matchEnd' && match.winner !== null) {
                        finished = true;
                        const w = match.winner;
                        setTimeout(() => onFinishRef.current(w), 1600);
                    }
                }
            }
            renderMatch(ctx, match, assets);
            raf = requestAnimationFrame(loop);
        };
        raf = requestAnimationFrame(loop);
        return () => {
            cancelAnimationFrame(raf);
            window.removeEventListener('keydown', onKeyDown);
            window.removeEventListener('keyup', onKeyUp);
            window.removeEventListener('blur', onBlur);
        };
    }, [config, runKey]);
    const togglePause = () => {
        pausedRef.current = !pausedRef.current;
        setPaused(pausedRef.current);
    };
    const restart = () => {
        pausedRef.current = false;
        setPaused(false);
        setRunKey((k) => k + 1);
    };
    return (_jsxs("div", { className: "flex w-full flex-col items-center gap-3", children: [_jsxs("div", { className: "relative w-full max-w-5xl overflow-hidden rounded-lg border border-border shadow-2xl shadow-black/60", children: [_jsx("canvas", { ref: canvasRef, width: W, height: H, className: "block aspect-video w-full bg-black", "aria-label": `Battle: ${config.p1.name} versus ${config.p2.name}`, role: "img" }), _jsx("button", { type: "button", onClick: togglePause, className: "absolute bottom-3 right-3 flex size-9 items-center justify-center rounded-md border border-border bg-background/70 text-foreground backdrop-blur hover:bg-background", "aria-label": paused ? 'Resume' : 'Pause', children: paused ? _jsx(Play, { className: "size-4" }) : _jsx(Pause, { className: "size-4" }) }), paused && (_jsxs("div", { className: "absolute inset-0 flex flex-col items-center justify-center gap-4 bg-background/80 backdrop-blur-sm", children: [_jsx("h2", { className: "font-display text-4xl font-bold tracking-widest text-primary", children: "Paused" }), _jsxs("div", { className: "flex flex-wrap justify-center gap-3", children: [_jsxs(Button, { onClick: togglePause, children: [_jsx(Play, { className: "size-4" }), " Resume"] }), _jsxs(Button, { variant: "secondary", onClick: restart, children: [_jsx(RotateCcw, { className: "size-4" }), " Restart"] }), _jsxs(Button, { variant: "outline", onClick: onQuit, children: [_jsx(LogOut, { className: "size-4" }), " Quit"] })] })] }))] }), _jsx(TouchControls, { stateRef: touchRef }), _jsx(ControlsLegend, { versus: config.mode === 'versus' })] }));
}
function Key({ children }) {
    return _jsx("kbd", { className: "rounded border border-border bg-secondary px-1.5 py-0.5 font-mono text-xs text-foreground", children: children });
}
export function ControlsLegend({ versus }) {
    return (_jsxs("div", { className: "flex w-full max-w-5xl flex-wrap justify-center gap-x-8 gap-y-2 text-xs text-muted-foreground", children: [_jsxs("p", { className: "flex flex-wrap items-center gap-1.5", children: [_jsx("span", { className: "font-semibold text-primary", children: "P1" }), " Move ", _jsx(Key, { children: "A" }), _jsx(Key, { children: "D" }), " Jump ", _jsx(Key, { children: "W" }), " Block ", _jsx(Key, { children: "S" }), " Light ", _jsx(Key, { children: "J" }), " Heavy ", _jsx(Key, { children: "K" }), " Special ", _jsx(Key, { children: "L" })] }), versus && (_jsxs("p", { className: "flex flex-wrap items-center gap-1.5", children: [_jsx("span", { className: "font-semibold text-accent", children: "P2" }), " Move ", _jsx(Key, { children: '\u2190' }), _jsx(Key, { children: '\u2192' }), " Jump ", _jsx(Key, { children: '\u2191' }), " Block ", _jsx(Key, { children: '\u2193' }), " Light ", _jsx(Key, { children: "," }), " Heavy ", _jsx(Key, { children: "." }), " Special", ' ', _jsx(Key, { children: "/" })] })), _jsxs("p", { className: "flex items-center gap-1.5", children: ["Pause ", _jsx(Key, { children: "Esc" })] })] }));
}
