export const ARMORY_WEAPONS = [
  { id: 'iron-greatsword', name: 'Iron Greatsword', weapon: 'greatsword', price: 120, powerBonus: 0.05, description: 'A dependable blade with a little extra force.' },
  { id: 'war-axe', name: 'War Axe', weapon: 'axe', price: 180, powerBonus: 0.08, description: 'A heavy, hard-hitting weapon for close combat.' },
  { id: 'moonsteel-spear', name: 'Moonsteel Spear', weapon: 'spear', price: 240, powerBonus: 0.1, description: 'A finely balanced weapon with a strong attack.' },
  { id: 'arcane-staff', name: 'Arcane Staff', weapon: 'staff', price: 200, powerBonus: 0.07, description: 'An enchanted staff that strengthens every strike.' },
]

export const STARTING_COINS = 120
export const WIN_COIN_REWARD = 45
export const LOSS_COIN_REWARD = 20

export const DEFAULT_ARMORY_STATE = {
  coins: STARTING_COINS,
  ownedWeaponIds: [],
  equippedWeaponId: null,
}

export function getArmoryWeapon(id) {
  return id ? ARMORY_WEAPONS.find((weapon) => weapon.id === id) ?? null : null
}

export function isArmoryState(value) {
  if (!value || typeof value !== 'object') return false
  const { coins, ownedWeaponIds, equippedWeaponId } = value
  return (
    Number.isSafeInteger(coins) &&
    coins >= 0 &&
    Array.isArray(ownedWeaponIds) &&
    ownedWeaponIds.every((id) => typeof id === 'string' && ARMORY_WEAPONS.some((weapon) => weapon.id === id)) &&
    (equippedWeaponId === null ||
      (typeof equippedWeaponId === 'string' &&
        ownedWeaponIds.includes(equippedWeaponId) &&
        ARMORY_WEAPONS.some((weapon) => weapon.id === equippedWeaponId)))
  )
}
