"use client"

import * as React from "react"

import { CAREER_FIRST_LEVELS } from "@/lib/wfrp/data/career-first-levels"
import { CAREERS } from "@/lib/wfrp/data/careers-index"
import { CLASS_EQUIPMENT } from "@/lib/wfrp/data/equipment"
import { BACKSTORY_QUESTIONS } from "@/lib/wfrp/data/flavor"
import { RANDOM_SPECIES_TABLE } from "@/lib/wfrp/data/random"
import {
  SPECIES_OPTIONS,
  RANDOM_TALENT_POOL,
} from "@/lib/wfrp/data/species-options"
import {
  assignRolledValues,
  createCharacteristicDraft,
  reorderRolledValues,
  rollCharacteristicValues,
  setAllocatedCharacteristic,
} from "@/lib/wfrp/engine/characteristics"
import { resolveTableRoll, rollD100, rollDie } from "@/lib/wfrp/engine/dice"
import { computeCharacter } from "@/lib/wfrp/engine/derived"
import { CHARACTERISTIC_ORDER } from "@/lib/wfrp/types"
import type {
  BackstoryState,
  CareerId,
  CharacterDraft,
  CharacteristicId,
  FinishingState,
  GenerationMethod,
  PartyState,
  SpeciesChoices,
  SpeciesId,
  StepId,
  WealthRoll,
} from "@/lib/wfrp/types"

export function createInitialSpeciesChoices(): SpeciesChoices {
  return {
    plusFive: [],
    plusThree: [],
    selectedTalents: [],
    randomTalents: [],
  }
}

export function createInitialFinishingState(): FinishingState {
  return {
    name: "",
    age: "",
    height: "",
    hair: "",
    eyes: "",
    quirk: "",
    motivation: "",
    shortAmbition: "",
    longAmbition: "",
  }
}

export function createInitialPartyState(): PartyState {
  return {
    connection: "",
    role: "",
    shortAmbition: "",
    longAmbition: "",
  }
}

export function createInitialBackstoryState(): BackstoryState {
  return Object.fromEntries(
    BACKSTORY_QUESTIONS.map((question) => [question, ""])
  )
}

function createStableCharacteristicDraft() {
  const rolledValues = CHARACTERISTIC_ORDER.map(() => 10)

  return {
    method: "rolled" as const,
    rolledValues,
    assignedValues: assignRolledValues(rolledValues),
    orderedIds: [...CHARACTERISTIC_ORDER],
    extraPointsToFate: 0,
  }
}

export function createInitialDraft(
  randomizeCharacteristics = true
): CharacterDraft {
  return {
    meta: {
      step: "species",
      acceptedRandomSpecies: false,
      careerRollMode: "none",
      randomCareerOptions: [],
      acceptedRandomCharacteristics: false,
      reorderedCharacteristics: false,
    },
    speciesId: null,
    careerId: null,
    characteristics: randomizeCharacteristics
      ? createCharacteristicDraft("rolled")
      : createStableCharacteristicDraft(),
    speciesChoices: createInitialSpeciesChoices(),
    careerChoices: {
      selectedCharacteristics: [],
      characteristicAdvances: {},
      skillAdvances: {},
      selectedTalent: null,
    },
    equipment: {
      classItems: [],
      careerItems: [],
      wealth: null,
    },
    finishing: createInitialFinishingState(),
    party: createInitialPartyState(),
    backstory: createInitialBackstoryState(),
    development: {
      characteristicAdvances: {},
      skillAdvances: {},
      talentAdvances: {},
    },
  }
}

function uniqueStrings(items: string[]) {
  return Array.from(new Set(items.filter(Boolean)))
}

function rollRandomTalents(count: number, excluded: string[]) {
  const pool = RANDOM_TALENT_POOL.filter((talent) => !excluded.includes(talent))
  const picked: string[] = []

  while (picked.length < count && pool.length > 0) {
    const index = Math.floor(Math.random() * pool.length)
    const [choice] = pool.splice(index, 1)
    picked.push(choice)
  }

  return picked
}

function createWealthRoll(careerId: CareerId | null): WealthRoll | null {
  if (!careerId) {
    return null
  }

  const level = CAREER_FIRST_LEVELS[careerId]
  if (!level) {
    return null
  }

  if (level.statusTier === "медный") {
    const amount = (rollDie(10) + rollDie(10)) * level.statusStanding
    return {
      tier: level.statusTier,
      standing: level.statusStanding,
      amount,
      currency: "пенни",
      label: `${amount} медных пенни`,
    }
  }

  if (level.statusTier === "серебряный") {
    const amount = rollDie(10) * level.statusStanding
    return {
      tier: level.statusTier,
      standing: level.statusStanding,
      amount,
      currency: "шиллинги",
      label: `${amount} серебряных шиллингов`,
    }
  }

  return {
    tier: level.statusTier,
    standing: level.statusStanding,
    amount: level.statusStanding,
    currency: "кроны",
    label: `${level.statusStanding} золотых крон`,
  }
}

type UseCharacterBuilderOptions = {
  initialDraft?: CharacterDraft
  onDraftChange?: (draft: CharacterDraft) => void
}

export function useCharacterBuilder(options: UseCharacterBuilderOptions = {}) {
  const { initialDraft, onDraftChange } = options
  const [draft, setDraft] = React.useState<CharacterDraft>(
    initialDraft ?? createInitialDraft(false)
  )

  React.useEffect(() => {
    if (initialDraft) {
      setDraft(initialDraft)
    }
  }, [initialDraft])

  React.useEffect(() => {
    onDraftChange?.(draft)
  }, [draft, onDraftChange])

  const computed = React.useMemo(() => computeCharacter(draft), [draft])

  function patchDraft(updater: (current: CharacterDraft) => CharacterDraft) {
    setDraft((current) => updater(current))
  }

  function setStep(step: StepId) {
    patchDraft((current) => ({ ...current, meta: { ...current.meta, step } }))
  }

  function setSpecies(speciesId: SpeciesId, acceptedRandom = false) {
    patchDraft((current) => {
      const speciesOptions = SPECIES_OPTIONS[speciesId]
      const selectedTalents = uniqueStrings([
        ...speciesOptions.talents,
        ...speciesOptions.talentChoices.map((choice) => choice[0]),
      ])

      const nextCareerId =
        current.careerId &&
        CAREERS[current.careerId].availableTo.includes(speciesId)
          ? current.careerId
          : null

      return {
        ...current,
        speciesId,
        careerId: nextCareerId,
        speciesChoices: {
          ...createInitialSpeciesChoices(),
          selectedTalents,
          randomTalents: rollRandomTalents(
            speciesOptions.randomTalentCount,
            selectedTalents
          ),
        },
        equipment: {
          classItems: nextCareerId
            ? CLASS_EQUIPMENT[CAREERS[nextCareerId].classId].items
            : [],
          careerItems: nextCareerId
            ? CAREER_FIRST_LEVELS[nextCareerId].trappings
            : [],
          wealth: nextCareerId ? createWealthRoll(nextCareerId) : null,
        },
        meta: {
          ...current.meta,
          acceptedRandomSpecies: acceptedRandom,
          careerRollMode: "none",
          randomCareerOptions: [],
        },
      }
    })
  }

  function chooseRandomSpecies() {
    const speciesId = resolveTableRoll(rollD100(), RANDOM_SPECIES_TABLE)
    if (speciesId) {
      setSpecies(speciesId, true)
    }
  }

  function setCareer(
    careerId: CareerId,
    rollMode: "none" | "single" | "triple" = "none",
    randomCareerOptions: CareerId[] = []
  ) {
    patchDraft((current) => ({
      ...current,
      careerId,
      careerChoices: {
        selectedCharacteristics: [],
        characteristicAdvances: {},
        skillAdvances: Object.fromEntries(
          CAREER_FIRST_LEVELS[careerId].skills.map((skill) => [skill, 0])
        ),
        selectedTalent: null,
      },
      equipment: {
        classItems: CLASS_EQUIPMENT[CAREERS[careerId].classId].items,
        careerItems: CAREER_FIRST_LEVELS[careerId].trappings,
        wealth: createWealthRoll(careerId),
      },
      meta: {
        ...current.meta,
        careerRollMode: rollMode,
        randomCareerOptions,
      },
    }))
  }

  function chooseRandomCareer(mode: "single" | "triple") {
    if (!draft.speciesId) {
      return []
    }

    const pool = Object.values(CAREERS).filter((career) =>
      career.availableTo.includes(draft.speciesId!)
    )
    const shuffled = [...pool].sort(() => Math.random() - 0.5)
    const picked =
      mode === "single" ? shuffled.slice(0, 1) : shuffled.slice(0, 3)
    const randomCareerOptions = picked.map((career) => career.id)

    if (picked.length === 1) {
      setCareer(picked[0].id, mode, randomCareerOptions)
    } else {
      patchDraft((current) => ({
        ...current,
        meta: {
          ...current.meta,
          randomCareerOptions,
        },
      }))
    }

    return picked
  }

  function setGenerationMethod(method: GenerationMethod) {
    patchDraft((current) => ({
      ...current,
      characteristics: createCharacteristicDraft(method),
      meta: {
        ...current.meta,
        acceptedRandomCharacteristics: method === "rolled",
        reorderedCharacteristics: method === "reordered",
      },
    }))
  }

  function rerollCharacteristics() {
    patchDraft((current) => {
      if (current.characteristics.method === "allocated") {
        return {
          ...current,
          characteristics: createCharacteristicDraft("allocated"),
        }
      }

      const rolledValues = rollCharacteristicValues()
      return {
        ...current,
        characteristics: {
          ...current.characteristics,
          rolledValues,
          assignedValues:
            current.characteristics.method === "reordered"
              ? reorderRolledValues(
                  rolledValues,
                  current.characteristics.orderedIds
                )
              : assignRolledValues(rolledValues),
        },
      }
    })
  }

  function setAssignedRoll(characteristicId: CharacteristicId, value: number) {
    patchDraft((current) => {
      const assignedValues =
        current.characteristics.method === "allocated"
          ? setAllocatedCharacteristic(
              current.characteristics.assignedValues,
              characteristicId,
              value
            )
          : {
              ...current.characteristics.assignedValues,
              [characteristicId]: Math.max(2, Math.min(20, value)),
            }

      return {
        ...current,
        characteristics: {
          ...current.characteristics,
          assignedValues,
        },
      }
    })
  }

  function setExtraPointsToFate(value: number) {
    patchDraft((current) => ({
      ...current,
      characteristics: {
        ...current.characteristics,
        extraPointsToFate: value,
      },
    }))
  }

  function toggleSpeciesSkill(skill: string, bucket: "plusFive" | "plusThree") {
    patchDraft((current) => {
      const currentBucket = current.speciesChoices[bucket]
      const otherBucket = bucket === "plusFive" ? "plusThree" : "plusFive"
      const maxItems = bucket === "plusFive" ? 3 : 3
      const hasSkill = currentBucket.includes(skill)

      const nextBucket = hasSkill
        ? currentBucket.filter((item) => item !== skill)
        : currentBucket.length < maxItems
          ? [...currentBucket, skill]
          : [...currentBucket.slice(1), skill]

      return {
        ...current,
        speciesChoices: {
          ...current.speciesChoices,
          [bucket]: nextBucket,
          [otherBucket]: current.speciesChoices[otherBucket].filter(
            (item) => item !== skill
          ),
        },
      }
    })
  }

  function setSpeciesTalentChoice(choiceIndex: number, talent: string) {
    patchDraft((current) => {
      if (!current.speciesId) {
        return current
      }

      const options = SPECIES_OPTIONS[current.speciesId]
      const previous = options.talentChoices[choiceIndex]
      const withoutOld = current.speciesChoices.selectedTalents.filter(
        (item) => !previous.includes(item)
      )

      return {
        ...current,
        speciesChoices: {
          ...current.speciesChoices,
          selectedTalents: uniqueStrings([...withoutOld, talent]),
        },
      }
    })
  }

  function rerollSpeciesTalents() {
    patchDraft((current) => {
      if (!current.speciesId) {
        return current
      }

      const options = SPECIES_OPTIONS[current.speciesId]

      return {
        ...current,
        speciesChoices: {
          ...current.speciesChoices,
          randomTalents: rollRandomTalents(
            options.randomTalentCount,
            current.speciesChoices.selectedTalents
          ),
        },
      }
    })
  }

  function toggleCareerCharacteristic(characteristicId: CharacteristicId) {
    patchDraft((current) => {
      const hasIt =
        current.careerChoices.selectedCharacteristics.includes(characteristicId)
      let selectedCharacteristics = hasIt
        ? current.careerChoices.selectedCharacteristics.filter(
            (id) => id !== characteristicId
          )
        : [...current.careerChoices.selectedCharacteristics, characteristicId]

      if (selectedCharacteristics.length > 3) {
        selectedCharacteristics = selectedCharacteristics.slice(
          selectedCharacteristics.length - 3
        )
      }

      const characteristicAdvances = Object.fromEntries(
        Object.entries(current.careerChoices.characteristicAdvances).filter(
          ([id]) => selectedCharacteristics.includes(id as CharacteristicId)
        )
      )

      return {
        ...current,
        careerChoices: {
          ...current.careerChoices,
          selectedCharacteristics,
          characteristicAdvances,
        },
      }
    })
  }

  function setCareerCharacteristicAdvance(
    characteristicId: CharacteristicId,
    value: number
  ) {
    patchDraft((current) => ({
      ...current,
      careerChoices: {
        ...current.careerChoices,
        characteristicAdvances: {
          ...current.careerChoices.characteristicAdvances,
          [characteristicId]: Math.max(0, value),
        },
      },
    }))
  }

  function setCareerSkillAdvance(skill: string, value: number) {
    patchDraft((current) => ({
      ...current,
      careerChoices: {
        ...current.careerChoices,
        skillAdvances: {
          ...current.careerChoices.skillAdvances,
          [skill]: Math.max(0, Math.min(10, value)),
        },
      },
    }))
  }

  function setCareerTalent(talent: string) {
    patchDraft((current) => ({
      ...current,
      careerChoices: {
        ...current.careerChoices,
        selectedTalent: talent,
      },
    }))
  }

  function rerollWealth() {
    patchDraft((current) => ({
      ...current,
      equipment: {
        ...current.equipment,
        wealth: createWealthRoll(current.careerId),
      },
    }))
  }

  function setFinishingField(field: keyof FinishingState, value: string) {
    patchDraft((current) => ({
      ...current,
      finishing: {
        ...current.finishing,
        [field]: value,
      },
    }))
  }

  function setPartyField(field: keyof PartyState, value: string) {
    patchDraft((current) => ({
      ...current,
      party: {
        ...current.party,
        [field]: value,
      },
    }))
  }

  function setBackstoryAnswer(question: string, value: string) {
    patchDraft((current) => ({
      ...current,
      backstory: {
        ...current.backstory,
        [question]: value,
      },
    }))
  }

  function setDevelopmentCharacteristicAdvance(
    characteristicId: CharacteristicId,
    value: number
  ) {
    patchDraft((current) => ({
      ...current,
      development: {
        ...current.development,
        characteristicAdvances: {
          ...current.development.characteristicAdvances,
          [characteristicId]: Math.max(0, value),
        },
      },
    }))
  }

  function setDevelopmentSkillAdvance(skill: string, value: number) {
    patchDraft((current) => ({
      ...current,
      development: {
        ...current.development,
        skillAdvances: {
          ...current.development.skillAdvances,
          [skill]: Math.max(0, value),
        },
      },
    }))
  }

  function setDevelopmentTalentAdvance(talent: string, value: number) {
    patchDraft((current) => ({
      ...current,
      development: {
        ...current.development,
        talentAdvances: {
          ...current.development.talentAdvances,
          [talent]: Math.max(0, value),
        },
      },
    }))
  }

  function resetDraft() {
    const next = createInitialDraft()
    setDraft(next)
  }

  return {
    draft,
    computed,
    setStep,
    setSpecies,
    chooseRandomSpecies,
    setCareer,
    chooseRandomCareer,
    setGenerationMethod,
    rerollCharacteristics,
    setAssignedRoll,
    setExtraPointsToFate,
    toggleSpeciesSkill,
    setSpeciesTalentChoice,
    rerollSpeciesTalents,
    toggleCareerCharacteristic,
    setCareerCharacteristicAdvance,
    setCareerSkillAdvance,
    setCareerTalent,
    rerollWealth,
    setFinishingField,
    setPartyField,
    setBackstoryAnswer,
    setDevelopmentCharacteristicAdvance,
    setDevelopmentSkillAdvance,
    setDevelopmentTalentAdvance,
    resetDraft,
  }
}
