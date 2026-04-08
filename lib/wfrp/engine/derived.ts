import { CAREER_FIRST_LEVELS } from "@/lib/wfrp/data/career-first-levels"
import { CAREER_CLASSES, CAREERS } from "@/lib/wfrp/data/careers-index"
import { BACKSTORY_QUESTIONS } from "@/lib/wfrp/data/flavor"
import { RANDOM_BONUS_XP } from "@/lib/wfrp/data/random"
import { CHARACTERISTIC_MAP, SPECIES } from "@/lib/wfrp/data/species"
import { SPECIES_OPTIONS } from "@/lib/wfrp/data/species-options"
import {
  calculateCharacteristicXp,
  calculateSkillXp,
  calculateTalentXp,
  clampAdvanceValue,
  mergeAdvances,
} from "@/lib/wfrp/engine/advancement-costs"
import { calculateAvailableAllocationPoints } from "@/lib/wfrp/engine/characteristics"
import { buildComputedSkills } from "@/lib/wfrp/engine/skills"
import type {
  AdvancesByName,
  CharacterDraft,
  CharacteristicId,
  ComputedCharacter,
  ComputedEquipment,
  ComputedTalent,
  SpeciesData,
  StepId,
} from "@/lib/wfrp/types"
import { BUILDER_STEPS, CHARACTERISTIC_ORDER } from "@/lib/wfrp/types"

const STEP_LABELS: Record<StepId, string> = {
  species: "1. Народ",
  career: "2. Карьера",
  characteristics: "3. Характеристики",
  "skills-talents": "4. Навыки и таланты",
  equipment: "5. Имущество",
  finishing: "6. Последние штрихи",
  party: "7. Команда",
  backstory: "8. Оживляем персонажа",
  development: "9. Развитие",
}

function getRating(value: number) {
  return Math.floor(value / 10)
}

function calculateWounds(
  species: SpeciesData,
  strength: number,
  toughness: number,
  willpower: number
) {
  return (
    species.woundsFormula.flat +
    getRating(strength) * species.woundsFormula.strengthMultiplier +
    getRating(toughness) * species.woundsFormula.toughnessMultiplier +
    getRating(willpower) * species.woundsFormula.willpowerMultiplier
  )
}

function createSpeciesSkillAdvances(draft: CharacterDraft) {
  const advances: AdvancesByName = {}

  draft.speciesChoices.plusFive.forEach((skill) => {
    advances[skill] = (advances[skill] ?? 0) + 5
  })

  draft.speciesChoices.plusThree.forEach((skill) => {
    advances[skill] = (advances[skill] ?? 0) + 3
  })

  return advances
}

function getBaseTalentLevels(draft: CharacterDraft) {
  const talents: Record<string, { level: number; source: string }> = {}

  for (const talent of draft.speciesChoices.selectedTalents) {
    talents[talent] = { level: 1, source: "народ" }
  }

  for (const talent of draft.speciesChoices.randomTalents) {
    talents[talent] = {
      level: (talents[talent]?.level ?? 0) + 1,
      source: "случайный талант",
    }
  }

  if (draft.careerChoices.selectedTalent) {
    talents[draft.careerChoices.selectedTalent] = {
      level: (talents[draft.careerChoices.selectedTalent]?.level ?? 0) + 1,
      source: "карьера",
    }
  }

  return talents
}

function getExtraExperience(draft: CharacterDraft) {
  let total = 0

  if (draft.meta.acceptedRandomSpecies) {
    total += RANDOM_BONUS_XP.species
  }

  if (draft.meta.careerRollMode === "single") {
    total += RANDOM_BONUS_XP.careerSingle
  }

  if (draft.meta.careerRollMode === "triple") {
    total += RANDOM_BONUS_XP.careerTriple
  }

  if (draft.meta.acceptedRandomCharacteristics) {
    total += RANDOM_BONUS_XP.characteristicsSingle
  } else if (draft.meta.reorderedCharacteristics) {
    total += RANDOM_BONUS_XP.characteristicsReordered
  }

  return total
}

function getComputedEquipment(draft: CharacterDraft): ComputedEquipment {
  const items = [...draft.equipment.classItems, ...draft.equipment.careerItems]
  return {
    items: Array.from(new Set(items.filter(Boolean))),
    wealth: draft.equipment.wealth,
  }
}

function getStepStatuses(draft: CharacterDraft, availableExperience: number) {
  const allocationRemaining = calculateAvailableAllocationPoints(
    draft.characteristics.assignedValues
  )
  const backstoryCount = BACKSTORY_QUESTIONS.filter((question) =>
    draft.backstory[question]?.trim()
  ).length
  const skillsTalentsDetails: string[] = []

  if (draft.speciesChoices.plusFive.length !== 3) {
    skillsTalentsDetails.push("Выбери 3 народных навыка по +5.")
  }

  if (draft.speciesChoices.plusThree.length !== 3) {
    skillsTalentsDetails.push("Выбери 3 народных навыка по +3.")
  }

  if (draft.careerChoices.selectedCharacteristics.length !== 3) {
    skillsTalentsDetails.push("Отметь 3 карьерные характеристики.")
  }

  if (
    Object.values(draft.careerChoices.characteristicAdvances).reduce(
      (sum, value) => sum + (value ?? 0),
      0
    ) !== 5
  ) {
    skillsTalentsDetails.push(
      "Распредели ровно 5 стартовых шагов по характеристикам."
    )
  }

  if (
    Object.values(draft.careerChoices.skillAdvances).reduce(
      (sum, value) => sum + value,
      0
    ) !== 40
  ) {
    skillsTalentsDetails.push("Распредели ровно 40 шагов по карьерным навыкам.")
  }

  if (!draft.careerChoices.selectedTalent) {
    skillsTalentsDetails.push("Выбери стартовый карьерный талант.")
  }

  const detailMap: Record<StepId, string[]> = {
    species: draft.speciesId
      ? []
      : ["Выбери народ или воспользуйся случайным броском."],
    career: draft.careerId ? [] : ["Подбери карьеру после выбора народа."],
    characteristics:
      draft.characteristics.method === "allocated" && allocationRemaining !== 0
        ? [
            `Осталось распределить ${allocationRemaining} очков по характеристикам.`,
          ]
        : [],
    "skills-talents": skillsTalentsDetails,
    equipment: draft.equipment.wealth
      ? []
      : [
          "Сначала выбери карьеру, чтобы получить имущество и стартовое богатство.",
        ],
    finishing:
      draft.finishing.name && draft.finishing.motivation
        ? []
        : ["Заполни имя и мотивацию героя."],
    party:
      draft.party.connection &&
      draft.party.shortAmbition &&
      draft.party.longAmbition
        ? []
        : ["Опиши связь с группой и две командные амбиции."],
    backstory:
      backstoryCount === BACKSTORY_QUESTIONS.length
        ? []
        : [
            `Осталось ответить на ${BACKSTORY_QUESTIONS.length - backstoryCount} вопросов биографии.`,
          ],
    development:
      availableExperience >= 0
        ? []
        : ["Ты потратил больше стартового XP, чем получил во время создания."],
  }

  return BUILDER_STEPS.map((stepId) => {
    const details = detailMap[stepId]

    return {
      id: stepId,
      complete: details.length === 0,
      label: STEP_LABELS[stepId],
      details,
    }
  })
}

export function computeCharacter(draft: CharacterDraft): ComputedCharacter {
  const species = draft.speciesId ? SPECIES[draft.speciesId] : null
  const speciesOptions = draft.speciesId
    ? SPECIES_OPTIONS[draft.speciesId]
    : null
  const career = draft.careerId ? CAREERS[draft.careerId] : null
  const careerClass = career ? CAREER_CLASSES[career.classId] : null
  const careerFirstLevel = draft.careerId
    ? CAREER_FIRST_LEVELS[draft.careerId]
    : null
  const starterCharacteristicAdvances =
    draft.careerChoices.characteristicAdvances
  const developmentCharacteristicAdvances =
    draft.development.characteristicAdvances
  const selectedCareerCharacteristics =
    draft.careerChoices.selectedCharacteristics.length === 3
      ? draft.careerChoices.selectedCharacteristics
      : (["ws", "ag", "int"] as CharacteristicId[])

  const characteristics = CHARACTERISTIC_ORDER.map((id) => {
    const definition = CHARACTERISTIC_MAP[id]
    const assigned = draft.characteristics.assignedValues[id]
    const bonus = species?.characteristicBonuses[id] ?? 0
    const starterAdvance = clampAdvanceValue(starterCharacteristicAdvances[id])
    const developmentAdvance = clampAdvanceValue(
      developmentCharacteristicAdvances[id]
    )
    const baseValue = assigned + bonus
    const currentValue = baseValue + starterAdvance + developmentAdvance

    return {
      id,
      label: definition.label,
      shortLabel: definition.shortLabel,
      baseValue,
      currentValue,
      bonus,
      advance: starterAdvance + developmentAdvance,
      rating: getRating(currentValue),
    }
  })

  const strength =
    characteristics.find((characteristic) => characteristic.id === "s")
      ?.currentValue ?? 0
  const toughness =
    characteristics.find((characteristic) => characteristic.id === "t")
      ?.currentValue ?? 0
  const willpower =
    characteristics.find((characteristic) => characteristic.id === "wp")
      ?.currentValue ?? 0

  const extraPoints = species?.extraPoints ?? 0
  const extraPointsToFate = Math.max(
    0,
    Math.min(extraPoints, draft.characteristics.extraPointsToFate)
  )
  const fate = (species?.fate ?? 0) + extraPointsToFate
  const resilience =
    (species?.resilience ?? 0) + (extraPoints - extraPointsToFate)

  const speciesSkillAdvances = createSpeciesSkillAdvances(draft)
  const allSkillAdvances = mergeAdvances(
    speciesSkillAdvances,
    draft.careerChoices.skillAdvances,
    draft.development.skillAdvances
  )
  const skills = buildComputedSkills({
    skillNames: Object.keys(allSkillAdvances),
    characteristics,
    speciesAdvances: speciesSkillAdvances,
    careerAdvances: draft.careerChoices.skillAdvances,
    developmentAdvances: draft.development.skillAdvances,
  })

  const baseTalentLevels = getBaseTalentLevels(draft)
  const talentsMap = new Map<string, ComputedTalent>()

  Object.entries(baseTalentLevels).forEach(([name, data]) => {
    talentsMap.set(name, { name, level: data.level, source: data.source })
  })

  Object.entries(draft.development.talentAdvances).forEach(([name, added]) => {
    const existing = talentsMap.get(name)
    talentsMap.set(name, {
      name,
      level: (existing?.level ?? 0) + added,
      source: existing?.source ?? "развитие",
    })
  })

  const talents = Array.from(talentsMap.values()).sort((left, right) =>
    left.name.localeCompare(right.name, "ru")
  )

  const spentExperience =
    calculateCharacteristicXp(
      starterCharacteristicAdvances,
      draft.development.characteristicAdvances
    ) +
    calculateSkillXp(
      mergeAdvances(speciesSkillAdvances, draft.careerChoices.skillAdvances),
      draft.development.skillAdvances
    ) +
    calculateTalentXp(baseTalentLevels, draft.development.talentAdvances)

  const extraExperience = getExtraExperience(draft)
  const availableExperience = extraExperience - spentExperience

  return {
    species,
    speciesOptions,
    career,
    careerClass,
    careerFirstLevel,
    characteristics,
    availableCareerCharacteristics: selectedCareerCharacteristics,
    skills,
    talents,
    equipment: getComputedEquipment(draft),
    wounds: species
      ? calculateWounds(species, strength, toughness, willpower)
      : 0,
    movement: species?.movement ?? 0,
    fate,
    fortune: fate,
    resilience,
    resolve: resilience,
    extraExperience,
    spentExperience,
    availableExperience,
    stepStatuses: getStepStatuses(draft, availableExperience),
  }
}

export function getCharacteristicAllocationRemaining(draft: CharacterDraft) {
  return draft.characteristics.method === "allocated"
    ? calculateAvailableAllocationPoints(draft.characteristics.assignedValues)
    : 0
}
