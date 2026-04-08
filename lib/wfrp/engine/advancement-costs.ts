import type { AdvancesByCharacteristic, AdvancesByName } from "@/lib/wfrp/types"
import { CHARACTERISTIC_ORDER } from "@/lib/wfrp/types"

export function clampAdvanceValue(value: number | undefined) {
  return Math.max(0, value ?? 0)
}

export function mergeAdvances(...advanceMaps: AdvancesByName[]) {
  const merged: AdvancesByName = {}

  for (const advanceMap of advanceMaps) {
    Object.entries(advanceMap).forEach(([name, value]) => {
      merged[name] = (merged[name] ?? 0) + value
    })
  }

  return merged
}

export function getCharacteristicCost(stepIndex: number) {
  if (stepIndex <= 5) return 25
  if (stepIndex <= 10) return 30
  if (stepIndex <= 15) return 40
  if (stepIndex <= 20) return 50
  if (stepIndex <= 25) return 70
  if (stepIndex <= 30) return 90
  if (stepIndex <= 35) return 120
  if (stepIndex <= 40) return 150
  if (stepIndex <= 45) return 190
  if (stepIndex <= 50) return 230
  if (stepIndex <= 55) return 280
  if (stepIndex <= 60) return 330
  if (stepIndex <= 65) return 390
  if (stepIndex <= 70) return 450
  return 520
}

export function getSkillCost(stepIndex: number) {
  if (stepIndex <= 5) return 10
  if (stepIndex <= 10) return 15
  if (stepIndex <= 15) return 20
  if (stepIndex <= 20) return 30
  if (stepIndex <= 25) return 40
  if (stepIndex <= 30) return 60
  if (stepIndex <= 35) return 80
  if (stepIndex <= 40) return 110
  if (stepIndex <= 45) return 140
  if (stepIndex <= 50) return 180
  if (stepIndex <= 55) return 220
  if (stepIndex <= 60) return 270
  if (stepIndex <= 65) return 320
  if (stepIndex <= 70) return 380
  return 440
}

export function getTalentCost(level: number) {
  return 100 + level * 100
}

export function calculateCharacteristicXp(
  startingAdvances: AdvancesByCharacteristic,
  addedAdvances: AdvancesByCharacteristic,
  multiplierById?: Partial<
    Record<(typeof CHARACTERISTIC_ORDER)[number], number>
  >
) {
  let total = 0

  for (const characteristicId of CHARACTERISTIC_ORDER) {
    const start = clampAdvanceValue(startingAdvances[characteristicId])
    const added = clampAdvanceValue(addedAdvances[characteristicId])
    const multiplier = multiplierById?.[characteristicId] ?? 1

    for (let step = 1; step <= added; step += 1) {
      total += getCharacteristicCost(start + step) * multiplier
    }
  }

  return total
}

export function calculateSkillXp(
  startingAdvances: AdvancesByName,
  addedAdvances: AdvancesByName,
  multiplierByName?: Record<string, number>
) {
  let total = 0

  for (const [skillName, added] of Object.entries(addedAdvances)) {
    const start = startingAdvances[skillName] ?? 0
    const multiplier = multiplierByName?.[skillName] ?? 1

    for (let step = 1; step <= added; step += 1) {
      total += getSkillCost(start + step) * multiplier
    }
  }

  return total
}

export function calculateTalentXp(
  baseLevels: Record<string, { level: number }> | Map<string, number>,
  addedAdvances: Record<string, number>
) {
  let total = 0

  for (const [talentName, added] of Object.entries(addedAdvances)) {
    const startLevel =
      baseLevels instanceof Map
        ? (baseLevels.get(talentName) ?? 0)
        : (baseLevels[talentName]?.level ?? 0)

    for (let step = 0; step < added; step += 1) {
      total += getTalentCost(startLevel + step)
    }
  }

  return total
}
