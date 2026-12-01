'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Coins, LogIn, LogOut, Swords } from 'lucide-react'
import { Button, buttonVariants } from '@/components/ui/button'
import { authClient } from '@/lib/auth-client'

export function AccountBar({ user, record, coins, onHome, inFight }) {
  const router = useRouter()

  const signOut = async () => {
    await authClient.signOut()
    router.refresh()
  }

  return (
    <header className="flex items-center justify-between gap-4 border-b border-border bg-background/80 px-4 py-3 backdrop-blur md:px-8">
      <button type="button" onClick={onHome} className="flex items-center gap-2 font-display text-lg font-bold tracking-widest text-primary" disabled={inFight}>
        <Swords className="size-5" aria-hidden /> Janisland
      </button>
      <div className="flex items-center gap-2 sm:gap-3">
        <div className="flex min-h-9 items-center gap-1.5 rounded-md border border-primary/30 bg-primary/10 px-2.5 text-sm font-semibold text-primary sm:px-3">
          <Coins className="size-4" aria-hidden />
          <span>{coins.toLocaleString()}</span>
        </div>
        {user ? (
          <>
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold leading-tight">{user.name}</p>
              <p className="text-xs text-muted-foreground">
                {record.wins} wins &middot; {record.losses} losses
              </p>
            </div>
            <Button variant="outline" size="sm" onClick={signOut}>
              <LogOut className="size-4" /> Sign out
            </Button>
          </>
        ) : (
          <>
            <Link href="/sign-in" className={buttonVariants({ variant: 'ghost', size: 'sm' })}>
              <LogIn className="size-4" /> Sign in
            </Link>
            <Link href="/sign-up" className={buttonVariants({ size: 'sm' })}>
              Create account
            </Link>
          </>
        )}
      </div>
    </header>
  )
}
