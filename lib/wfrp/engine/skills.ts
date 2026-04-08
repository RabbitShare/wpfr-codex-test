import { CHARACTERISTIC_MAP } from "@/lib/wfrp/data/species"
import { resolveSkillDefinition } from "@/lib/wfrp/data/skills"
import type { ComputedCharacteristic, ComputedSkill } from "@/lib/wfrp/types"

type BuildComputedSkillsOptions = {
  skillNames: string[]
  characteristics: ComputedCharacteristic[]
  speciesAdvances?: Record<string, number>
  careerAdvances?: Record<string, number>
  developmentAdvances?: Record<string, number>
}

export function buildComputedSkills({
  skillNames,
  characteristics,
  speciesAdvances = {},
  careerAdvances = {},
  developmentAdvances = {},
}: BuildComputedSkillsOptions) {
  const characteristicValues = new Map(
    characteristics.map((characteristic) => [
      characteristic.id,
      characteristic.currentValue,
    ])
  )

  return skillNames
    .map((name) => {
      const definition = resolveSkillDefinition(name)

      if (!definition) {
        return null
      }

      const characteristicValue =
        characteristicValues.get(definition.characteristicId) ?? 0
      const speciesAdvance = speciesAdvances[name] ?? 0
      const careerAdvance = careerAdvances[name] ?? 0
      const developmentAdvance = developmentAdvances[name] ?? 0
      const totalAdvance = speciesAdvance + careerAdvance + developmentAdvance
      const characteristic = CHARACTERISTIC_MAP[definition.characteristicId]

      return {
        name,
        characteristicId: definition.characteristicId,
        characteristicLabel: characteristic.label,
        characteristicShortLabel: characteristic.shortLabel,
        characteristicValue,
        speciesAdvance,
        careerAdvance,
        developmentAdvance,
        totalAdvance,
        rollTarget: characteristicValue + totalAdvance,
        type: definition.type,
        isRollable: definition.type === "basic" || totalAdvance > 0,
      } satisfies ComputedSkill
    })
    .filter((skill): skill is ComputedSkill => skill !== null)
    .sort((left, right) => {
      if (left.type !== right.type) {
        return left.type === "basic" ? -1 : 1
      }

      return left.name.localeCompare(right.name, "ru")
    })
}
