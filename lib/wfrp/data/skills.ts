import type { SkillDefinition } from "@/lib/wfrp/types"

const EXACT_SKILL_DEFINITIONS: SkillDefinition[] = [
  { name: "азартные игры", characteristicId: "int", type: "basic" },
  { name: "атлетика", characteristicId: "ag", type: "basic" },
  { name: "вождение", characteristicId: "ag", type: "basic" },
  { name: "выживание", characteristicId: "int", type: "basic" },
  { name: "выслеживание", characteristicId: "i", type: "advanced" },
  { name: "гребля", characteristicId: "s", type: "basic" },
  { name: "запугивание", characteristicId: "s", type: "basic" },
  { name: "интуиция", characteristicId: "i", type: "basic" },
  { name: "книжные изыскания", characteristicId: "int", type: "advanced" },
  { name: "кутёж", characteristicId: "t", type: "basic" },
  { name: "лазание", characteristicId: "s", type: "basic" },
  { name: "лечение", characteristicId: "int", type: "advanced" },
  { name: "лидерство", characteristicId: "fel", type: "basic" },
  { name: "ловкость рук", characteristicId: "dex", type: "advanced" },
  { name: "молитвословие", characteristicId: "fel", type: "advanced" },
  { name: "наблюдательность", characteristicId: "i", type: "basic" },
  { name: "обаяние", characteristicId: "fel", type: "basic" },
  {
    name: "обращение с животными",
    characteristicId: "int",
    type: "advanced",
  },
  {
    name: "обращение с ловушками",
    characteristicId: "dex",
    type: "advanced",
  },
  { name: "ориентирование", characteristicId: "i", type: "basic" },
  { name: "оценка", characteristicId: "int", type: "advanced" },
  { name: "плавание", characteristicId: "s", type: "advanced" },
  { name: "подкуп", characteristicId: "fel", type: "basic" },
  { name: "сплетничество", characteristicId: "fel", type: "basic" },
  { name: "стойкость", characteristicId: "t", type: "basic" },
  { name: "торговля", characteristicId: "fel", type: "basic" },
  { name: "уклонение", characteristicId: "ag", type: "basic" },
  { name: "усмирение животных", characteristicId: "wp", type: "basic" },
  { name: "хладнокровие", characteristicId: "wp", type: "basic" },
  {
    name: "хождение под парусом",
    characteristicId: "ag",
    type: "advanced",
  },
]

const PREFIX_SKILL_DEFINITIONS: Array<{
  prefix: string
  characteristicId: SkillDefinition["characteristicId"]
  type: SkillDefinition["type"]
}> = [
  { prefix: "артистизм (", characteristicId: "fel", type: "basic" },
  { prefix: "верховая езда (", characteristicId: "ag", type: "basic" },
  { prefix: "дрессировка (", characteristicId: "int", type: "advanced" },
  { prefix: "знание (", characteristicId: "int", type: "advanced" },
  { prefix: "искусство (", characteristicId: "dex", type: "basic" },
  { prefix: "концентрация", characteristicId: "wp", type: "advanced" },
  { prefix: "музицирование (", characteristicId: "dex", type: "advanced" },
  { prefix: "ремесло (", characteristicId: "dex", type: "advanced" },
  { prefix: "рукопашный бой (", characteristicId: "ws", type: "basic" },
  { prefix: "скрытность (", characteristicId: "ag", type: "basic" },
  { prefix: "стрельба (", characteristicId: "bs", type: "advanced" },
  {
    prefix: "сценическое искусство (",
    characteristicId: "ag",
    type: "advanced",
  },
  { prefix: "тайные знаки (", characteristicId: "int", type: "advanced" },
  { prefix: "язык (", characteristicId: "int", type: "advanced" },
]

const SKILL_DEFINITION_MAP = new Map(
  EXACT_SKILL_DEFINITIONS.map((skill) => [skill.name, skill])
)

export function resolveSkillDefinition(name: string): SkillDefinition | null {
  const exact = SKILL_DEFINITION_MAP.get(name)

  if (exact) {
    return exact
  }

  const pattern = PREFIX_SKILL_DEFINITIONS.find((item) =>
    name.startsWith(item.prefix)
  )

  if (!pattern) {
    return null
  }

  return {
    name,
    characteristicId: pattern.characteristicId,
    type: pattern.type,
  }
}

export function isBasicSkillName(name: string) {
  return resolveSkillDefinition(name)?.type === "basic"
}
