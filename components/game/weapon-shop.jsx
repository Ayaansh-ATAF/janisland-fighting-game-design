'use client'

import { ArrowLeft, Check, Coins, Swords } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ARMORY_WEAPONS } from '@/lib/game/armory'
import { cn } from '@/lib/utils'

export function WeaponShop({ armory, onBuy, onEquip, onBack }) {
  return (
    <section className="mx-auto flex w-full max-w-5xl flex-col gap-7" aria-labelledby="armory-title">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={onBack} className="min-h-11">
            <ArrowLeft className="size-4" /> Back
          </Button>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-primary">The Royal Quartermaster</p>
            <h2 id="armory-title" className="font-display text-3xl font-bold md:text-4xl">Weapon Armory</h2>
          </div>
        </div>
        <div className="flex min-h-11 items-center gap-2 rounded-md border border-primary/40 bg-primary/10 px-4 font-semibold text-primary">
          <Coins className="size-5" aria-hidden />
          <span>{armory.coins.toLocaleString()} Battle Coins</span>
        </div>
      </div>

      <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
        Earn coins in Story and CPU fights, then choose a weapon for Player 1. Each armory weapon changes your fighter&apos;s
        look and gives a small attack bonus. Local multiplayer stays even, and purchases are saved on this device.
      </p>

      <ul className="grid gap-4 sm:grid-cols-2">
        {ARMORY_WEAPONS.map((weapon) => {
          const owned = armory.ownedWeaponIds.includes(weapon.id)
          const equipped = armory.equippedWeaponId === weapon.id
          const canAfford = armory.coins >= weapon.price
          return (
            <li
              key={weapon.id}
              className={cn(
                'flex min-h-56 flex-col justify-between gap-5 rounded-lg border bg-card p-5 shadow-lg shadow-black/20',
                equipped ? 'border-primary/70' : 'border-border',
              )}
            >
              <div className="flex items-start gap-4">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-md border border-primary/30 bg-primary/10 text-primary">
                  <Swords className="size-6" aria-hidden />
                </span>
                <div className="flex flex-col gap-1">
                  <h3 className="font-display text-xl font-bold">{weapon.name}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">{weapon.description}</p>
                  <p className="mt-1 text-sm font-semibold text-primary">+{Math.round(weapon.powerBonus * 100)}% attack power</p>
                </div>
              </div>
              <div className="flex items-center justify-between gap-3 border-t border-border pt-4">
                <span className="flex items-center gap-1.5 text-sm font-semibold">
                  <Coins className="size-4 text-primary" aria-hidden />
                  {weapon.price}
                </span>
                {equipped ? (
                  <Button variant="outline" disabled className="min-h-11">
                    <Check className="size-4" /> Equipped
                  </Button>
                ) : owned ? (
                  <Button onClick={() => onEquip(weapon.id)} className="min-h-11">Equip</Button>
                ) : (
                  <Button onClick={() => onBuy(weapon.id)} disabled={!canAfford} className="min-h-11">
                    {canAfford ? 'Buy weapon' : 'Not enough coins'}
                  </Button>
                )}
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
