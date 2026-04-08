import { CAREERS } from "@/lib/wfrp/data/careers-index"
import {
  CAREER_PROGRESSIONS,
  getCareerCharacteristicTrack,
} from "@/lib/wfrp/data/career-progressions"
import { CHARACTERISTICS, CHARACTERISTIC_MAP } from "@/lib/wfrp/data/species"
import { SPECIES_OPTIONS } from "@/lib/wfrp/data/species-options"
import {
  calculateCharacteristicXp,
  calculateSkillXp,
  calculateTalentXp,
  getCharacteristicCost,
  getSkillCost,
  getTalentCost,
  mergeAdvances,
} from "@/lib/wfrp/engine/advancement-costs"
import { computeCharacter } from "@/lib/wfrp/engine/derived"
import { buildComputedSkills } from "@/lib/wfrp/engine/skills"
import { isBasicSkillName } from "@/lib/wfrp/data/skills"
import type {
  AdvancesByCharacteristic,
  AdvancesByName,
  CareerLevel,
  CareerLevelData,
  CareerRequirementStatus,
  CareerTransition,
  CareerTransitionOption,
  CharacteristicId,
  ComputedSavedCharacter,
  ComputedSkill,
  ComputedTalent,
  SavedCharacter,
} from "@/lib/wfrp/types"

const REQUIRED_ADVANCES_BY_LEVEL: Record<CareerLevel, number> = {
  1: 5,
  2: 10,
  3: 15,
  4: 20,
}

function getCurrentLevelData(character: SavedCharacter): CareerLevelData {
  return CAREER_PROGRESSIONS[character.currentCareerId].levels[
    character.currentCareerLevel
  ]
}

function getAvailableCareerCharacteristicCount(level: CareerLevel) {
  return level + 2
}

function getAvailableCareerSkills(
  careerId: keyof typeof CAREER_PROGRESSIONS,
  level: CareerLevel
) {
  const progression = CAREER_PROGRESSIONS[careerId]
  const skills = new Set<string>()

  for (let index = 1; index <= level; index += 1) {
    progression.levels[index as CareerLevel].skills.forEach((skill) => {
      skills.add(skill)
    })
  }

  return Array.from(skills).sort((left, right) =>
    left.localeCompare(right, "ru")
  )
}

function getAllTalentNames() {
  const talents = new Set<string>()

  Object.values(CAREER_PROGRESSIONS).forEach((progression) => {
    Object.values(progression.levels).forEach((level) => {
      level.talents.forEach((talent) => talents.add(talent))
    })
  })

  Object.values(SPECIES_OPTIONS).forEach((options) => {
    options.talents.forEach((talent) => talents.add(talent))
    options.talentChoices.forEach((group) => {
      group.forEach((talent) => talents.add(talent))
    })
  })

  return Array.from(talents).sort((left, right) =>
    left.localeCompare(right, "ru")
  )
}

function getAllSkillNames() {
  const skills = new Set<string>()

  Object.values(CAREER_PROGRESSIONS).forEach((progression) => {
    Object.values(progression.levels).forEach((level) => {
      level.skills.forEach((skill) => skills.add(skill))
    })
  })

  Object.values(SPECIES_OPTIONS).forEach((options) => {
    options.skills.forEach((skill) => skills.add(skill))
  })

  return Array.from(skills).sort((left, right) =>
    left.localeCompare(right, "ru")
  )
}

function getTotalTalentLevels(
  baseTalents: ComputedTalent[],
  character: SavedCharacter
) {
  const map = new Map<string, number>()

  baseTalents.forEach((talent) => {
    map.set(talent.name, talent.level)
  })

  Object.entries(character.postCreation.talentAdvances).forEach(
    ([name, added]) => {
      map.set(name, (map.get(name) ?? 0) + added)
    }
  )

  return map
}

function getSpentCharacteristicXp(
  baseAdvances: AdvancesByCharacteristic,
  addedAdvances: AdvancesByCharacteristic,
  characterTrack: CharacteristicId[]
) {
  const currentAvailable = new Set(characterTrack)

  return calculateCharacteristicXp(
    baseAdvances,
    addedAdvances,
    Object.fromEntries(
      CHARACTERISTICS.map((characteristic) => [
        characteristic.id,
        currentAvailable.has(characteristic.id) ? 1 : 2,
      ])
    )
  )
}

function getSpentSkillXp(
  baseAdvances: AdvancesByName,
  addedAdvances: AdvancesByName,
  availableSkills: string[]
) {
  const currentAvailable = new Set(availableSkills)

  return calculateSkillXp(
    baseAdvances,
    addedAdvances,
    Object.fromEntries(
      Object.keys(addedAdvances).map((skillName) => [
        skillName,
        currentAvailable.has(skillName) ? 1 : 2,
      ])
    )
  )
}

function getSpentTalentXp(
  baseTalents: Map<string, number>,
  addedAdvances: AdvancesByName
) {
  return calculateTalentXp(baseTalents, addedAdvances)
}

function getTransitionCost(isComplete: boolean, changedClass: boolean) {
  return (isComplete ? 100 : 200) + (changedClass ? 100 : 0)
}

function getTransitionSpent(history: CareerTransition[]) {
  return history.reduce((sum, item) => sum + item.cost, 0)
}

export function computeSavedCharacter(
  character: SavedCharacter
): ComputedSavedCharacter {
  const base = computeCharacter(character.draft)
  const currentCareer = CAREERS[character.currentCareerId]
  const currentLevelData = getCurrentLevelData(character)
  const currentTrack = getCareerCharacteristicTrack(
    currentCareer.classId,
    character.careerCharacteristicTracks,
    character.currentCareerId,
    character.draft.careerChoices.selectedCharacteristics
  )
  const availableCareerCharacteristics = currentTrack.slice(
    0,
    getAvailableCareerCharacteristicCount(character.currentCareerLevel)
  )
  const availableCareerSkills = getAvailableCareerSkills(
    character.currentCareerId,
    character.currentCareerLevel
  )
  const availableCareerTalents = [...currentLevelData.talents].sort((a, b) =>
    a.localeCompare(b, "ru")
  )
  const skillBaseAdvances = Object.fromEntries(
    base.skills.map((skill) => [skill.name, skill.totalAdvance])
  )
  const baseCharacteristicAdvances = Object.fromEntries(
    base.characteristics.map((characteristic) => [
      characteristic.id,
      characteristic.advance,
    ])
  ) as AdvancesByCharacteristic
  const finalCharacteristics = base.characteristics.map((characteristic) => {
    const added =
      character.postCreation.characteristicAdvances[characteristic.id] ?? 0

    return {
      ...characteristic,
      currentValue: characteristic.currentValue + added,
      advance: characteristic.advance + added,
      rating: Math.floor((characteristic.currentValue + added) / 10),
    }
  })

  const mergedSkillAdvances = mergeAdvances(
    skillBaseAdvances,
    character.postCreation.skillAdvances
  )
  const finalSkills: ComputedSkill[] = buildComputedSkills({
    skillNames: getAllSkillNames().filter(
      (skillName) =>
        isBasicSkillName(skillName) || (mergedSkillAdvances[skillName] ?? 0) > 0
    ),
    characteristics: finalCharacteristics,
    speciesAdvances: skillBaseAdvances,
    developmentAdvances: character.postCreation.skillAdvances,
  })

  const totalTalentLevels = getTotalTalentLevels(base.talents, character)
  const finalTalents = Array.from(totalTalentLevels.entries())
    .map(([name, level]) => ({
      name,
      level,
      source: availableCareerTalents.includes(name)
        ? "текущая ступень"
        : "получено ранее",
    }))
    .sort((left, right) => left.name.localeCompare(right.name, "ru"))

  const currentTierRequirement =
    REQUIRED_ADVANCES_BY_LEVEL[character.currentCareerLevel]
  const characteristicRequirements: CareerRequirementStatus[] =
    availableCareerCharacteristics.map((characteristicId) => {
      const current =
        finalCharacteristics.find((item) => item.id === characteristicId)
          ?.advance ?? 0

      return {
        label: CHARACTERISTIC_MAP[characteristicId].label,
        complete: current >= currentTierRequirement,
        current,
        required: currentTierRequirement,
      }
    })
  const currentLevelSkills = currentLevelData.skills
  const skillRequirements: CareerRequirementStatus[] = currentLevelSkills.map(
    (skill) => ({
      label: skill,
      complete: (mergedSkillAdvances[skill] ?? 0) >= currentTierRequirement,
      current: mergedSkillAdvances[skill] ?? 0,
      required: currentTierRequirement,
    })
  )
  const talentRequirement: CareerRequirementStatus = {
    label: "Любой талант текущей ступени",
    complete: availableCareerTalents.some(
      (talent) => (totalTalentLevels.get(talent) ?? 0) >= 1
    ),
    current: availableCareerTalents.reduce(
      (max, talent) => Math.max(max, totalTalentLevels.get(talent) ?? 0),
      0
    ),
    required: 1,
  }
  const completedSkillCount = skillRequirements.filter(
    (item) => item.complete
  ).length
  const isCurrentCareerLevelComplete =
    characteristicRequirements.every((item) => item.complete) &&
    completedSkillCount >= Math.min(8, currentLevelSkills.length) &&
    talentRequirement.complete

  const baseTalentMap = new Map(
    base.talents.map((talent) => [talent.name, talent.level])
  )
  const spentPostCreationExperience =
    getSpentCharacteristicXp(
      baseCharacteristicAdvances,
      character.postCreation.characteristicAdvances,
      availableCareerCharacteristics
    ) +
    getSpentSkillXp(
      skillBaseAdvances,
      character.postCreation.skillAdvances,
      availableCareerSkills
    ) +
    getSpentTalentXp(baseTalentMap, character.postCreation.talentAdvances)
  const spentTransitionExperience = getTransitionSpent(character.careerHistory)
  const availableExperience =
    character.earnedExperience -
    spentPostCreationExperience -
    spentTransitionExperience

  const futureCharacteristicUnlocks = new Map<CharacteristicId, CareerLevel>()
  currentTrack.forEach((characteristicId, index) => {
    const unlockLevel = Math.min(4, Math.max(1, index - 1)) as CareerLevel
    futureCharacteristicUnlocks.set(characteristicId, unlockLevel)
  })

  const characteristicOptions = CHARACTERISTICS.map((characteristic) => {
    const currentAdvance =
      finalCharacteristics.find((item) => item.id === characteristic.id)
        ?.advance ?? 0
    const currentValue =
      finalCharacteristics.find((item) => item.id === characteristic.id)
        ?.currentValue ?? 0
    const nextCost = getCharacteristicCost(currentAdvance + 1)
    const isAvailable = availableCareerCharacteristics.includes(
      characteristic.id
    )
    const futureUnlockLevel = futureCharacteristicUnlocks.get(characteristic.id)

    return {
      id: characteristic.id,
      label: characteristic.label,
      currentValue,
      availability: isAvailable
        ? ("available" as const)
        : ("out-of-career-double-cost" as const),
      cost: isAvailable ? nextCost : nextCost * 2,
      reason:
        !isAvailable &&
        futureUnlockLevel &&
        futureUnlockLevel > character.currentCareerLevel
          ? `Откроется по карьере на ${futureUnlockLevel}-й ступени. Сейчас доступно только как вне-карьерное улучшение x2.`
          : !isAvailable
            ? "Сейчас это вне-карьерная характеристика, поэтому шаг стоит x2 XP."
            : undefined,
      highlighted: availableCareerCharacteristics.includes(characteristic.id),
    }
  })

  const futureCareerSkills = new Set<string>()
  for (
    let level = (character.currentCareerLevel + 1) as CareerLevel;
    level <= 4;
    level += 1
  ) {
    CAREER_PROGRESSIONS[character.currentCareerId].levels[level].skills.forEach(
      (skill) => {
        futureCareerSkills.add(skill)
      }
    )
  }

  const skillOptions = getAllSkillNames().map((skill) => {
    const currentValue = mergedSkillAdvances[skill] ?? 0
    const nextCost = getSkillCost(currentValue + 1)
    const isAvailable = availableCareerSkills.includes(skill)

    return {
      id: skill,
      label: skill,
      currentValue,
      availability: isAvailable
        ? ("available" as const)
        : ("out-of-career-double-cost" as const),
      cost: isAvailable ? nextCost : nextCost * 2,
      reason: !isAvailable
        ? futureCareerSkills.has(skill)
          ? "Этот навык откроется на более высокой ступени. Сейчас он доступен только как вне-карьерный x2."
          : "Вне-карьерный навык: стоимость шага удваивается."
        : undefined,
      highlighted: currentLevelSkills.includes(skill),
    }
  })

  const futureCareerTalents = new Set<string>()
  Object.values(CAREER_PROGRESSIONS[character.currentCareerId].levels).forEach(
    (level) => {
      level.talents.forEach((talent) => futureCareerTalents.add(talent))
    }
  )

  const talentOptions = getAllTalentNames().map((talent) => {
    const currentValue = totalTalentLevels.get(talent) ?? 0
    const isAvailable = availableCareerTalents.includes(talent)

    return {
      id: talent,
      label: talent,
      currentValue,
      availability: isAvailable
        ? ("available" as const)
        : futureCareerTalents.has(talent)
          ? ("locked-future" as const)
          : ("gm-gated" as const),
      cost: isAvailable ? getTalentCost(currentValue) : null,
      reason: isAvailable
        ? undefined
        : futureCareerTalents.has(talent)
          ? "Талант не доступен на текущей ступени. Он станет карьерным позже или относился к другой ступени."
          : "Вне-карьерные таланты видны, но требуют одобрения ведущего и необычных штудий.",
      highlighted: isAvailable,
    }
  })

  const transitionOptions: CareerTransitionOption[] = []

  if (character.currentCareerLevel > 1) {
    const level = (character.currentCareerLevel - 1) as CareerLevel
    transitionOptions.push({
      careerId: character.currentCareerId,
      careerLabel: currentCareer.label,
      level,
      levelLabel:
        CAREER_PROGRESSIONS[character.currentCareerId].levels[level].label,
      cost: getTransitionCost(isCurrentCareerLevelComplete, false),
      changedClass: false,
      disabled: false,
    })
  }

  if (character.currentCareerLevel < 4) {
    const level = (character.currentCareerLevel + 1) as CareerLevel
    transitionOptions.push({
      careerId: character.currentCareerId,
      careerLabel: currentCareer.label,
      level,
      levelLabel:
        CAREER_PROGRESSIONS[character.currentCareerId].levels[level].label,
      cost: getTransitionCost(isCurrentCareerLevelComplete, false),
      changedClass: false,
      disabled: false,
    })
  }

  Object.values(CAREERS)
    .filter((career) => career.id !== character.currentCareerId)
    .forEach((career) => {
      const changedClass = career.classId !== currentCareer.classId
      const defaultCost = getTransitionCost(
        isCurrentCareerLevelComplete,
        changedClass
      )

      transitionOptions.push({
        careerId: career.id,
        careerLabel: career.label,
        level: 1,
        levelLabel: CAREER_PROGRESSIONS[career.id].levels[1].label,
        cost: defaultCost,
        changedClass,
        disabled: false,
        reason: changedClass ? "Переход в другой класс: +100 XP." : undefined,
      })

      if (isCurrentCareerLevelComplete) {
        transitionOptions.push({
          careerId: career.id,
          careerLabel: career.label,
          level: character.currentCareerLevel,
          levelLabel:
            CAREER_PROGRESSIONS[career.id].levels[character.currentCareerLevel]
              .label,
          cost: 100 + (changedClass ? 100 : 0),
          changedClass,
          disabled: false,
          reason:
            "Переход на ту же ступень новой карьеры считается альтернативной переменой и требует игрового обоснования.",
        })
      }
    })

  transitionOptions.sort((left, right) => {
    if (left.cost !== right.cost) {
      return left.cost - right.cost
    }

    return left.careerLabel.localeCompare(right.careerLabel, "ru")
  })

  return {
    base,
    currentCareer,
    currentCareerLevelData: currentLevelData,
    currentCareerTrack: currentTrack,
    availableCareerCharacteristics,
    highlightedCareerCharacteristics: availableCareerCharacteristics,
    availableCareerSkills,
    availableCareerTalents,
    characteristics: finalCharacteristics,
    skills: finalSkills,
    talents: finalTalents,
    earnedExperience: character.earnedExperience,
    spentPostCreationExperience,
    spentTransitionExperience,
    availableExperience,
    currentTierRequirement,
    isCurrentCareerLevelComplete,
    characteristicRequirements,
    skillRequirements,
    talentRequirement,
    characteristicOptions,
    skillOptions,
    talentOptions,
    transitionOptions,
  }
}
