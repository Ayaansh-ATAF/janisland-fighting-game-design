'use client'

import Image from 'next/image'
import { BookOpen, Bot, Trophy, Users, Gamepad2, Swords } from 'lucide-react'
import { cn } from '@/lib/utils'
import { FIGHTERS } from '@/lib/game/fighters'
import { STORY } from '@/lib/game/story'

export function MainMenu({ onSelect, savedNode, signedIn, coins }) {
  const saved = savedNode && savedNode !== 'prologue' ? STORY[savedNode] : null
  const items = [
    {
      id: 'story',
      label: saved ? 'Continue Story' : 'Story: Path of Kingdoms',
      description: saved ? `Chapter ${saved.chapter}: ${saved.title}` : 'Save Janisland from the goblin and zombie kingdoms. Choose your path.',
      icon: BookOpen,
      featured: true,
    },
    { id: 'versus', label: 'Local Multiplayer', description: 'Two players, one keyboard. Amy Anderson vs Simmy Vale Mare?', icon: Users },
    { id: 'cpu', label: 'Versus CPU', description: 'Pick any fighter, stage and difficulty.', icon: Bot },
    { id: 'leaderboard', label: 'Hall of Champions', description: 'The greatest warriors of Janisland.', icon: Trophy },
    { id: 'shop', label: 'Weapon Armory', description: `${coins.toLocaleString()} Battle Coins · Buy and equip weapons.`, icon: Swords },
    { id: 'howto', label: 'How to Fight', description: 'Controls, combos and specials.', icon: Gamepad2 },
  ]

  return (
    <section className="mx-auto flex w-full max-w-6xl flex-col gap-8 md:gap-10" aria-labelledby="game-title">
      <div className="relative min-h-[22rem] overflow-hidden rounded-xl border border-primary/25 shadow-2xl shadow-black/30 md:min-h-[27rem]">
        <Image src="/stages/castle.png" alt="" fill sizes="100vw" className="object-cover" priority />
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/85 to-background/25" />
        <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-background/10" />
        <div className="relative flex min-h-[22rem] max-w-3xl flex-col items-start justify-center gap-4 p-6 md:min-h-[27rem] md:p-12">
          <p className="rounded-full border border-primary/40 bg-background/50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.3em] text-primary backdrop-blur">A Fighting Saga</p>
          <h1 id="game-title" className="font-display text-6xl font-black tracking-wide text-foreground drop-shadow-lg md:text-8xl">
            Janisland
          </h1>
          <p className="max-w-lg text-pretty leading-relaxed text-foreground/80 md:text-lg">
            The goblin kingdoms burn the east. The zombie kingdoms rot the west. Stand with King Richard, Justin Vale Mare and the
            helper from the Golden Oasis, King Jimmy, and fight to win back the world.
          </p>
          {!signedIn && <p className="text-sm text-muted-foreground">Sign in to save your story progress and join the Hall of Champions.</p>}
        </div>
      </div>

      <nav aria-label="Game modes" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelect(item.id)}
            className={cn(
              'group flex min-h-24 items-start gap-4 rounded-lg border bg-card/90 p-5 text-left shadow-md shadow-black/10 transition hover:-translate-y-0.5 hover:border-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary',
              item.featured ? 'border-primary/60 sm:col-span-2 lg:col-span-3 lg:items-center lg:p-6' : 'border-border',
            )}
          >
            <span
              className={cn(
                'flex size-11 shrink-0 items-center justify-center rounded-md',
                item.featured ? 'bg-primary text-primary-foreground' : 'bg-secondary text-primary group-hover:bg-primary/15',
              )}
            >
              <item.icon className="size-5" aria-hidden />
            </span>
            <span className="flex flex-col gap-1">
              <span className={cn('font-display font-bold group-hover:text-primary', item.featured ? 'text-xl md:text-2xl' : 'text-lg')}>{item.label}</span>
              <span className="text-sm text-muted-foreground">{item.description}</span>
            </span>
          </button>
        ))}
      </nav>

      <div className="flex flex-col gap-4">
        <h2 className="font-display text-xl font-bold">The Warriors of Janisland</h2>
        <ul className="flex gap-3 overflow-x-auto pb-2">
          {FIGHTERS.map((f) => (
            <li key={f.id} className="flex w-32 shrink-0 flex-col gap-2">
              <div className="relative aspect-[3/4] overflow-hidden rounded-md border border-border">
                <Image src={f.portrait} alt={f.name} fill sizes="128px" className="object-cover" />
              </div>
              <div>
                <p className="text-sm font-semibold leading-tight">{f.name}</p>
                <p className={cn('text-xs', f.side === 'villain' ? 'text-accent' : 'text-muted-foreground')}>{f.kingdom}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
