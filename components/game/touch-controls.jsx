'use client'

import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, ChevronUp, Shield } from 'lucide-react'
import { cn } from '@/lib/utils'

function Pad({ action, stateRef, label, className, children }) {
  const down = (e) => {
    e.preventDefault()
    e.currentTarget.setPointerCapture(e.pointerId)
    stateRef.current.held[action] = true
    stateRef.current.pressed[action] = true
  }
  const up = () => {
    stateRef.current.held[action] = false
  }
  return (
    <button
      type="button"
      aria-label={label}
      onPointerDown={down}
      onPointerUp={up}
      onPointerCancel={up}
      onPointerLeave={up}
      onContextMenu={(e) => e.preventDefault()}
      className={cn(
        'flex size-14 touch-none select-none items-center justify-center rounded-full border border-border bg-secondary/90 text-sm font-bold text-foreground shadow-lg shadow-black/30 active:scale-95 active:bg-primary active:text-primary-foreground sm:size-16',
        className,
      )}
    >
      {children}
    </button>
  )
}

export function TouchControls({ stateRef }) {
  const [touchCapable, setTouchCapable] = useState(false)

  useEffect(() => {
    const coarsePointer = window.matchMedia('(pointer: coarse)')
    const updateTouchCapability = () => setTouchCapable(navigator.maxTouchPoints > 0 || coarsePointer.matches)
    updateTouchCapability()
    coarsePointer.addEventListener('change', updateTouchCapability)
    return () => coarsePointer.removeEventListener('change', updateTouchCapability)
  }, [])

  if (!touchCapable) return null

  return (
    <div className="flex w-full max-w-5xl items-center justify-between gap-3 rounded-xl border border-primary/20 bg-card/80 px-2 py-3 shadow-lg shadow-black/20 sm:gap-6 sm:px-5">
      <div className="flex items-center gap-1 sm:gap-2">
        <Pad action="left" stateRef={stateRef} label="Move left">
          <ChevronLeft className="size-6" />
        </Pad>
        <div className="flex flex-col gap-2">
          <Pad action="up" stateRef={stateRef} label="Jump" className="size-11 sm:size-14">
            <ChevronUp className="size-5" />
          </Pad>
          <Pad action="down" stateRef={stateRef} label="Block" className="size-11 sm:size-14">
            <Shield className="size-5" />
          </Pad>
        </div>
        <Pad action="right" stateRef={stateRef} label="Move right">
          <ChevronRight className="size-6" />
        </Pad>
      </div>
      <div className="flex items-end gap-1 sm:gap-2">
        <Pad action="light" stateRef={stateRef} label="Light attack">
          L
        </Pad>
        <Pad action="heavy" stateRef={stateRef} label="Heavy attack" className="mb-6">
          H
        </Pad>
        <Pad action="special" stateRef={stateRef} label="Special attack" className="border-primary text-primary">
          SP
        </Pad>
      </div>
    </div>
  )
}
