export const W = 960;
export const H = 540;
export const GROUND = 482;
const GRAVITY = 0.85;
const ROUND_FRAMES = 99 * 60;
export const ROUNDS_TO_WIN = 2;
export const SPECIAL_COST = 50;
const ATTACKS = {
    light: { startup: 4, active: 4, recovery: 9, damage: 5, range: 74, kb: 3, kbY: 0, stun: 15, energy: 7 },
    heavy: { startup: 11, active: 5, recovery: 18, damage: 11, range: 92, kb: 9, kbY: -6, stun: 24, energy: 12 },
    air: { startup: 5, active: 8, recovery: 8, damage: 7, range: 72, kb: 5, kbY: -2, stun: 17, energy: 8 },
};
const SPECIALS = {
    projectile: { startup: 10, active: 1, recovery: 20, damage: 12, range: 0, kb: 7, kbY: -3, stun: 22, energy: 0 },
    dash: { startup: 6, active: 16, recovery: 16, damage: 14, range: 66, kb: 12, kbY: -5, stun: 26, energy: 0 },
    slam: { startup: 8, active: 40, recovery: 14, damage: 15, range: 150, kb: 10, kbY: -9, stun: 26, energy: 0 },
};
function createFighter(def, slot, mods = {}) {
    const maxHp = Math.round(def.stats.hp * (mods.hpMult ?? 1));
    return {
        def,
        name: mods.displayName ?? def.name,
        x: slot === 0 ? 260 : W - 260,
        y: GROUND,
        vx: 0,
        vy: 0,
        facing: slot === 0 ? 1 : -1,
        hp: maxHp,
        maxHp,
        energy: 0,
        state: 'idle',
        attack: null,
        hitstun: 0,
        onGround: true,
        combo: 0,
        comboTimer: 0,
        flash: 0,
        anim: 0,
        dmgMult: mods.dmgMult ?? 1,
        defMult: mods.defMult ?? 1,
        koTimer: 0,
    };
}
export function createMatch(p1, p2, mods1, mods2) {
    return {
        fighters: [createFighter(p1, 0, mods1), createFighter(p2, 1, mods2)],
        projectiles: [],
        particles: [],
        round: 1,
        wins: [0, 0],
        timer: ROUND_FRAMES,
        phase: 'intro',
        phaseTimer: 110,
        shake: 0,
        message: 'Round 1',
        subMessage: '',
        roundWinner: null,
        winner: null,
        frame: 0,
        hitstop: 0,
        comboText: null,
    };
}
function resetRound(m) {
    m.fighters.forEach((f, i) => {
        f.x = i === 0 ? 260 : W - 260;
        f.y = GROUND;
        f.vx = 0;
        f.vy = 0;
        f.facing = i === 0 ? 1 : -1;
        f.hp = f.maxHp;
        f.state = 'idle';
        f.attack = null;
        f.hitstun = 0;
        f.onGround = true;
        f.combo = 0;
        f.flash = 0;
        f.koTimer = 0;
        f.energy = Math.min(100, f.energy);
    });
    m.projectiles = [];
    m.timer = ROUND_FRAMES;
    m.phase = 'intro';
    m.phaseTimer = 110;
    m.message = m.wins[0] === 1 && m.wins[1] === 1 ? 'Final Round' : `Round ${m.round}`;
    m.subMessage = '';
    m.roundWinner = null;
}
function spawnParticles(m, x, y, color, count, kind = 'spark', speed = 6) {
    for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const s = Math.random() * speed + 1;
        const life = 14 + Math.random() * 14;
        m.particles.push({
            x,
            y,
            vx: Math.cos(a) * s,
            vy: Math.sin(a) * s - (kind === 'dust' ? 1.5 : 0),
            life,
            max: life,
            color,
            size: kind === 'dust' ? 4 + Math.random() * 5 : 2 + Math.random() * 3,
            kind,
        });
    }
}
function startAttack(f, kind) {
    const spec = kind === 'special' ? SPECIALS[f.def.special.kind] : ATTACKS[kind];
    f.attack = { kind, spec, frame: 0, hit: false };
    f.state = 'attack';
    if (kind === 'special') {
        f.energy -= SPECIAL_COST;
    }
    if (kind !== 'air' && f.onGround)
        f.vx = 0;
}
function applyHit(m, attackerIdx, damage, kb, kbY, stun, energy, fromX, heavy) {
    const attacker = m.fighters[attackerIdx];
    const target = m.fighters[attackerIdx === 0 ? 1 : 0];
    if (target.state === 'ko')
        return;
    const dir = target.x >= fromX ? 1 : -1;
    const facingAttacker = target.facing === (fromX > target.x ? 1 : -1);
    const blocking = target.state === 'block' && facingAttacker;
    const raw = (damage * attacker.def.stats.power * attacker.dmgMult) / (target.def.stats.defense * target.defMult);
    const hitY = target.y - 70;
    if (blocking) {
        target.hp -= raw * 0.12;
        target.vx = dir * kb * 0.7;
        target.energy = Math.min(100, target.energy + 6);
        attacker.energy = Math.min(100, attacker.energy + energy * 0.4);
        spawnParticles(m, target.x - dir * 18, hitY, '#9fd8ff', 8, 'spark', 4);
        m.shake = Math.max(m.shake, 2);
        m.hitstop = 3;
    }
    else {
        if (target.state !== 'hit')
            attacker.combo = 0;
        attacker.combo += 1;
        attacker.comboTimer = 60;
        const scale = Math.max(0.45, 1 - (attacker.combo - 1) * 0.1);
        target.hp -= raw * scale;
        target.state = 'hit';
        target.attack = null;
        target.hitstun = stun;
        target.vx = dir * kb;
        if (kbY < 0 || !target.onGround) {
            target.vy = Math.min(target.vy, kbY || -3);
            target.onGround = false;
        }
        target.flash = 8;
        attacker.energy = Math.min(100, attacker.energy + energy);
        target.energy = Math.min(100, target.energy + 5);
        spawnParticles(m, target.x - dir * 14, hitY, heavy ? '#ffcf5a' : '#ffffff', heavy ? 18 : 10, 'spark', heavy ? 9 : 6);
        spawnParticles(m, target.x - dir * 14, hitY, '#ff5a3a', heavy ? 8 : 3, 'spark', 5);
        m.shake = Math.max(m.shake, heavy ? 9 : 4);
        m.hitstop = heavy ? 7 : 4;
        if (attacker.combo >= 2)
            m.comboText = { player: attackerIdx, count: attacker.combo, timer: 70 };
    }
    if (target.hp <= 0) {
        target.hp = 0;
        target.state = 'ko';
        target.attack = null;
        target.vy = -11;
        target.vx = dir * 7;
        target.onGround = false;
        m.shake = 16;
        m.hitstop = 14;
        spawnParticles(m, target.x, hitY, '#ffcf5a', 30, 'spark', 11);
    }
}
function hurtboxOverlap(f, x1, x2, y1, y2) {
    const s = f.def.build.scale;
    const hx1 = f.x - 24 * s;
    const hx2 = f.x + 24 * s;
    const hy1 = f.y - 118 * s;
    const hy2 = f.y;
    return Math.min(x1, x2) < hx2 && Math.max(x1, x2) > hx1 && y1 < hy2 && y2 > hy1;
}
function updateAttack(m, idx) {
    const f = m.fighters[idx];
    const o = m.fighters[idx === 0 ? 1 : 0];
    const a = f.attack;
    if (!a)
        return;
    a.frame++;
    const { startup, active, recovery } = a.spec;
    const kind = f.def.special.kind;
    if (a.kind === 'special') {
        if (kind === 'projectile' && a.frame === startup) {
            m.projectiles.push({
                x: f.x + f.facing * 50,
                y: f.y - 72,
                vx: f.facing * 10,
                owner: idx,
                damage: a.spec.damage,
                color: f.def.special.color,
                life: 120,
                radius: 16,
            });
            spawnParticles(m, f.x + f.facing * 50, f.y - 72, f.def.special.color, 10, 'spark', 4);
        }
        if (kind === 'dash' && a.frame >= startup && a.frame < startup + active) {
            f.vx = f.facing * 13 * f.def.stats.speed;
            if (m.frame % 2 === 0)
                spawnParticles(m, f.x - f.facing * 20, f.y - 50, f.def.special.color, 2, 'spark', 2);
        }
        if (kind === 'slam') {
            if (a.frame === startup) {
                f.vy = -15;
                f.onGround = false;
                f.vx = f.facing * 5;
            }
            if (a.frame > startup + 4 && f.onGround && !a.landed) {
                a.landed = true;
                a.frame = startup + active;
                m.shake = 12;
                spawnParticles(m, f.x, GROUND - 4, '#b08a5a', 22, 'dust', 7);
                spawnParticles(m, f.x, GROUND - 4, f.def.special.color, 12, 'spark', 8);
                m.particles.push({ x: f.x, y: GROUND - 4, vx: 0, vy: 0, life: 22, max: 22, color: f.def.special.color, size: 1, kind: 'ring' });
                if (Math.abs(o.x - f.x) < a.spec.range && o.y > GROUND - 40) {
                    applyHit(m, idx, a.spec.damage, a.spec.kb, a.spec.kbY, a.spec.stun, 0, f.x, true);
                }
            }
            if (a.frame === startup + active - 1 && !a.landed)
                a.frame = startup + 5;
        }
    }
    const isActive = a.frame >= startup && a.frame < startup + active;
    const meleeSpecial = a.kind === 'special' && kind === 'dash';
    if (isActive && !a.hit && (a.kind !== 'special' || meleeSpecial)) {
        const reach = a.spec.range * f.def.build.scale;
        const x1 = f.x + f.facing * 8;
        const x2 = f.x + f.facing * reach;
        const y1 = f.y - (a.kind === 'air' ? 100 : 115);
        const y2 = f.y - (a.kind === 'air' ? -10 : 25);
        if (hurtboxOverlap(o, x1, x2, y1, y2)) {
            a.hit = true;
            applyHit(m, idx, a.spec.damage, a.spec.kb, a.spec.kbY, a.spec.stun, a.spec.energy, f.x, a.kind === 'heavy' || a.kind === 'special');
        }
    }
    if (a.kind === 'air' && f.onGround && a.frame > 2) {
        f.attack = null;
        f.state = 'idle';
        return;
    }
    if (a.frame >= startup + active + recovery) {
        f.attack = null;
        f.state = f.onGround ? 'idle' : 'jump';
    }
}
function updateFighter(m, idx, input, canAct) {
    const f = m.fighters[idx];
    const o = m.fighters[idx === 0 ? 1 : 0];
    f.anim++;
    if (f.flash > 0)
        f.flash--;
    if (f.comboTimer > 0) {
        f.comboTimer--;
        if (f.comboTimer === 0)
            f.combo = 0;
    }
    if (m.phase === 'fight')
        f.energy = Math.min(100, f.energy + 0.04);
    if (f.state === 'ko') {
        f.koTimer++;
    }
    else if (f.state === 'victory') {
        f.vx *= 0.8;
    }
    else if (f.state === 'hit') {
        f.hitstun--;
        f.vx *= 0.88;
        if (f.hitstun <= 0 && f.onGround)
            f.state = 'idle';
    }
    else if (f.state === 'attack') {
        updateAttack(m, idx);
        if (f.onGround && f.attack?.kind !== 'special')
            f.vx *= 0.7;
    }
    else if (canAct) {
        if (f.onGround)
            f.facing = o.x >= f.x ? 1 : -1;
        const speed = 3.6 * f.def.stats.speed;
        const blocking = input.down && f.onGround;
        if (input.special && f.energy >= SPECIAL_COST) {
            startAttack(f, 'special');
        }
        else if (input.light) {
            startAttack(f, f.onGround ? 'light' : 'air');
        }
        else if (input.heavy) {
            startAttack(f, f.onGround ? 'heavy' : 'air');
        }
        else if (blocking) {
            f.state = 'block';
            f.vx = 0;
        }
        else {
            if (input.up && f.onGround) {
                f.vy = -16.5 * f.def.stats.jump;
                f.onGround = false;
                spawnParticles(m, f.x, GROUND - 2, '#b8a07a', 6, 'dust', 3);
            }
            const dir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
            if (f.onGround) {
                f.vx = dir * speed;
                f.state = dir !== 0 ? 'walk' : 'idle';
            }
            else {
                f.vx += dir * 0.5;
                f.vx = Math.max(-speed, Math.min(speed, f.vx));
                f.state = 'jump';
            }
        }
    }
    else {
        f.vx *= 0.8;
        if (f.onGround && f.state !== 'ko')
            f.state = 'idle';
    }
    if (!f.onGround)
        f.vy += GRAVITY;
    f.x += f.vx;
    f.y += f.vy;
    if (f.y >= GROUND) {
        if (!f.onGround && f.vy > 6)
            spawnParticles(m, f.x, GROUND - 2, '#b8a07a', 5, 'dust', 3);
        f.y = GROUND;
        f.vy = 0;
        f.onGround = true;
        if (f.state === 'jump')
            f.state = 'idle';
        if (f.state === 'ko')
            f.vx *= 0.8;
    }
    else {
        f.onGround = false;
    }
    f.x = Math.max(40, Math.min(W - 40, f.x));
}
function separate(m) {
    const [a, b] = m.fighters;
    const minDist = 42 * ((a.def.build.scale + b.def.build.scale) / 2);
    const dx = b.x - a.x;
    const verticalOverlap = Math.abs(a.y - b.y) < 90;
    if (Math.abs(dx) < minDist && verticalOverlap && a.state !== 'ko' && b.state !== 'ko') {
        const push = (minDist - Math.abs(dx)) / 2;
        const dir = dx >= 0 ? 1 : -1;
        a.x -= dir * push;
        b.x += dir * push;
        a.x = Math.max(40, Math.min(W - 40, a.x));
        b.x = Math.max(40, Math.min(W - 40, b.x));
    }
}
function updateProjectiles(m) {
    for (const p of m.projectiles) {
        p.x += p.vx;
        p.life--;
        if (m.frame % 2 === 0) {
            m.particles.push({ x: p.x, y: p.y + (Math.random() - 0.5) * 14, vx: -p.vx * 0.1, vy: (Math.random() - 0.5) * 1.5, life: 14, max: 14, color: p.color, size: 3 + Math.random() * 3, kind: 'spark' });
        }
        const target = m.fighters[p.owner === 0 ? 1 : 0];
        if (p.life > 0 && target.state !== 'ko' && hurtboxOverlap(target, p.x - p.radius, p.x + p.radius, p.y - p.radius, p.y + p.radius)) {
            applyHit(m, p.owner, p.damage, 7, -3, 22, 6, p.x - Math.sign(p.vx) * 30, true);
            p.life = 0;
        }
    }
    for (let i = 0; i < m.projectiles.length; i++) {
        for (let j = i + 1; j < m.projectiles.length; j++) {
            const a = m.projectiles[i];
            const b = m.projectiles[j];
            if (a.owner !== b.owner && a.life > 0 && b.life > 0 && Math.abs(a.x - b.x) < 28 && Math.abs(a.y - b.y) < 30) {
                a.life = 0;
                b.life = 0;
                spawnParticles(m, (a.x + b.x) / 2, a.y, '#ffffff', 16, 'spark', 7);
            }
        }
    }
    m.projectiles = m.projectiles.filter((p) => p.life > 0 && p.x > -40 && p.x < W + 40);
}
function updateParticles(m) {
    for (const p of m.particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.kind === 'dust') {
            p.vx *= 0.9;
            p.vy *= 0.9;
        }
        else if (p.kind === 'spark') {
            p.vy += 0.25;
            p.vx *= 0.95;
        }
        p.life--;
    }
    m.particles = m.particles.filter((p) => p.life > 0);
}
export function stepMatch(m, inputs) {
    m.frame++;
    if (m.shake > 0)
        m.shake *= 0.85;
    if (m.shake < 0.3)
        m.shake = 0;
    if (m.comboText) {
        m.comboText.timer--;
        if (m.comboText.timer <= 0)
            m.comboText = null;
    }
    if (m.hitstop > 0) {
        m.hitstop--;
        updateParticles(m);
        return;
    }
    const canAct = m.phase === 'fight';
    updateFighter(m, 0, inputs[0], canAct);
    updateFighter(m, 1, inputs[1], canAct);
    separate(m);
    updateProjectiles(m);
    updateParticles(m);
    if (m.phase === 'intro') {
        m.phaseTimer--;
        if (m.phaseTimer === 40)
            m.message = 'Fight!';
        if (m.phaseTimer <= 0) {
            m.phase = 'fight';
            m.message = '';
        }
    }
    else if (m.phase === 'fight') {
        m.timer--;
        const [a, b] = m.fighters;
        const koA = a.state === 'ko';
        const koB = b.state === 'ko';
        if (koA || koB || m.timer <= 0) {
            let winner;
            if (koA && !koB)
                winner = 1;
            else if (koB && !koA)
                winner = 0;
            else
                winner = a.hp / a.maxHp >= b.hp / b.maxHp ? 0 : 1;
            m.wins[winner]++;
            m.roundWinner = winner;
            m.phase = 'roundEnd';
            m.phaseTimer = 150;
            m.message = koA || koB ? 'K.O.' : 'Time!';
            m.subMessage = `${m.fighters[winner].name} wins the round`;
            m.projectiles = [];
        }
    }
    else if (m.phase === 'roundEnd') {
        m.phaseTimer--;
        if (m.phaseTimer === 70 && m.roundWinner !== null) {
            const w = m.fighters[m.roundWinner];
            if (w.state !== 'ko') {
                w.state = 'victory';
                w.attack = null;
            }
        }
        if (m.phaseTimer <= 0) {
            if (m.wins[0] >= ROUNDS_TO_WIN || m.wins[1] >= ROUNDS_TO_WIN) {
                m.winner = m.wins[0] >= ROUNDS_TO_WIN ? 0 : 1;
                m.phase = 'matchEnd';
                m.message = `${m.fighters[m.winner].name} Wins`;
                m.subMessage = 'Victory';
            }
            else {
                m.round++;
                resetRound(m);
            }
        }
    }
}
export function createAIMemory() {
    return { intent: 'none', timer: 0, decide: 0 };
}
export function aiInput(m, idx, level, mem) {
    const self = m.fighters[idx];
    const opp = m.fighters[idx === 0 ? 1 : 0];
    const input = { left: false, right: false, down: false, up: false, light: false, heavy: false, special: false };
    if (m.phase !== 'fight' || self.state === 'hit' || self.state === 'ko' || self.state === 'attack')
        return input;
    const dx = opp.x - self.x;
    const dist = Math.abs(dx);
    const toward = dx > 0 ? 'right' : 'left';
    const away = dx > 0 ? 'left' : 'right';
    const incoming = m.projectiles.some((p) => p.owner !== idx && Math.sign(self.x - p.x) === Math.sign(p.vx) && Math.abs(self.x - p.x) < 220);
    const oppThreat = opp.state === 'attack' && dist < 130;
    if ((incoming || oppThreat) && mem.intent !== 'block' && Math.random() < 0.03 + level * 0.35) {
        if (incoming && Math.random() < level * 0.4 && self.onGround) {
            input.up = true;
            input[toward] = true;
            return input;
        }
        mem.intent = 'block';
        mem.timer = 14 + Math.floor(Math.random() * 10);
    }
    if (mem.timer > 0) {
        mem.timer--;
        if (mem.intent === 'block')
            input.down = true;
        else if (mem.intent === 'approach')
            input[toward] = true;
        else if (mem.intent === 'retreat')
            input[away] = true;
        else if (mem.intent === 'jumpIn') {
            input[toward] = true;
            if (!self.onGround && dist < 90 && Math.random() < 0.3)
                input.light = true;
        }
        if (mem.intent !== 'block' && dist < 80 && Math.random() < 0.06 + level * 0.12) {
            input.light = true;
            mem.timer = 0;
        }
        return input;
    }
    mem.decide--;
    if (mem.decide > 0)
        return input;
    mem.decide = Math.max(2, Math.round(18 - level * 14 + Math.random() * 8));
    if (self.energy >= SPECIAL_COST && Math.random() < 0.12 + level * 0.3) {
        const kind = self.def.special.kind;
        if (kind === 'projectile' && dist > 140) {
            input.special = true;
            return input;
        }
        if ((kind === 'dash' || kind === 'slam') && dist < 260 && dist > 50) {
            input.special = true;
            return input;
        }
    }
    if (dist > 95) {
        const r = Math.random();
        if (r < 0.12 + level * 0.1) {
            mem.intent = 'jumpIn';
            mem.timer = 30;
            input.up = true;
            input[toward] = true;
        }
        else if (r < 0.85) {
            mem.intent = 'approach';
            mem.timer = 12 + Math.floor(Math.random() * 20);
            input[toward] = true;
        }
        else {
            mem.intent = 'retreat';
            mem.timer = 10;
        }
    }
    else {
        const r = Math.random();
        if (r < 0.4 + level * 0.15)
            input.light = true;
        else if (r < 0.65 + level * 0.1)
            input.heavy = true;
        else if (r < 0.8) {
            mem.intent = 'block';
            mem.timer = 16;
            input.down = true;
        }
        else {
            mem.intent = 'retreat';
            mem.timer = 14;
            input[away] = true;
        }
    }
    return input;
}
