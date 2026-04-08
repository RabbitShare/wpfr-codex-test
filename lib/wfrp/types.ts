export const CHARACTERISTIC_ORDER = [
  "ws",
  "bs",
  "s",
  "t",
  "i",
  "ag",
  "dex",
  "int",
  "wp",
  "fel",
] as const

export const BUILDER_STEPS = [
  "species",
  "career",
  "characteristics",
  "skills-talents",
  "equipment",
  "finishing",
  "party",
  "backstory",
  "development",
] as const

export type CharacteristicId = (typeof CHARACTERISTIC_ORDER)[number]
export type StepId = (typeof BUILDER_STEPS)[number]

export type SpeciesId = "human" | "dwarf" | "halfling" | "high-elf" | "wood-elf"

export type CareerClassId =
  | "burghers"
  | "warriors"
  | "academics"
  | "peasants"
  | "courtiers"
  | "riverfolk"
  | "rangers"
  | "rogues"

export type CareerId =
  | "agitator"
  | "city-watch"
  | "townsman"
  | "rat-catcher"
  | "merchant"
  | "beggar"
  | "artisan"
  | "investigator"
  | "gladiator"
  | "warrior-priest"
  | "cavalryman"
  | "pit-fighter"
  | "guard"
  | "knight"
  | "soldier"
  | "monster-hunter"
  | "apothecary"
  | "physician"
  | "priest"
  | "lawyer"
  | "engineer"
  | "wizard"
  | "monk"
  | "scholar"
  | "bailiff"
  | "hedge-witch"
  | "mystic"
  | "hunter"
  | "scout"
  | "miner"
  | "villager"
  | "herbalist"
  | "noble"
  | "duellist"
  | "servant"
  | "warden"
  | "advisor"
  | "artist"
  | "spy"
  | "emissary"
  | "dockhand"
  | "smuggler"
  | "boatman"
  | "pilot"
  | "seaman"
  | "coastal-raider"
  | "riverwoman"
  | "riverwarden"
  | "entertainer"
  | "roadwarden"
  | "pedlar"
  | "coachman"
  | "bounty-hunter"
  | "witch-hunter"
  | "messenger"
  | "flagellant"
  | "bandit"
  | "witch"
  | "thief"
  | "grave-robber"
  | "racketeer"
  | "outlaw"
  | "fence"
  | "charlatan"

export type CareerLevel = 1 | 2 | 3 | 4

export type GenerationMethod = "rolled" | "reordered" | "allocated"
export type StatusTier = "медный" | "серебряный" | "золотой"

export type Range = {
  min: number
  max: number
}

export type CharacteristicDefinition = {
  id: CharacteristicId
  label: string
  shortLabel: string
  description: string
}

export type SkillType = "basic" | "advanced"

export type SkillDefinition = {
  name: string
  characteristicId: CharacteristicId
  type: SkillType
}

export type CharacteristicBonuses = Record<CharacteristicId, number>
export type CharacteristicRollSet = Record<CharacteristicId, number>
export type AdvancesByCharacteristic = Partial<Record<CharacteristicId, number>>
export type AdvancesByName = Record<string, number>
export type TalentLevels = Record<string, number>

export type SpeciesData = {
  id: SpeciesId
  label: string
  subtitle: string
  description: string
  movement: number
  fate: number
  resilience: number
  extraPoints: number
  woundsFormula: {
    strengthMultiplier: number
    toughnessMultiplier: number
    willpowerMultiplier: number
    flat: number
  }
  characteristicBonuses: CharacteristicBonuses
}

export type SpeciesOptionData = {
  skills: string[]
  talents: string[]
  talentChoices: string[][]
  randomTalentCount: number
}

export type CareerClassData = {
  id: CareerClassId
  label: string
  description: string
}

export type CareerIndexData = {
  id: CareerId
  classId: CareerClassId
  label: string
  description: string
  availableTo: SpeciesId[]
}

export type CareerFirstLevelData = {
  level?: CareerLevel
  label: string
  statusTier: StatusTier
  statusStanding: number
  skills: string[]
  talents: string[]
  trappings: string[]
}

export type CareerLevelData = {
  level: CareerLevel
  label: string
  statusTier: StatusTier
  statusStanding: number
  skills: string[]
  talents: string[]
  trappings: string[]
}

export type CareerProgressionData = {
  careerId: CareerId
  levels: Record<CareerLevel, CareerLevelData>
}

export type RandomTableEntry<T extends string> = {
  range: Range
  result: T
}

export type CharacteristicDraft = {
  method: GenerationMethod
  rolledValues: number[]
  assignedValues: CharacteristicRollSet
  extraPointsToFate: number
}

export type SpeciesChoices = {
  plusFive: string[]
  plusThree: string[]
  selectedTalents: string[]
  randomTalents: string[]
}

export type CareerChoices = {
  selectedCharacteristics: CharacteristicId[]
  characteristicAdvances: AdvancesByCharacteristic
  skillAdvances: AdvancesByName
  selectedTalent: string | null
}

export type WealthRoll = {
  tier: StatusTier
  standing: number
  amount: number
  currency: string
  label: string
}

export type EquipmentState = {
  classItems: string[]
  careerItems: string[]
  wealth: WealthRoll | null
}

export type FinishingState = {
  name: string
  age: string
  height: string
  hair: string
  eyes: string
  quirk: string
  motivation: string
  shortAmbition: string
  longAmbition: string
}

export type PartyState = {
  connection: string
  role: string
  shortAmbition: string
  longAmbition: string
}

export type BackstoryState = Record<string, string>

export type DevelopmentState = {
  characteristicAdvances: AdvancesByCharacteristic
  skillAdvances: AdvancesByName
  talentAdvances: TalentLevels
}

export type CareerCharacteristicTracks = Partial<
  Record<CareerId, CharacteristicId[]>
>

export type CareerTransition = {
  fromCareerId: CareerId
  fromLevel: CareerLevel
  toCareerId: CareerId
  toLevel: CareerLevel
  cost: number
  changedClass: boolean
  createdAt: string
}

export type SavedCharacter = {
  id: string
  createdAt: string
  updatedAt: string
  draft: CharacterDraft
  currentCareerId: CareerId
  currentCareerLevel: CareerLevel
  earnedExperience: number
  postCreation: DevelopmentState
  careerCharacteristicTracks: CareerCharacteristicTracks
  careerHistory: CareerTransition[]
}

export type CharacterCollection = {
  draft: CharacterDraft | null
  characters: SavedCharacter[]
}

export type AdvancementAvailability =
  | "available"
  | "out-of-career-double-cost"
  | "gm-gated"
  | "locked-future"

export type AdvancementOption = {
  id: string
  label: string
  currentValue: number
  availability: AdvancementAvailability
  cost: number | null
  reason?: string
  highlighted?: boolean
}

export type CareerRequirementStatus = {
  label: string
  complete: boolean
  current: number
  required: number
}

export type CareerTransitionOption = {
  careerId: CareerId
  careerLabel: string
  level: CareerLevel
  levelLabel: string
  cost: number
  changedClass: boolean
  disabled: boolean
  reason?: string
}

export type DraftMeta = {
  step: StepId
  acceptedRandomSpecies: boolean
  careerRollMode: "none" | "single" | "triple"
  acceptedRandomCharacteristics: boolean
  reorderedCharacteristics: boolean
}

export type CharacterDraft = {
  meta: DraftMeta
  speciesId: SpeciesId | null
  careerId: CareerId | null
  characteristics: CharacteristicDraft
  speciesChoices: SpeciesChoices
  careerChoices: CareerChoices
  equipment: EquipmentState
  finishing: FinishingState
  party: PartyState
  backstory: BackstoryState
  development: DevelopmentState
}

export type ComputedCharacteristic = {
  id: CharacteristicId
  label: string
  shortLabel: string
  baseValue: number
  currentValue: number
  bonus: number
  advance: number
  rating: number
}

export type ComputedSkill = {
  name: string
  characteristicId: CharacteristicId
  characteristicLabel: string
  characteristicShortLabel: string
  characteristicValue: number
  speciesAdvance: number
  careerAdvance: number
  developmentAdvance: number
  totalAdvance: number
  rollTarget: number
  type: SkillType
  isRollable: boolean
}

export type ComputedTalent = {
  name: string
  level: number
  source: string
}

export type ComputedEquipment = {
  items: string[]
  wealth: WealthRoll | null
}

export type StepStatus = {
  id: StepId
  complete: boolean
  label: string
  details: string[]
}

export type ComputedCharacter = {
  species: SpeciesData | null
  speciesOptions: SpeciesOptionData | null
  career: CareerIndexData | null
  careerClass: CareerClassData | null
  careerFirstLevel: CareerFirstLevelData | null
  characteristics: ComputedCharacteristic[]
  availableCareerCharacteristics: CharacteristicId[]
  skills: ComputedSkill[]
  talents: ComputedTalent[]
  equipment: ComputedEquipment
  wounds: number
  movement: number
  fate: number
  fortune: number
  resilience: number
  resolve: number
  extraExperience: number
  spentExperience: number
  availableExperience: number
  stepStatuses: StepStatus[]
}

export type ComputedSavedCharacter = {
  base: ComputedCharacter
  currentCareer: CareerIndexData | null
  currentCareerLevelData: CareerLevelData | null
  currentCareerTrack: CharacteristicId[]
  availableCareerCharacteristics: CharacteristicId[]
  highlightedCareerCharacteristics: CharacteristicId[]
  availableCareerSkills: string[]
  availableCareerTalents: string[]
  characteristics: ComputedCharacteristic[]
  skills: ComputedSkill[]
  talents: ComputedTalent[]
  earnedExperience: number
  spentPostCreationExperience: number
  spentTransitionExperience: number
  availableExperience: number
  currentTierRequirement: number
  isCurrentCareerLevelComplete: boolean
  characteristicRequirements: CareerRequirementStatus[]
  skillRequirements: CareerRequirementStatus[]
  talentRequirement: CareerRequirementStatus
  characteristicOptions: AdvancementOption[]
  skillOptions: AdvancementOption[]
  talentOptions: AdvancementOption[]
  transitionOptions: CareerTransitionOption[]
}

export type ClassEquipmentData = {
  items: string[]
}
