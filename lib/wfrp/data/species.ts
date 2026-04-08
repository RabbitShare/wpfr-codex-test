import {
  CHARACTERISTIC_ORDER,
  type CharacteristicDefinition,
  type CharacteristicId,
  type SpeciesData,
  type SpeciesId,
} from "@/lib/wfrp/types"

export const CHARACTERISTICS: CharacteristicDefinition[] = [
  {
    id: "ws",
    label: "Ближний бой",
    shortLabel: "ББ",
    description:
      "Владение оружием ближнего боя, точность ударов и защита в схватке.",
  },
  {
    id: "bs",
    label: "Дистанционный бой",
    shortLabel: "ДБ",
    description: "Меткость со стрелковым и метательным оружием.",
  },
  {
    id: "s",
    label: "Сила",
    shortLabel: "С",
    description:
      "Физическая мощь, урон в ближнем бою, подъём и перенос тяжестей.",
  },
  {
    id: "t",
    label: "Выносливость",
    shortLabel: "В",
    description: "Запас крепости, сопротивление боли, ранам и ядам.",
  },
  {
    id: "i",
    label: "Инициатива",
    shortLabel: "И",
    description:
      "Скорость реакции, восприятие и порядок действий в стрессовой ситуации.",
  },
  {
    id: "ag",
    label: "Проворство",
    shortLabel: "Пр",
    description: "Ловкость тела, бег, скрытность и уклонение.",
  },
  {
    id: "dex",
    label: "Ловкость",
    shortLabel: "Л",
    description: "Точность мелкой моторики, ремесло, фокусы и карманные кражи.",
  },
  {
    id: "int",
    label: "Интеллект",
    shortLabel: "Инт",
    description: "Аналитика, память, обучение и понимание магии.",
  },
  {
    id: "wp",
    label: "Сила воли",
    shortLabel: "СВ",
    description: "Стойкость духа, сопротивление влиянию, страху и панике.",
  },
  {
    id: "fel",
    label: "Харизма",
    shortLabel: "Х",
    description: "Умение располагать к себе, убеждать и вести за собой.",
  },
]

export const CHARACTERISTIC_MAP = Object.fromEntries(
  CHARACTERISTICS.map((characteristic) => [characteristic.id, characteristic])
) as Record<CharacteristicId, CharacteristicDefinition>

export const SPECIES: Record<SpeciesId, SpeciesData> = {
  human: {
    id: "human",
    label: "Человек",
    subtitle: "Рейкландцы",
    description:
      "Самый распространённый народ Старого Света: амбициозные, адаптивные и удивительно упорные в своём стремлении к величию.",
    movement: 4,
    fate: 2,
    resilience: 1,
    extraPoints: 3,
    woundsFormula: {
      strengthMultiplier: 1,
      toughnessMultiplier: 2,
      willpowerMultiplier: 1,
      flat: 0,
    },
    characteristicBonuses: {
      ws: 20,
      bs: 20,
      s: 20,
      t: 20,
      i: 20,
      ag: 20,
      dex: 20,
      int: 20,
      wp: 20,
      fel: 20,
    },
  },
  dwarf: {
    id: "dwarf",
    label: "Гном",
    subtitle: "Дави",
    description:
      "Упрямые и несгибаемые мастера ремесла, чтящие предков и помнящие даже древнейшие обиды.",
    movement: 3,
    fate: 0,
    resilience: 2,
    extraPoints: 2,
    woundsFormula: {
      strengthMultiplier: 1,
      toughnessMultiplier: 2,
      willpowerMultiplier: 1,
      flat: 0,
    },
    characteristicBonuses: {
      ws: 30,
      bs: 20,
      s: 20,
      t: 30,
      i: 20,
      ag: 10,
      dex: 30,
      int: 20,
      wp: 40,
      fel: 10,
    },
  },
  halfling: {
    id: "halfling",
    label: "Полурослик",
    subtitle: "Народ Мутланда",
    description:
      "Общительные и предприимчивые коротышки, любящие еду, уют и большие семейные компании.",
    movement: 3,
    fate: 0,
    resilience: 2,
    extraPoints: 3,
    woundsFormula: {
      strengthMultiplier: 0,
      toughnessMultiplier: 2,
      willpowerMultiplier: 1,
      flat: 0,
    },
    characteristicBonuses: {
      ws: 10,
      bs: 30,
      s: 10,
      t: 20,
      i: 20,
      ag: 20,
      dex: 30,
      int: 20,
      wp: 30,
      fel: 30,
    },
  },
  "high-elf": {
    id: "high-elf",
    label: "Высший эльф",
    subtitle: "Асу́р с берегов Ультуана",
    description:
      "Грациозные, дисциплинированные и высокомерные странники древней цивилизации, чьи таланты выходят далеко за пределы человеческих.",
    movement: 5,
    fate: 0,
    resilience: 0,
    extraPoints: 2,
    woundsFormula: {
      strengthMultiplier: 1,
      toughnessMultiplier: 2,
      willpowerMultiplier: 1,
      flat: 0,
    },
    characteristicBonuses: {
      ws: 30,
      bs: 30,
      s: 20,
      t: 20,
      i: 40,
      ag: 30,
      dex: 30,
      int: 30,
      wp: 30,
      fel: 20,
    },
  },
  "wood-elf": {
    id: "wood-elf",
    label: "Лесной эльф",
    subtitle: "Азраи или эонир",
    description:
      "Скрытные стражи лесов, чья жизнь подчинена древним клятвам, инстинкту выживания и незримой связи с природой.",
    movement: 5,
    fate: 0,
    resilience: 0,
    extraPoints: 2,
    woundsFormula: {
      strengthMultiplier: 1,
      toughnessMultiplier: 2,
      willpowerMultiplier: 1,
      flat: 0,
    },
    characteristicBonuses: {
      ws: 30,
      bs: 30,
      s: 20,
      t: 20,
      i: 40,
      ag: 30,
      dex: 30,
      int: 30,
      wp: 30,
      fel: 20,
    },
  },
}

export const SPECIES_LIST = Object.values(SPECIES)

export function createEmptyCharacteristicMap(): Record<
  CharacteristicId,
  number
> {
  return Object.fromEntries(
    CHARACTERISTIC_ORDER.map((id) => [id, 0])
  ) as Record<CharacteristicId, number>
}
