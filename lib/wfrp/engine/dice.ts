import type { RandomTableEntry } from "@/lib/wfrp/types"

export function rollDie(sides: number) {
  return Math.floor(Math.random() * sides) + 1
}

export function rollD10() {
  return rollDie(10)
}

export function roll2d10() {
  return rollD10() + rollD10()
}

export function rollD100() {
  const value = rollDie(100)
  return value
}

export function resolveTableRoll<T extends string>(
  roll: number,
  entries: RandomTableEntry<T>[]
) {
  return (
    entries.find((entry) => roll >= entry.range.min && roll <= entry.range.max)
      ?.result ?? null
  )
}
