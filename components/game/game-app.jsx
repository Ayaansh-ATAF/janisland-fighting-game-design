'use client'

import { useEffect, useMemo, useState } from 'react'
import { FightScreen } from './fight-screen'
import { FighterSelect } from './fighter-select'
import { MainMenu } from './main-menu'
import { StoryScreen } from './story-screen'
import { ResultScreen } from './result-screen'
import { Leaderboard } from './leaderboard'
import { HowToPlay } from './how-to-play'
import { AccountBar } from './account-bar'
import { WeaponShop } from './weapon-shop'
import { getFighter } from '@/lib/game/fighters'
import { STORY, STORY_START } from '@/lib/game/story'
import { recordResult, saveStory } from '@/app/actions/progress'
import {
  DEFAULT_ARMORY_STATE,
  getArmoryWeapon,
  isArmoryState,
  LOSS_COIN_REWARD,
  WIN_COIN_REWARD,
} from '@/lib/game/armory'

export function GameApp({ user, initialProgress }) {
  const [screen, setScreen] = useState({ kind: 'menu' })
  const [armory, setArmory] = useState(DEFAULT_ARMORY_STATE)
  const [armoryReady, setArmoryReady] = useState(false)
  const [hero, setHero] = useState(null)
  const [nodeId, setNodeId] = useState(initialProgress?.storyNode && STORY[initialProgress.storyNode] ? initialProgress.storyNode : STORY_START)
  const [path, setPath] = useState(initialProgress?.path ? initialProgress.path.split(',').filter((p) => STORY[p]) : [STORY_START])
  const [record, setRecord] = useState({ wins: initialProgress?.wins ?? 0, losses: initialProgress?.losses ?? 0 })
  const [saveNote, setSaveNote] = useState(null)

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem('janisland.armory.v1')
      if (saved) {
        const parsed = JSON.parse(saved)
        if (isArmoryState(parsed)) setArmory(parsed)
        else setSaveNote('Armory save data is invalid. A fresh wallet has been started.')
      }
    } catch {
      setSaveNote('Armory data could not be loaded from this device.')
    } finally {
      setArmoryReady(true)
    }
  }, [])

  useEffect(() => {
    if (!armoryReady) return
    try {
      window.localStorage.setItem('janisland.armory.v1', JSON.stringify(armory))
    } catch {
      setSaveNote('Armory changes could not be saved on this device.')
    }
  }, [armory, armoryReady])

  const equipWeapon = (fighter) => {
    const weapon = getArmoryWeapon(armory.equippedWeaponId)
    return weapon
      ? { ...fighter, weapon: weapon.weapon, stats: { ...fighter.stats, power: fighter.stats.power * (1 + weapon.powerBonus) } }
      : fighter
  }

  const node = STORY[nodeId]
  const blessed = path.includes('oasis_trial') && nodeId !== 'oasis_trial'
  const pathTrail = useMemo(() => path.map((p) => STORY[p]?.title ?? p), [path])

  const persistStory = (next, nextPath) => {
    if (!user) return
    saveStory(next, nextPath).catch(() => setSaveNote('Progress could not be saved.'))
  }

  const handleResult = async (config, winner) => {
    setScreen({ kind: 'result', config, winner })
    setSaveNote(null)
    if (config.mode === 'versus') return
    const won = winner === 0
    const reward = won ? WIN_COIN_REWARD : LOSS_COIN_REWARD
    setArmory((current) => ({ ...current, coins: current.coins + reward }))
    setRecord((r) => ({ wins: r.wins + (won ? 1 : 0), losses: r.losses + (won ? 0 : 1) }))
    setSaveNote(`You earned ${reward} Battle Coins.`)
    if (user) {
      try {
        await recordResult(won)
        setSaveNote(`You earned ${reward} Battle Coins. Result saved to your account.`)
      } catch {
        setSaveNote(`You earned ${reward} Battle Coins. Result could not be saved to your account.`)
      }
    } else {
      setSaveNote(`You earned ${reward} Battle Coins. Sign in to save your victories.`)
    }
  }

  const startStoryFight = (h) => {
    const opp = node.opponent
    if (!opp) return
    setScreen({
      kind: 'fight',
      config: {
        p1: equipWeapon(h),
        p2: getFighter(opp.fighterId),
        mods1: { dmgMult: blessed ? 1.15 : 1 },
        mods2: { hpMult: opp.hpMult, dmgMult: opp.dmgMult, displayName: opp.displayName },
        stageId: node.stage,
        mode: 'story',
        aiLevel: opp.ai,
      },
    })
  }

  const chooseNext = (next) => {
    const nextPath = next === STORY_START ? [STORY_START] : [...path, next]
    setNodeId(next)
    setPath(nextPath)
    persistStory(next, nextPath)
    setScreen({ kind: 'story', phase: 'intro' })
  }

  const onMenuSelect = (choice) => {
    if (choice === 'story') {
      setScreen(hero ? { kind: 'story', phase: 'intro' } : { kind: 'select', mode: 'story' })
    } else if (choice === 'cpu' || choice === 'versus') {
      setScreen({ kind: 'select', mode: choice })
    } else {
      setScreen({ kind: choice })
    }
  }

  const toMenu = () => setScreen({ kind: 'menu' })

  let content = null
  switch (screen.kind) {
    case 'menu':
      content = <MainMenu onSelect={onMenuSelect} savedNode={nodeId} signedIn={Boolean(user)} coins={armory.coins} />
      break
    case 'select':
      content = (
        <FighterSelect
          key={screen.mode}
          mode={screen.mode}
          onBack={toMenu}
          onConfirm={(p1, p2, stageId, aiLevel) => {
            if (screen.mode === 'story') {
              setHero(p1)
              setScreen({ kind: 'story', phase: 'intro' })
            } else if (p2) {
              setScreen({
                kind: 'fight',
                config: { p1: screen.mode === 'versus' ? p1 : equipWeapon(p1), p2, stageId, mode: screen.mode, aiLevel },
              })
            }
          }}
        />
      )
      break
    case 'story':
      if (hero)
        content = (
          <StoryScreen
            node={node}
            hero={hero}
            stage={screen.phase}
            blessed={blessed}
            pathTrail={pathTrail}
            onFight={() => startStoryFight(hero)}
            onChoose={chooseNext}
            onBack={toMenu}
            onChangeHero={() => setScreen({ kind: 'select', mode: 'story' })}
          />
        )
      break
    case 'fight':
      content = (
        <FightScreen
          key={JSON.stringify([screen.config.p1.id, screen.config.p2.id, screen.config.stageId, Date.now()])}
          config={screen.config}
          onFinish={(w) => handleResult(screen.config, w)}
          onQuit={() => setScreen(screen.config.mode === 'story' ? { kind: 'story', phase: 'intro' } : { kind: 'menu' })}
        />
      )
      break
    case 'result': {
      const { config, winner } = screen
      const winnerDef = winner === 0 ? config.p1 : config.p2
      const playerWon = config.mode === 'versus' ? true : winner === 0
      const label = config.mode === 'versus' ? `Player ${winner + 1}` : winner === 0 ? 'Player 1' : config.mode === 'story' ? 'The enemy' : 'CPU'
      const storyWin = config.mode === 'story' && winner === 0
      content = (
        <ResultScreen
          winner={winnerDef}
          winnerLabel={label}
          playerWon={playerWon}
          saved={saveNote}
          continueLabel={storyWin ? 'Choose Your Path' : undefined}
          onContinue={storyWin ? () => setScreen({ kind: 'story', phase: 'choose' }) : undefined}
          onRematch={() => setScreen({ kind: 'fight', config })}
          onMenu={toMenu}
        />
      )
      break
    }
    case 'leaderboard':
      content = <Leaderboard onBack={toMenu} />
      break
    case 'howto':
      content = <HowToPlay onBack={toMenu} />
      break
    case 'shop':
      content = (
        <WeaponShop
          armory={armory}
          onBack={toMenu}
          onBuy={(weaponId) => {
            const weapon = getArmoryWeapon(weaponId)
            if (!weapon) return
            setArmory((current) => {
              if (current.ownedWeaponIds.includes(weaponId) || current.coins < weapon.price) return current
              return {
                coins: current.coins - weapon.price,
                ownedWeaponIds: [...current.ownedWeaponIds, weaponId],
                equippedWeaponId: weaponId,
              }
            })
          }}
          onEquip={(weaponId) => {
            if (!armory.ownedWeaponIds.includes(weaponId)) return
            setArmory((current) => ({ ...current, equippedWeaponId: weaponId }))
          }}
        />
      )
      break
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <AccountBar user={user} record={record} coins={armory.coins} onHome={toMenu} inFight={screen.kind === 'fight'} />
      <main className="flex flex-1 flex-col px-4 py-6 md:px-8 md:py-8">{content}</main>
    </div>
  )
}
