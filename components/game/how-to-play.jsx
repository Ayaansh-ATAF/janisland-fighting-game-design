import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'

const ROWS = [
  { action: 'Move', p1: 'A / D', p2: '\u2190 / \u2192' },
  { action: 'Jump', p1: 'W or Space', p2: '\u2191' },
  { action: 'Block (hold)', p1: 'S', p2: '\u2193' },
  { action: 'Light attack', p1: 'J', p2: ', or Numpad 1' },
  { action: 'Heavy attack', p1: 'K', p2: '. or Numpad 2' },
  { action: 'Special (50 energy)', p1: 'L', p2: '/ or Numpad 3' },
  { action: 'Pause', p1: 'Esc', p2: 'Esc' },
]

const TIPS = [
  'Chain light attacks into a heavy attack for big combos. Each extra hit in a combo deals a little less damage.',
  'Heavy attacks launch your foe into the air. Follow up with a jumping attack.',
  'Holding block while facing your enemy reduces damage to a small chip.',
  'Landing and taking hits fills your energy bar. At half, unleash your special move.',
  'Specials differ: Justin, Simmy and Jimmy throw projectiles; Richard, Amy and the Oasis Soldier dash; Grukk smashes the ground.',
  'Win 2 rounds to win the match. If time runs out, the fighter with more health wins.',
]

export function HowToPlay({ onBack }) {
  return (
    <section className="mx-auto flex w-full max-w-3xl flex-col gap-6" aria-labelledby="howto-title">
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={onBack}>
          <ArrowLeft className="size-4" /> Back
        </Button>
        <h2 id="howto-title" className="font-display text-3xl font-bold text-primary">
          How to Fight
        </h2>
      </div>
      <div className="overflow-hidden rounded-lg border border-border">
        <table className="w-full text-sm">
          <thead className="bg-secondary text-left">
            <tr>
              <th scope="col" className="p-3 font-semibold">Action</th>
              <th scope="col" className="p-3 font-semibold text-primary">Player 1</th>
              <th scope="col" className="p-3 font-semibold text-accent">Player 2</th>
            </tr>
          </thead>
          <tbody>
            {ROWS.map((r) => (
              <tr key={r.action} className="border-t border-border bg-card">
                <td className="p-3">{r.action}</td>
                <td className="p-3 font-mono">{r.p1}</td>
                <td className="p-3 font-mono">{r.p2}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-sm text-muted-foreground">
        Touch controls appear automatically on touch-screen phones and tablets, including iPad. Win a Story or CPU fight
        for 45 Battle Coins or earn 20 for a loss; local multiplayer does not award coins. Spend coins in the Weapon
        Armory to unlock a weapon and a small attack bonus.
      </p>
      <ul className="flex flex-col gap-3">
        {TIPS.map((t) => (
          <li key={t} className="rounded-md border border-border bg-card p-4 text-sm leading-relaxed">
            {t}
          </li>
        ))}
      </ul>
    </section>
  )
}
