import { GROUND, H, SPECIAL_COST, W } from './engine';
const TAU = Math.PI * 2;
function limb(ctx, x, y, angle, len) {
    const ex = x + Math.sin(angle) * len;
    const ey = y + Math.cos(angle) * len;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(ex, ey);
    ctx.stroke();
    return { x: ex, y: ey };
}
function drawWeapon(ctx, f, hx, hy, angle, color) {
    const d = f.def;
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(-angle);
    ctx.lineCap = 'round';
    const metal = color(d.colors.weapon);
    const accent = color(d.colors.accent);
    switch (d.weapon) {
        case 'greatsword':
        case 'sword': {
            const len = d.weapon === 'greatsword' ? 66 : 54;
            ctx.strokeStyle = '#3a2a1a';
            ctx.lineWidth = 5;
            ctx.beginPath();
            ctx.moveTo(0, -8);
            ctx.lineTo(0, 4);
            ctx.stroke();
            ctx.strokeStyle = accent;
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.moveTo(-10, 4);
            ctx.lineTo(10, 4);
            ctx.stroke();
            ctx.fillStyle = metal;
            ctx.beginPath();
            ctx.moveTo(-4, 6);
            ctx.lineTo(4, 6);
            ctx.lineTo(3, len);
            ctx.lineTo(0, len + 8);
            ctx.lineTo(-3, len);
            ctx.closePath();
            ctx.fill();
            break;
        }
        case 'scimitar': {
            ctx.strokeStyle = accent;
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.moveTo(-9, 4);
            ctx.lineTo(9, 4);
            ctx.stroke();
            ctx.fillStyle = metal;
            ctx.beginPath();
            ctx.moveTo(-3, 6);
            ctx.quadraticCurveTo(-4, 34, 10, 58);
            ctx.quadraticCurveTo(8, 30, 4, 6);
            ctx.closePath();
            ctx.fill();
            break;
        }
        case 'axe': {
            ctx.strokeStyle = '#5a3a1a';
            ctx.lineWidth = 5;
            ctx.beginPath();
            ctx.moveTo(0, -6);
            ctx.lineTo(0, 50);
            ctx.stroke();
            ctx.fillStyle = metal;
            ctx.beginPath();
            ctx.moveTo(0, 32);
            ctx.quadraticCurveTo(22, 30, 24, 46);
            ctx.quadraticCurveTo(22, 58, 0, 54);
            ctx.closePath();
            ctx.fill();
            break;
        }
        case 'spear': {
            ctx.strokeStyle = '#6a4a2a';
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.moveTo(0, -30);
            ctx.lineTo(0, 70);
            ctx.stroke();
            ctx.fillStyle = metal;
            ctx.beginPath();
            ctx.moveTo(-5, 68);
            ctx.lineTo(0, 88);
            ctx.lineTo(5, 68);
            ctx.closePath();
            ctx.fill();
            break;
        }
        case 'staff': {
            ctx.strokeStyle = metal;
            ctx.lineWidth = 5;
            ctx.beginPath();
            ctx.moveTo(0, -34);
            ctx.lineTo(0, 54);
            ctx.stroke();
            ctx.fillStyle = color(d.special.color);
            ctx.shadowColor = d.special.color;
            ctx.shadowBlur = 16;
            ctx.beginPath();
            ctx.arc(0, 58, 7, 0, TAU);
            ctx.fill();
            ctx.shadowBlur = 0;
            break;
        }
        case 'daggers': {
            ctx.fillStyle = metal;
            ctx.beginPath();
            ctx.moveTo(-3, 4);
            ctx.lineTo(3, 4);
            ctx.lineTo(0, 30);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = accent;
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(-6, 3);
            ctx.lineTo(6, 3);
            ctx.stroke();
            break;
        }
        case 'claws': {
            ctx.strokeStyle = metal;
            ctx.lineWidth = 3;
            for (let i = -1; i <= 1; i++) {
                ctx.beginPath();
                ctx.moveTo(i * 4, 2);
                ctx.quadraticCurveTo(i * 6 + 4, 14, i * 4 + 6, 22);
                ctx.stroke();
            }
            break;
        }
    }
    ctx.restore();
}
function getPose(f) {
    const t = f.anim;
    const pose = { lean: 0, front: 0.9 + Math.sin(t * 0.08) * 0.06, back: 0.5, legF: 0.22, legB: -0.22, bob: Math.sin(t * 0.08) * 1.5, weaponTilt: 0.5 };
    if (f.def.weapon === 'staff' || f.def.weapon === 'spear')
        pose.weaponTilt = 0.9;
    switch (f.state) {
        case 'walk': {
            const s = Math.sin(t * 0.25);
            pose.legF = s * 0.55;
            pose.legB = -s * 0.55;
            pose.back = 0.5 - s * 0.3;
            pose.bob = Math.abs(s) * -2;
            break;
        }
        case 'jump':
            pose.legF = 0.7;
            pose.legB = -0.1;
            pose.front = 1.7;
            pose.back = 2.2;
            break;
        case 'block':
            pose.front = 2.3;
            pose.back = 1.6;
            pose.weaponTilt = 1.1;
            pose.lean = -0.08;
            pose.legF = 0.35;
            pose.legB = -0.35;
            pose.bob = 3;
            break;
        case 'hit':
            pose.lean = -0.35;
            pose.front = 0.3;
            pose.back = -0.2;
            pose.legF = 0.3;
            pose.legB = -0.1;
            break;
        case 'victory':
            pose.front = 2.9 + Math.sin(t * 0.15) * 0.08;
            pose.back = 0.4;
            pose.weaponTilt = 0;
            break;
        case 'attack': {
            const a = f.attack;
            if (!a)
                break;
            const { startup, active } = a.spec;
            const fr = a.frame;
            if (a.kind === 'light') {
                pose.front = fr < startup ? 0.6 : fr < startup + active ? 1.75 : 1.4;
                pose.weaponTilt = fr < startup + active ? 0 : 0.3;
                pose.lean = fr >= startup ? 0.12 : 0;
                pose.legF = 0.5;
                pose.legB = -0.35;
            }
            else if (a.kind === 'heavy') {
                const p = Math.min(1, fr / startup);
                pose.front = fr < startup ? 0.8 + p * 2.4 : fr < startup + active ? 3.2 - ((fr - startup) / active) * 2.1 : 1.1;
                pose.weaponTilt = fr < startup ? 0.3 : -0.2;
                pose.lean = fr < startup ? -0.12 : 0.22;
                pose.legF = 0.6;
                pose.legB = -0.45;
            }
            else if (a.kind === 'air') {
                pose.front = fr < startup ? 2.6 : 0.9;
                pose.weaponTilt = 0.2;
                pose.legF = 0.8;
                pose.legB = 0.2;
            }
            else {
                pose.front = 1.6;
                pose.back = 1.9;
                pose.weaponTilt = 0;
                pose.lean = 0.15;
                pose.legF = 0.55;
                pose.legB = -0.5;
            }
            break;
        }
    }
    return pose;
}
function drawHeadgear(ctx, f, hx, hy, color) {
    const d = f.def;
    const accent = color(d.colors.accent);
    switch (d.headgear) {
        case 'crown': {
            ctx.fillStyle = d.side === 'villain' ? color('#6a6a5a') : color('#e8b84a');
            ctx.beginPath();
            ctx.moveTo(hx - 12, hy - 8);
            ctx.lineTo(hx - 12, hy - 20);
            ctx.lineTo(hx - 6, hy - 13);
            ctx.lineTo(hx, hy - 23);
            ctx.lineTo(hx + 6, hy - 13);
            ctx.lineTo(hx + 12, hy - 20);
            ctx.lineTo(hx + 12, hy - 8);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = d.side === 'villain' ? color(d.colors.accent) : color('#c8283a');
            ctx.beginPath();
            ctx.arc(hx, hy - 12, 2.2, 0, TAU);
            ctx.fill();
            break;
        }
        case 'helm':
            ctx.fillStyle = color(d.colors.weapon);
            ctx.beginPath();
            ctx.arc(hx, hy - 1, 15, Math.PI, 0);
            ctx.fill();
            ctx.fillRect(hx - 15, hy - 2, 30, 4);
            ctx.fillStyle = accent;
            ctx.fillRect(hx - 2, hy - 22, 4, 10);
            break;
        case 'hood':
            ctx.fillStyle = color(d.colors.primary);
            ctx.beginPath();
            ctx.arc(hx - 2, hy, 16, Math.PI * 0.9, Math.PI * 0.1 + TAU);
            ctx.lineTo(hx - 18, hy + 14);
            ctx.closePath();
            ctx.fill();
            break;
        case 'horns':
            ctx.strokeStyle = color('#e8dcc0');
            ctx.lineWidth = 4;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(hx - 8, hy - 9);
            ctx.quadraticCurveTo(hx - 18, hy - 20, hx - 12, hy - 28);
            ctx.moveTo(hx + 8, hy - 9);
            ctx.quadraticCurveTo(hx + 18, hy - 20, hx + 14, hy - 28);
            ctx.stroke();
            break;
        case 'circlet':
            ctx.strokeStyle = accent;
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(hx, hy, 13, Math.PI * 1.08, Math.PI * 1.92);
            ctx.stroke();
            ctx.fillStyle = color(d.special.color);
            ctx.beginPath();
            ctx.arc(hx + 2, hy - 13, 2.5, 0, TAU);
            ctx.fill();
            break;
    }
}
export function drawFighter(ctx, f, frame) {
    const d = f.def;
    const s = d.build.scale;
    const white = f.flash > 0 && f.flash % 4 < 2;
    const color = (c) => (white ? '#ffffff' : c);
    const airborne = Math.max(0, GROUND - f.y);
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath();
    ctx.ellipse(f.x, GROUND + 2, 34 * s * Math.max(0.5, 1 - airborne / 300), 8, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.translate(f.x, f.y);
    if (f.state === 'ko') {
        const p = Math.min(1, f.koTimer / 24);
        ctx.translate(0, -8 * p);
        ctx.rotate(-f.facing * (Math.PI / 2) * p * (f.onGround ? 1 : 0.6));
    }
    ctx.scale(f.facing * s, s);
    if (f.attack?.kind === 'special') {
        ctx.save();
        ctx.globalAlpha = 0.35 + Math.sin(frame * 0.5) * 0.15;
        ctx.fillStyle = d.special.color;
        ctx.shadowColor = d.special.color;
        ctx.shadowBlur = 30;
        ctx.beginPath();
        ctx.ellipse(0, -60, 38, 70, 0, 0, TAU);
        ctx.fill();
        ctx.restore();
    }
    const pose = getPose(f);
    const hunch = d.build.hunch;
    const hipY = -50 + pose.bob;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = color(shade(d.colors.secondary, -0.25));
    ctx.lineWidth = 11;
    limb(ctx, -4, hipY, pose.legB, 50);
    ctx.strokeStyle = color(shade(d.colors.secondary, -0.05));
    limb(ctx, 4, hipY, pose.legF, 50);
    ctx.save();
    ctx.translate(0, hipY);
    ctx.rotate(pose.lean + hunch * 0.25);
    const shoulderY = -42;
    const headY = shoulderY - 18 + hunch * 6;
    const headX = 4 + hunch * 8;
    if (d.cape) {
        const sway = Math.sin(frame * 0.1 + f.x * 0.01) * 4 - f.vx * 1.2;
        ctx.fillStyle = color(d.side === 'hero' ? d.colors.secondary : shade(d.colors.secondary, -0.2));
        ctx.beginPath();
        ctx.moveTo(-6, shoulderY - 2);
        ctx.quadraticCurveTo(-30 + sway, -10, -26 + sway * 1.5, 34);
        ctx.lineTo(-4, 20);
        ctx.closePath();
        ctx.fill();
    }
    ctx.strokeStyle = color(shade(d.colors.primary, -0.3));
    ctx.lineWidth = 9;
    const backHand = limb(ctx, -4, shoulderY + 4, pose.back, 38);
    if (d.weapon === 'daggers')
        drawWeapon(ctx, f, backHand.x, backHand.y, pose.back + 0.3, color);
    ctx.strokeStyle = color(d.colors.primary);
    ctx.lineWidth = 28;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(2, shoulderY + 8);
    ctx.stroke();
    ctx.strokeStyle = color(d.colors.accent);
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-13, -2);
    ctx.lineTo(14, -2);
    ctx.stroke();
    ctx.strokeStyle = color(shade(d.colors.primary, 0.25));
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-6, shoulderY + 6);
    ctx.lineTo(8, shoulderY + 6);
    ctx.stroke();
    ctx.fillStyle = color(d.colors.skin);
    ctx.beginPath();
    ctx.arc(headX, headY, 13, 0, TAU);
    ctx.fill();
    if (d.build.ears) {
        ctx.beginPath();
        ctx.moveTo(headX - 8, headY - 2);
        ctx.lineTo(headX - 26, headY - 10);
        ctx.lineTo(headX - 9, headY + 5);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(headX + 8, headY - 2);
        ctx.lineTo(headX + 22, headY - 12);
        ctx.lineTo(headX + 10, headY + 5);
        ctx.closePath();
        ctx.fill();
    }
    const glowEyes = d.side === 'villain';
    ctx.fillStyle = color(d.colors.eyes);
    if (glowEyes) {
        ctx.shadowColor = d.colors.eyes;
        ctx.shadowBlur = 10;
    }
    ctx.beginPath();
    ctx.arc(headX + 6, headY - 2, 2.2, 0, TAU);
    ctx.arc(headX + 11, headY - 2, 1.8, 0, TAU);
    ctx.fill();
    ctx.shadowBlur = 0;
    drawHeadgear(ctx, f, headX, headY, color);
    ctx.strokeStyle = color(d.colors.skin);
    ctx.lineWidth = 9;
    const hand = limb(ctx, 6, shoulderY + 4, pose.front, 38);
    ctx.strokeStyle = color(d.colors.primary);
    ctx.lineWidth = 10;
    limb(ctx, 6, shoulderY + 4, pose.front, 18);
    drawWeapon(ctx, f, hand.x, hand.y, pose.front + pose.weaponTilt, color);
    if (f.attack && (f.attack.kind === 'light' || f.attack.kind === 'heavy' || f.attack.kind === 'air')) {
        const a = f.attack;
        if (a.frame >= a.spec.startup && a.frame < a.spec.startup + a.spec.active + 2) {
            ctx.save();
            ctx.globalAlpha = 0.55;
            ctx.strokeStyle = d.side === 'hero' ? '#fff3c4' : '#ffb0a0';
            ctx.lineWidth = a.kind === 'heavy' ? 7 : 4;
            ctx.beginPath();
            const r = a.spec.range * 0.85;
            if (a.kind === 'heavy')
                ctx.arc(6, shoulderY + 4, r, -Math.PI * 0.55, Math.PI * 0.15);
            else if (a.kind === 'air')
                ctx.arc(6, shoulderY + 4, r, -Math.PI * 0.1, Math.PI * 0.45);
            else
                ctx.arc(6, shoulderY + 4, r, -Math.PI * 0.12, Math.PI * 0.12);
            ctx.stroke();
            ctx.restore();
        }
    }
    ctx.restore();
    ctx.restore();
}
function shade(hex, amt) {
    const n = parseInt(hex.slice(1), 16);
    let r = (n >> 16) & 255;
    let g = (n >> 8) & 255;
    let b = n & 255;
    const t = amt < 0 ? 0 : 255;
    const p = Math.abs(amt);
    r = Math.round((t - r) * p + r);
    g = Math.round((t - g) * p + g);
    b = Math.round((t - b) * p + b);
    return `rgb(${r},${g},${b})`;
}
function drawBackground(ctx, assets) {
    const img = assets.stage;
    if (img && img.complete && img.naturalWidth) {
        const scale = Math.max(W / img.naturalWidth, H / img.naturalHeight);
        const iw = img.naturalWidth * scale;
        const ih = img.naturalHeight * scale;
        ctx.drawImage(img, (W - iw) / 2, (H - ih) / 2, iw, ih);
    }
    else {
        ctx.fillStyle = '#1a1424';
        ctx.fillRect(0, 0, W, H);
    }
    ctx.fillStyle = assets.tint;
    ctx.fillRect(0, 0, W, H);
    const g = ctx.createLinearGradient(0, GROUND - 60, 0, H);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, 'rgba(0,0,0,0.55)');
    ctx.fillStyle = g;
    ctx.fillRect(0, GROUND - 60, W, H - GROUND + 60);
    const top = ctx.createLinearGradient(0, 0, 0, 120);
    top.addColorStop(0, 'rgba(0,0,0,0.55)');
    top.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = top;
    ctx.fillRect(0, 0, W, 120);
}
function drawHealthBar(ctx, m, idx, assets) {
    const f = m.fighters[idx];
    const left = idx === 0;
    const barW = 330;
    const barH = 22;
    const y = 30;
    const x = left ? 98 : W - 98 - barW;
    const pct = f.hp / f.maxHp;
    const portrait = assets.portraits[idx];
    const px = left ? 52 : W - 52;
    ctx.save();
    ctx.beginPath();
    ctx.arc(px, 46, 34, 0, TAU);
    ctx.fillStyle = '#120d1a';
    ctx.fill();
    ctx.clip();
    if (portrait && portrait.complete && portrait.naturalWidth) {
        const size = 76;
        ctx.drawImage(portrait, px - size / 2, 46 - size / 2 + 6, size, size);
    }
    ctx.restore();
    ctx.strokeStyle = '#e8b84a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(px, 46, 34, 0, TAU);
    ctx.stroke();
    ctx.fillStyle = 'rgba(10,6,16,0.85)';
    ctx.fillRect(x - 3, y - 3, barW + 6, barH + 6);
    ctx.fillStyle = '#3a0c12';
    ctx.fillRect(x, y, barW, barH);
    const fillW = barW * pct;
    const grad = ctx.createLinearGradient(0, y, 0, y + barH);
    const low = pct < 0.3;
    grad.addColorStop(0, low ? '#ff6a4a' : '#f5d66a');
    grad.addColorStop(1, low ? '#b8231a' : '#c98a1a');
    ctx.fillStyle = grad;
    if (left)
        ctx.fillRect(x + barW - fillW, y, fillW, barH);
    else
        ctx.fillRect(x, y, fillW, barH);
    ctx.strokeStyle = '#e8b84a';
    ctx.lineWidth = 2;
    ctx.strokeRect(x - 3, y - 3, barW + 6, barH + 6);
    const ey = y + barH + 8;
    const ew = 200;
    const ex = left ? x + barW - ew : x;
    ctx.fillStyle = 'rgba(10,6,16,0.85)';
    ctx.fillRect(ex, ey, ew, 8);
    const epct = f.energy / 100;
    ctx.fillStyle = f.energy >= SPECIAL_COST ? f.def.special.color : '#6a7aa8';
    if (f.energy >= SPECIAL_COST) {
        ctx.shadowColor = f.def.special.color;
        ctx.shadowBlur = 10;
    }
    if (left)
        ctx.fillRect(ex + ew - ew * epct, ey, ew * epct, 8);
    else
        ctx.fillRect(ex, ey, ew * epct, 8);
    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.fillRect(left ? ex + ew / 2 : ex + ew / 2, ey, 2, 8);
    ctx.font = `600 15px ${assets.displayFont}`;
    ctx.fillStyle = '#f4ecd8';
    ctx.textAlign = left ? 'left' : 'right';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(f.name.toUpperCase(), left ? x : x + barW, y - 8);
    ctx.font = `600 10px ${assets.bodyFont}`;
    ctx.fillStyle = 'rgba(244,236,216,0.7)';
    ctx.textAlign = left ? 'right' : 'left';
    ctx.fillText(assets.labels[idx], left ? x + barW : x, y - 8);
    for (let i = 0; i < 2; i++) {
        const cx = left ? x + barW - 8 - i * 18 : x + 8 + i * 18;
        ctx.beginPath();
        ctx.arc(cx, ey + 22, 6, 0, TAU);
        ctx.fillStyle = m.wins[idx] > i ? '#e8b84a' : 'rgba(10,6,16,0.8)';
        ctx.fill();
        ctx.strokeStyle = '#e8b84a';
        ctx.lineWidth = 1.5;
        ctx.stroke();
    }
}
function drawHUD(ctx, m, assets) {
    drawHealthBar(ctx, m, 0, assets);
    drawHealthBar(ctx, m, 1, assets);
    ctx.fillStyle = 'rgba(10,6,16,0.85)';
    ctx.beginPath();
    ctx.moveTo(W / 2 - 34, 22);
    ctx.lineTo(W / 2 + 34, 22);
    ctx.lineTo(W / 2 + 28, 70);
    ctx.lineTo(W / 2 - 28, 70);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#e8b84a';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.font = `700 30px ${assets.displayFont}`;
    ctx.fillStyle = m.timer < 600 ? '#ff6a4a' : '#f4ecd8';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(Math.max(0, Math.ceil(m.timer / 60))), W / 2, 47);
    if (m.comboText && m.comboText.count >= 2) {
        const left = m.comboText.player === 0;
        ctx.save();
        ctx.globalAlpha = Math.min(1, m.comboText.timer / 20);
        ctx.font = `700 34px ${assets.displayFont}`;
        ctx.textAlign = left ? 'left' : 'right';
        ctx.fillStyle = '#f5d66a';
        ctx.strokeStyle = '#2a0a0a';
        ctx.lineWidth = 5;
        const tx = left ? 40 : W - 40;
        ctx.strokeText(`${m.comboText.count} HITS`, tx, 150);
        ctx.fillText(`${m.comboText.count} HITS`, tx, 150);
        ctx.restore();
    }
    if (m.message) {
        let scale = 1;
        if (m.phase === 'intro') {
            const t = m.phaseTimer > 40 ? (110 - m.phaseTimer) / 70 : (40 - m.phaseTimer) / 40;
            scale = 0.8 + Math.min(1, t * 3) * 0.25;
        }
        ctx.save();
        ctx.translate(W / 2, H / 2 - 30);
        ctx.scale(scale, scale);
        ctx.font = `800 76px ${assets.displayFont}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineWidth = 10;
        ctx.strokeStyle = '#1a0608';
        ctx.strokeText(m.message.toUpperCase(), 0, 0);
        const g = ctx.createLinearGradient(0, -36, 0, 36);
        g.addColorStop(0, '#fff3c4');
        g.addColorStop(0.5, '#f5c542');
        g.addColorStop(1, '#b8701a');
        ctx.fillStyle = g;
        ctx.fillText(m.message.toUpperCase(), 0, 0);
        if (m.subMessage) {
            ctx.font = `600 22px ${assets.bodyFont}`;
            ctx.lineWidth = 5;
            ctx.strokeText(m.subMessage, 0, 62);
            ctx.fillStyle = '#f4ecd8';
            ctx.fillText(m.subMessage, 0, 62);
        }
        ctx.restore();
    }
}
export function renderMatch(ctx, m, assets) {
    ctx.save();
    if (m.shake > 0)
        ctx.translate((Math.random() - 0.5) * m.shake * 2, (Math.random() - 0.5) * m.shake * 2);
    drawBackground(ctx, assets);
    const order = [...m.fighters].sort((a, b) => (a.state === 'attack' ? 1 : 0) - (b.state === 'attack' ? 1 : 0));
    for (const f of order)
        drawFighter(ctx, f, m.frame);
    for (const p of m.projectiles) {
        ctx.save();
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 24;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, p.radius * 1.4, p.radius * 0.8, 0, 0, TAU);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, p.radius * 0.6, p.radius * 0.35, 0, 0, TAU);
        ctx.fill();
        ctx.restore();
    }
    for (const p of m.particles) {
        const a = p.life / p.max;
        ctx.globalAlpha = a;
        if (p.kind === 'ring') {
            ctx.strokeStyle = p.color;
            ctx.lineWidth = 4 * a;
            ctx.beginPath();
            ctx.ellipse(p.x, p.y, (1 - a) * 160 + 10, ((1 - a) * 160 + 10) * 0.22, 0, 0, TAU);
            ctx.stroke();
        }
        else {
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size * (p.kind === 'dust' ? 1 + (1 - a) : a + 0.3), 0, TAU);
            ctx.fill();
        }
    }
    ctx.globalAlpha = 1;
    ctx.restore();
    drawHUD(ctx, m, assets);
}
