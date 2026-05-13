import { CHARACTERISTIC_ORDER } from "@/lib/wfrp/types"
import type {
  CharacteristicDraft,
  CharacteristicId,
  CharacteristicRollSet,
  GenerationMethod,
  SpeciesData,
} from "@/lib/wfrp/types"

import { createEmptyCharacteristicMap } from "@/lib/wfrp/data/species"
import { roll2d10 } from "@/lib/wfrp/engine/dice"

export function rollCharacteristicValues() {
  return CHARACTERISTIC_ORDER.map(() => roll2d10())
}

export function assignRolledValues(values: number[]): CharacteristicRollSet {
  return Object.fromEntries(
    CHARACTERISTIC_ORDER.map((id, index) => [id, values[index] ?? 0])
  ) as CharacteristicRollSet
}

export function createAllocatedCharacteristicValues(total = 100) {
  const values = createEmptyCharacteristicMap()
  let remaining = total

  CHARACTERISTIC_ORDER.forEach((id) => {
    values[id] = 10
    remaining -= 10
  })

  return { values, remaining }
}

export function applySpeciesBonuses(
  assignedValues: CharacteristicRollSet,
  species: SpeciesData
) {
  return Object.fromEntries(
    CHARACTERISTIC_ORDER.map((id) => [
      id,
      assignedValues[id] + species.characteristicBonuses[id],
    ])
  ) as CharacteristicRollSet
}

export function calculateAvailableAllocationPoints(
  assignedValues: CharacteristicRollSet
) {
  return (
    100 -
    CHARACTERISTIC_ORDER.reduce((sum, id) => {
      return sum + assignedValues[id]
    }, 0)
  )
}

export function setAllocatedCharacteristic(
  assignedValues: CharacteristicRollSet,
  characteristicId: CharacteristicId,
  nextValue: number
) {
  const bounded = Math.max(4, Math.min(18, nextValue))
  return {
    ...assignedValues,
    [characteristicId]: bounded,
  }
}

export function createCharacteristicDraft(
  method: GenerationMethod
): CharacteristicDraft {
  if (method === "allocated") {
    return {
      method,
      rolledValues: [],
      assignedValues: createAllocatedCharacteristicValues().values,
      orderedIds: [...CHARACTERISTIC_ORDER],
      extraPointsToFate: 0,
    }
  }

  const rolledValues = rollCharacteristicValues()

  return {
    method,
    rolledValues,
    assignedValues: assignRolledValues(rolledValues),
    orderedIds: [...CHARACTERISTIC_ORDER],
    extraPointsToFate: 0,
  }
}

export function reorderRolledValues(
  rolledValues: number[],
  orderedIds: CharacteristicId[]
) {
  const next = createEmptyCharacteristicMap()

  orderedIds.forEach((id, index) => {
    next[id] = rolledValues[index] ?? 0
  })

  return next
}
