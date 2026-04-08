"use client"

import Link from "next/link"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { cn } from "@/lib/utils"
import type { ComputedSavedCharacter, SavedCharacter } from "@/lib/wfrp/types"

export function CharacterSheetView({
  character,
  computed,
}: {
  character: SavedCharacter
  computed: ComputedSavedCharacter
}) {
  const basicSkills = computed.skills.filter((skill) => skill.type === "basic")
  const advancedSkills = computed.skills.filter(
    (skill) => skill.type === "advanced"
  )

  return (
    <div className="mx-auto flex min-h-svh max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
      <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-3">
          <Badge>Лист персонажа</Badge>
          <div>
            <h1 className="font-heading text-3xl font-semibold sm:text-5xl">
              {character.draft.finishing.name || "Безымянный герой"}
            </h1>
            <p className="mt-2 max-w-3xl text-sm leading-7 text-muted-foreground sm:text-base">
              {computed.base.species?.label ?? "Народ не выбран"} -{" "}
              {computed.currentCareer?.label ?? "Карьера не выбрана"} -{" "}
              {computed.currentCareerLevelData?.label}
            </p>
          </div>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Button variant="outline" asChild>
            <Link href="/">К персонажам</Link>
          </Button>
          <Button asChild>
            <Link href={`/characters/${character.id}/improve`}>Улучшить</Link>
          </Button>
        </div>
      </header>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Сейчас о персонаже</CardTitle>
              <CardDescription>
                Главное состояние героя, чтобы быстро понять его место в
                карьере.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <Stat label="Народ" value={computed.base.species?.label ?? "-"} />
              <Stat
                label="Карьера"
                value={computed.currentCareer?.label ?? "-"}
              />
              <Stat
                label="Ступень"
                value={`${character.currentCareerLevel} - ${computed.currentCareerLevelData?.label ?? "-"}`}
              />
              <Stat
                label="Статус"
                value={
                  computed.currentCareerLevelData
                    ? `${computed.currentCareerLevelData.statusTier} ${computed.currentCareerLevelData.statusStanding}`
                    : "-"
                }
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Что дальше</CardTitle>
              <CardDescription>
                Для завершения текущей ступени нужно добрать карьерные шаги до{" "}
                {computed.currentTierRequirement} и взять хотя бы один талант
                ступени.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-3">
              <Stat
                label="Статус ступени"
                value={
                  computed.isCurrentCareerLevelComplete
                    ? "Завершена"
                    : "В работе"
                }
              />
              <Stat
                label="Готовых навыков"
                value={`${computed.skillRequirements.filter((item) => item.complete).length}/${Math.min(8, computed.skillRequirements.length)}`}
              />
              <Stat label="Осталось XP" value={computed.availableExperience} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Проверки и броски</CardTitle>
              <CardDescription>
                Все основные цели для `d100`: сверху характеристики, ниже навыки
                с уже посчитанной целью броска.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <section className="space-y-2.5">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <div className="text-sm font-medium">Характеристики</div>
                    <div className="text-xs text-muted-foreground sm:text-sm">
                      Значение характеристики уже готово для прямой проверки.
                    </div>
                  </div>
                  <Badge>{computed.characteristics.length} всего</Badge>
                </div>
                <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-5">
                  {computed.characteristics.map((characteristic) => (
                    <CharacteristicCheckCard
                      key={characteristic.id}
                      characteristic={characteristic}
                      highlighted={computed.availableCareerCharacteristics.includes(
                        characteristic.id
                      )}
                    />
                  ))}
                </div>
              </section>

              <section className="space-y-3">
                <div className="flex flex-col gap-2 lg:flex-row lg:items-end lg:justify-between">
                  <div>
                    <div className="text-sm font-medium">Навыки для броска</div>
                    <div className="text-xs text-muted-foreground sm:text-sm">
                      Базовые навыки доступны всегда, продвинутые показаны
                      только если герой уже умеет ими пользоваться.
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Badge>Базовые {basicSkills.length}</Badge>
                    <Badge>Продвинутые {advancedSkills.length}</Badge>
                  </div>
                </div>

                <SkillGroup
                  title="Базовые навыки"
                  description="Можно кидать даже без шагов развития."
                  skills={basicSkills}
                  availableCareerSkills={computed.availableCareerSkills}
                />
                <SkillGroup
                  title="Продвинутые навыки"
                  description="Здесь только уже изученные навыки."
                  skills={advancedSkills}
                  availableCareerSkills={computed.availableCareerSkills}
                  emptyLabel="Пока нет изученных продвинутых навыков."
                />
              </section>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Таланты и имущество</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              {computed.talents.map((talent) => (
                <div
                  key={talent.name}
                  className="rounded-[18px] border border-border bg-background/70 px-4 py-3"
                >
                  <div className="font-medium">{talent.name}</div>
                  <div className="text-muted-foreground">
                    Уровень {talent.level}
                  </div>
                </div>
              ))}
              <div className="rounded-[18px] border border-border bg-background/70 px-4 py-3">
                <div className="font-medium">Имущество</div>
                <div className="text-muted-foreground">
                  {computed.base.equipment.items.join(", ") || "-"}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Личность и группа</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2">
              <TextBlock
                title="Мотивация"
                value={character.draft.finishing.motivation || "-"}
              />
              <TextBlock
                title="Амбиции"
                value={`Краткосрочная: ${character.draft.finishing.shortAmbition || "-"}\nДолгосрочная: ${character.draft.finishing.longAmbition || "-"}`}
              />
              <TextBlock
                title="Команда"
                value={character.draft.party.connection || "-"}
              />
              <TextBlock
                title="Особенность"
                value={character.draft.finishing.quirk || "-"}
              />
            </CardContent>
          </Card>
        </div>

        <aside className="space-y-6 xl:sticky xl:top-6 xl:self-start">
          <Card>
            <CardHeader>
              <CardTitle>XP и развитие</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <Stat
                label="Получено XP"
                value={computed.earnedExperience}
                compact
              />
              <Stat
                label="Потрачено на улучшения"
                value={computed.spentPostCreationExperience}
                compact
              />
              <Stat
                label="Потрачено на переходы"
                value={computed.spentTransitionExperience}
                compact
              />
              <Stat
                label="Осталось XP"
                value={computed.availableExperience}
                compact
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Прогресс ступени</CardTitle>
              <CardDescription>
                Для завершения текущей ступени нужно{" "}
                {computed.currentTierRequirement} шагов в карьерных
                характеристиках и навыках.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div className="flex items-center justify-between rounded-[18px] border border-border bg-background/70 px-4 py-3">
                <span>Статус ступени</span>
                <Badge
                  className={
                    computed.isCurrentCareerLevelComplete
                      ? "bg-primary/10 text-primary"
                      : ""
                  }
                >
                  {computed.isCurrentCareerLevelComplete
                    ? "Завершена"
                    : "В работе"}
                </Badge>
              </div>
              {computed.characteristicRequirements.map((requirement) => (
                <RequirementRow
                  key={requirement.label}
                  requirement={requirement}
                />
              ))}
              {computed.skillRequirements.slice(0, 8).map((requirement) => (
                <RequirementRow
                  key={requirement.label}
                  requirement={requirement}
                />
              ))}
              <RequirementRow requirement={computed.talentRequirement} />
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  )
}

function CharacteristicCheckCard({
  characteristic,
  highlighted,
}: {
  characteristic: ComputedSavedCharacter["characteristics"][number]
  highlighted: boolean
}) {
  return (
    <div
      className={cn(
        "rounded-[18px] border border-border bg-background/70 px-3 py-3",
        highlighted && "border-primary/40 bg-primary/5"
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-xs text-muted-foreground uppercase">
            {characteristic.shortLabel}
          </div>
          <div className="mt-0.5 text-sm leading-tight font-medium">
            {characteristic.label}
          </div>
        </div>
        {highlighted ? (
          <span className="mt-1 h-2.5 w-2.5 rounded-full bg-primary/70" />
        ) : null}
      </div>
      <div className="mt-2.5 flex items-end justify-between gap-3">
        <div>
          <div className="text-xs text-muted-foreground">Цель броска</div>
          <div className="text-2xl leading-none font-semibold">
            {characteristic.currentValue}
          </div>
        </div>
        <div className="text-right text-[11px] leading-5 text-muted-foreground">
          База {characteristic.baseValue} · +{characteristic.advance} · Б
          {characteristic.rating}
        </div>
      </div>
    </div>
  )
}

function SkillGroup({
  title,
  description,
  skills,
  availableCareerSkills,
  emptyLabel = "Нет навыков для отображения.",
}: {
  title: string
  description: string
  skills: ComputedSavedCharacter["skills"]
  availableCareerSkills: string[]
  emptyLabel?: string
}) {
  return (
    <div className="space-y-2">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="text-sm font-medium">{title}</div>
          <div className="text-xs text-muted-foreground sm:text-sm">
            {description}
          </div>
        </div>
        <Badge>{skills.length}</Badge>
      </div>

      {skills.length > 0 ? (
        <div className="space-y-1">
          {skills.map((skill) => (
            <SkillRow
              key={skill.name}
              skill={skill}
              highlighted={availableCareerSkills.includes(skill.name)}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-[18px] border border-dashed border-border bg-background/40 px-4 py-4 text-sm text-muted-foreground">
          {emptyLabel}
        </div>
      )}
    </div>
  )
}

function SkillRow({
  skill,
  highlighted,
}: {
  skill: ComputedSavedCharacter["skills"][number]
  highlighted: boolean
}) {
  return (
    <div
      className={cn(
        "rounded-[15px] border border-border bg-background/70 px-3 py-2",
        "grid gap-1.5 sm:grid-cols-[minmax(0,2fr)_minmax(0,0.7fr)_minmax(0,0.45fr)_minmax(0,0.5fr)] sm:items-center",
        highlighted && "border-primary/40 bg-primary/5"
      )}
    >
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <div className="font-medium">{skill.name}</div>
          {highlighted ? (
            <span className="h-2 w-2 rounded-full bg-primary/70" />
          ) : null}
        </div>
      </div>

      <div>
        <div className="text-[11px] text-muted-foreground uppercase">
          Основа
        </div>
        <div className="mt-0.5 text-sm leading-none font-medium">
          {skill.characteristicShortLabel} {skill.characteristicValue}
        </div>
      </div>

      <div>
        <div className="text-[11px] text-muted-foreground uppercase">Шаги</div>
        <div className="mt-0.5 text-lg leading-none font-semibold">
          +{skill.totalAdvance}
        </div>
      </div>

      <div>
        <div className="text-[11px] text-muted-foreground uppercase">Цель</div>
        <div className="mt-0.5 text-xl leading-none font-semibold">
          {skill.rollTarget}
        </div>
      </div>
    </div>
  )
}

function Stat({
  label,
  value,
  compact = false,
}: {
  label: string
  value: string | number
  compact?: boolean
}) {
  return (
    <div
      className={
        compact
          ? "flex items-center justify-between rounded-[18px] border border-border bg-background/70 px-4 py-3"
          : "rounded-[20px] border border-border bg-background/70 px-4 py-3"
      }
    >
      <div className="text-xs text-muted-foreground uppercase">{label}</div>
      <div className="mt-1 font-semibold">{value}</div>
    </div>
  )
}

function TextBlock({ title, value }: { title: string; value: string }) {
  return (
    <div className="rounded-[20px] border border-border bg-background/70 p-4 text-sm leading-7">
      <div className="font-medium">{title}</div>
      <div className="mt-2 whitespace-pre-line text-muted-foreground">
        {value}
      </div>
    </div>
  )
}

function RequirementRow({
  requirement,
}: {
  requirement: ComputedSavedCharacter["talentRequirement"]
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-[18px] border border-border bg-background/70 px-4 py-3">
      <div className="min-w-0">
        <div className="font-medium">{requirement.label}</div>
        <div className="text-xs text-muted-foreground">
          {requirement.current}/{requirement.required}
        </div>
      </div>
      <Badge
        className={requirement.complete ? "bg-primary/10 text-primary" : ""}
      >
        {requirement.complete ? "Готово" : "Нужно"}
      </Badge>
    </div>
  )
}
