export const STORY_START = 'prologue';
export const STORY = {
    prologue: {
        id: 'prologue',
        chapter: 0,
        title: 'The Fall of Janisland',
        stage: 'castle',
        narration: [
            'For a hundred years Janisland knew peace beneath the banners of King Richard and the noble House of Vale Mare.',
            'Then the sky turned to ash. From the east poured the Goblin Kingdoms, burning every village they touched. From the marshes rose the Zombie Kingdoms, and the dead began to walk.',
            'The world of Janisland is being ruined. You must choose where to strike first.',
        ],
        choices: [
            { label: 'March with King Richard', description: 'Ride east to the Goblin Wastes and break the goblin raiders.', next: 'goblin_raid' },
            { label: 'Ride with Justin Vale Mare', description: 'Descend into the Rotting Marshes and hold back the dead.', next: 'zombie_marsh' },
        ],
    },
    goblin_raid: {
        id: 'goblin_raid',
        chapter: 1,
        title: 'Fires of the Goblin Wastes',
        stage: 'goblin',
        narration: [
            'Smoke chokes the canyon. A goblin war-captain blocks the road, axe dripping with soot.',
            '"Your king\u2019s walls will burn next!" he snarls.',
        ],
        opponent: { fighterId: 'goblin', displayName: 'Goblin War-Captain', hpMult: 0.75, dmgMult: 0.8, ai: 0.3 },
        choices: [
            { label: 'Seek King Jimmy', description: 'Travel to the Golden Oasis and ask its helper king for aid.', next: 'oasis_trial' },
            { label: 'Storm the Goblin Throne', description: 'Strike now, alone, before the goblins regroup. A harder road.', next: 'goblin_throne' },
        ],
    },
    zombie_marsh: {
        id: 'zombie_marsh',
        chapter: 1,
        title: 'The Rotting Marshes',
        stage: 'zombie',
        narration: [
            'Green fog curls over black water. Something shambles out of the reeds, wearing the armor of a fallen Vale Mare knight.',
            'Justin grips his blade. "Put him to rest. He deserves that much."',
        ],
        opponent: { fighterId: 'zombie', displayName: 'Risen Knight', hpMult: 0.75, dmgMult: 0.8, ai: 0.3 },
        choices: [
            { label: 'Seek King Jimmy', description: 'The sunfire of the Golden Oasis burns the undead. Ask for his help.', next: 'oasis_trial' },
            { label: 'Burn the Crypt', description: 'Push deeper into the marsh and face the Zombie Lord now. A harder road.', next: 'zombie_crypt' },
        ],
    },
    oasis_trial: {
        id: 'oasis_trial',
        chapter: 2,
        title: 'Trial of the Golden Oasis',
        stage: 'oasis',
        narration: [
            'Palm shadows sway over golden sand. King Jimmy, the helper from the Golden Oasis, greets you warmly.',
            '"My soldiers will march with you. But first, prove your blade against my finest spear."',
        ],
        opponent: { fighterId: 'soldier', displayName: 'Captain of the Oasis Guard', hpMult: 0.9, dmgMult: 0.9, ai: 0.45 },
        blessing: true,
        choices: [
            { label: 'Lead the army to the Goblin Throne', description: 'With the Golden Blessing, bring down Grukk the Goblin King.', next: 'goblin_throne' },
            { label: 'Lead the army to the Crypt', description: 'With sunfire at your back, face Morgrath the Zombie Lord.', next: 'zombie_crypt' },
        ],
    },
    goblin_throne: {
        id: 'goblin_throne',
        chapter: 3,
        title: 'The Goblin Throne',
        stage: 'goblin',
        narration: [
            'Grukk the Goblin King rises from a throne of stolen crowns.',
            '"The dead and the goblins have made a pact, little hero. When I fall, Morgrath still rules the night!"',
        ],
        opponent: { fighterId: 'goblin', hpMult: 1.1, dmgMult: 1, ai: 0.6 },
        choices: [{ label: 'March on the Castle', description: 'Morgrath has seized King Richard\u2019s courtyard. End this.', next: 'final_battle' }],
    },
    zombie_crypt: {
        id: 'zombie_crypt',
        chapter: 3,
        title: 'The Crypt of Morgrath',
        stage: 'zombie',
        narration: [
            'Bones crunch underfoot. Morgrath\u2019s lieutenant, a goblin shaman swollen with rot, guards the crypt door.',
            '"The Lord of the Dead is already at your king\u2019s gates..."',
        ],
        opponent: { fighterId: 'goblin', displayName: 'Rot-Touched Goblin Shaman', hpMult: 1.1, dmgMult: 1, ai: 0.6 },
        choices: [{ label: 'March on the Castle', description: 'Morgrath has seized King Richard\u2019s courtyard. End this.', next: 'final_battle' }],
    },
    final_battle: {
        id: 'final_battle',
        chapter: 4,
        title: 'The Last Stand of Janisland',
        stage: 'castle',
        narration: [
            'The royal courtyard lies in ruin. King Richard, Justin Vale Mare and King Jimmy\u2019s soldiers hold the gate as Morgrath the Zombie Lord descends.',
            '"Janisland is mine. Kneel, or rot."',
        ],
        opponent: { fighterId: 'zombie', hpMult: 1.35, dmgMult: 1.15, ai: 0.8 },
        choices: [{ label: 'Claim Victory', description: 'Janisland is free once more.', next: 'ending' }],
    },
    ending: {
        id: 'ending',
        chapter: 5,
        title: 'Dawn over Janisland',
        stage: 'oasis',
        narration: [
            'Morgrath crumbles to dust and the goblin hordes scatter into the wastes. The ash clouds break, and gold light spills across Janisland.',
            'King Richard raises his sword, Justin and Simmy Vale Mare stand beside Amy Anderson, and King Jimmy\u2019s soldiers cheer across the sands.',
            'The kingdoms are saved. Your legend begins.',
        ],
        ending: true,
        choices: [{ label: 'Begin a New Legend', description: 'Restart the story and choose a different path.', next: 'prologue' }],
    },
};
export function isValidNode(id) {
    return Object.prototype.hasOwnProperty.call(STORY, id);
}
