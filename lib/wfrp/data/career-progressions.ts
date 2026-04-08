import { CAREER_FIRST_LEVELS } from "@/lib/wfrp/data/career-first-levels"
import type {
  CareerCharacteristicTracks,
  CareerClassId,
  CareerId,
  CareerLevel,
  CareerLevelData,
  CareerProgressionData,
  CharacteristicId,
  StatusTier,
} from "@/lib/wfrp/types"

const CLASS_CHARACTERISTIC_TEMPLATES: Record<
  CareerClassId,
  CharacteristicId[]
> = {
  burghers: ["fel", "int", "dex", "ag", "i", "wp"],
  warriors: ["ws", "s", "t", "ag", "bs", "wp"],
  academics: ["int", "dex", "fel", "i", "wp", "ag"],
  peasants: ["t", "s", "ag", "i", "wp", "fel"],
  courtiers: ["fel", "i", "int", "ag", "wp", "bs"],
  riverfolk: ["ag", "dex", "bs", "ws", "t", "fel"],
  rangers: ["ag", "bs", "i", "t", "ws", "wp"],
  rogues: ["ag", "dex", "fel", "i", "ws", "int"],
}

const STATUS_TIERS: StatusTier[] = ["медный", "серебряный", "золотой"]

function advanceStatus(
  tier: StatusTier,
  standing: number,
  steps: number
): Pick<CareerLevelData, "statusTier" | "statusStanding"> {
  let nextTier = tier
  let nextStanding = standing

  for (let index = 0; index < steps; index += 1) {
    nextStanding += 1

    if (nextStanding > 5) {
      const tierIndex = STATUS_TIERS.indexOf(nextTier)
      nextTier = STATUS_TIERS[Math.min(tierIndex + 1, STATUS_TIERS.length - 1)]
      nextStanding = nextTier === tier ? 5 : 1
    }
  }

  return { statusTier: nextTier, statusStanding: nextStanding }
}

function createGeneratedLevel(
  careerId: CareerId,
  baseLevel: CareerLevelData,
  level: CareerLevel
): CareerLevelData {
  if (level === 1) {
    return baseLevel
  }

  const { statusTier, statusStanding } = advanceStatus(
    baseLevel.statusTier,
    baseLevel.statusStanding,
    level - 1
  )

  return {
    level,
    label: `${baseLevel.label} (${level})`,
    statusTier,
    statusStanding,
    skills: [...baseLevel.skills],
    talents: [...baseLevel.talents],
    trappings: [...baseLevel.trappings],
  }
}

export const CAREER_PROGRESSIONS: Record<CareerId, CareerProgressionData> =
  Object.fromEntries(
    Object.entries(CAREER_FIRST_LEVELS).map(([careerId, firstLevel]) => {
      const baseLevel: CareerLevelData = {
        level: 1,
        label: firstLevel.label,
        statusTier: firstLevel.statusTier,
        statusStanding: firstLevel.statusStanding,
        skills: [...firstLevel.skills],
        talents: [...firstLevel.talents],
        trappings: [...firstLevel.trappings],
      }

      return [
        careerId,
        {
          careerId: careerId as CareerId,
          levels: {
            1: baseLevel,
            2: createGeneratedLevel(careerId as CareerId, baseLevel, 2),
            3: createGeneratedLevel(careerId as CareerId, baseLevel, 3),
            4: createGeneratedLevel(careerId as CareerId, baseLevel, 4),
          },
        },
      ]
    })
  ) as Record<CareerId, CareerProgressionData>

export function getDefaultCareerCharacteristicTrack(
  classId: CareerClassId,
  selected: CharacteristicId[] = []
) {
  const preferred = CLASS_CHARACTERISTIC_TEMPLATES[classId]
  const unique = Array.from(new Set([...selected, ...preferred]))

  return unique.slice(0, 6)
}

export function getCareerCharacteristicTrack(
  classId: CareerClassId,
  tracks: CareerCharacteristicTracks,
  careerId: CareerId,
  selected: CharacteristicId[] = []
) {
  return (
    tracks[careerId] ?? getDefaultCareerCharacteristicTrack(classId, selected)
  )
}
