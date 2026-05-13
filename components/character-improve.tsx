"use client"

import Link from "next/link"
import { useParams } from "next/navigation"
import * as React from "react"

import { useCharacterCollection } from "@/components/character-provider"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { computeSavedCharacter } from "@/lib/wfrp/engine/progression"
import type { AdvancementOption } from "@/lib/wfrp/types"

export function CharacterImprove() {
  const params = useParams<{ id: string }>()
  const { getCharacter, hydrated, updateCharacter } = useCharacterCollection()
  const character = hydrated ? getCharacter(params.id) : undefined
  const [earnedInput, setEarnedInput] = React.useState("")

  React.useEffect(() => {
    if (character) {
      setEarnedInput(String(character.earnedExperience))
    }
  }, [character])

  if (!hydrated) {
    return (
      <div className="mx-auto flex min-h-svh max-w-3xl items-center px-4 py-10">
        <Card className="w-full">
          <CardContent className="space-y-4 py-10 text-center">
            <div className="text-lg font-semibold">Загружаем прокачку</div>
            <div className="text-sm text-muted-foreground">
              Считаем доступный XP, требования ступени и стоимость улучшений.
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!character) {
    return (
      <div className="mx-auto flex min-h-svh max-w-3xl items-center px-4 py-10">
        <Card className="w-full">
          <CardContent className="space-y-4 py-10 text-center">
            <div className="text-lg font-semibold">Персонаж не найден</div>
            <Button asChild>
              <Link href="/">Вернуться к журналу</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  const activeCharacter = character
  const computed = computeSavedCharacter(activeCharacter)

  function saveEarnedExperience() {
    const value = Number(earnedInput) || 0
    updateCharacter(activeCharacter.id, (current) => ({
      ...current,
      earnedExperience: Math.max(0, value),
    }))
  }

  function buyCharacteristic(id: string) {
    const option = computed.characteristicOptions.find((item) => item.id === id)
    if (!option?.cost || option.cost > computed.availableExperience) return

    updateCharacter(activeCharacter.id, (current) => ({
      ...current,
      postCreation: {
        ...current.postCreation,
        characteristicAdvances: {
          ...current.postCreation.characteristicAdvances,
          [id]:
            (current.postCreation.characteristicAdvances[
              id as keyof typeof current.postCreation.characteristicAdvances
            ] ?? 0) + 1,
        },
      },
    }))
  }

  function buySkill(id: string) {
    const option = computed.skillOptions.find((item) => item.id === id)
    if (!option?.cost || option.cost > computed.availableExperience) return

    updateCharacter(activeCharacter.id, (current) => ({
      ...current,
      postCreation: {
        ...current.postCreation,
        skillAdvances: {
          ...current.postCreation.skillAdvances,
          [id]: (current.postCreation.skillAdvances[id] ?? 0) + 1,
        },
      },
    }))
  }

  function buyTalent(id: string) {
    const option = computed.talentOptions.find((item) => item.id === id)
    if (!option?.cost || option.cost > computed.availableExperience) return

    updateCharacter(activeCharacter.id, (current) => ({
      ...current,
      postCreation: {
        ...current.postCreation,
        talentAdvances: {
          ...current.postCreation.talentAdvances,
          [id]: (current.postCreation.talentAdvances[id] ?? 0) + 1,
        },
      },
    }))
  }

  return (
    <div className="mx-auto flex min-h-svh max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
      <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-3">
          <Badge>Прокачка персонажа</Badge>
          <div>
            <h1 className="font-heading text-3xl font-semibold sm:text-5xl">
              {activeCharacter.draft.finishing.name || "Безымянный герой"}
            </h1>
            <p className="mt-2 text-sm leading-7 text-muted-foreground sm:text-base">
              {computed.currentCareer?.label ?? "-"} -{" "}
              {computed.currentCareerLevelData?.label ?? "-"}
            </p>
          </div>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Button variant="outline" asChild>
            <Link href={`/characters/${activeCharacter.id}`}>
              К листу персонажа
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/">К персонажам</Link>
          </Button>
        </div>
      </header>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Сейчас по прогрессу</CardTitle>
              <CardDescription>
                Сначала обнови полученный XP, затем проверь хватает ли его на
                дальнейшие улучшения.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-4">
                <Info
                  label="Остаток после создания"
                  value={computed.creationExperienceBalance}
                />
                <Info label="Получено XP" value={computed.earnedExperience} />
                <Info
                  label="Улучшения"
                  value={computed.spentPostCreationExperience}
                />
                <Info label="Осталось" value={computed.availableExperience} />
              </div>
              <div className="flex flex-col gap-3 rounded-[20px] border border-border bg-background/70 p-4 sm:flex-row sm:items-center">
                <Input
                  type="number"
                  value={earnedInput}
                  onChange={(event) => setEarnedInput(event.target.value)}
                  className="sm:max-w-44"
                />
                <Button onClick={saveEarnedExperience}>
                  Обновить полученный XP
                </Button>
                <Badge
                  className={
                    computed.isCurrentCareerLevelComplete
                      ? "bg-primary/10 text-primary"
                      : ""
                  }
                >
                  {computed.isCurrentCareerLevelComplete
                    ? "Ступень завершена"
                    : "Ступень не завершена"}
                </Badge>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Что нужно для завершения ступени</CardTitle>
              <CardDescription>
                Это короткий чек-лист. Когда все пункты закрыты, можно увереннее
                считать первую ступень завершённой.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3 md:grid-cols-2">
              {computed.characteristicRequirements.map((item) => (
                <RequirementCard
                  key={item.label}
                  label={item.label}
                  current={item.current}
                  required={item.required}
                  complete={item.complete}
                />
              ))}
              {computed.skillRequirements.slice(0, 8).map((item) => (
                <RequirementCard
                  key={item.label}
                  label={item.label}
                  current={item.current}
                  required={item.required}
                  complete={item.complete}
                />
              ))}
              <RequirementCard
                label={computed.talentRequirement.label}
                current={computed.talentRequirement.current}
                required={computed.talentRequirement.required}
                complete={computed.talentRequirement.complete}
              />
            </CardContent>
          </Card>

          <UpgradeSection
            title="Характеристики"
            description="Сначала смотри на карьерные характеристики: они дешевле и продвигают ступень быстрее. Остальные доступны по x2."
            options={computed.characteristicOptions}
            availableExperience={computed.availableExperience}
            onBuy={buyCharacteristic}
          />

          <UpgradeSection
            title="Навыки"
            description="Обычная цена действует для навыков текущей карьеры. Остальные можно брать сразу, но дороже."
            options={computed.skillOptions}
            availableExperience={computed.availableExperience}
            onBuy={buySkill}
          />

          <UpgradeSection
            title="Таланты"
            description="Для закрытия ступени нужен хотя бы один талант текущей карьеры. Остальные показаны для ориентира."
            options={computed.talentOptions}
            availableExperience={computed.availableExperience}
            onBuy={buyTalent}
          />
        </div>

        <aside className="space-y-6 xl:sticky xl:top-6 xl:self-start">
          <Card>
            <CardHeader>
              <CardTitle>Легенда подсветки</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <Legend label="Карьера" tone="bg-primary/10 text-primary" />
              <Legend
                label="Вне карьеры x2"
                tone="bg-secondary text-secondary-foreground"
              />
              <Legend
                label="Нужен GM"
                tone="bg-destructive/10 text-destructive"
              />
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  )
}

function UpgradeSection({
  title,
  description,
  options,
  availableExperience,
  onBuy,
}: {
  title: string
  description: string
  options: AdvancementOption[]
  availableExperience: number
  onBuy: (id: string) => void
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {options.map((option) => (
          <OptionCard
            key={option.id}
            option={option}
            availableExperience={availableExperience}
            onBuy={onBuy}
          />
        ))}
      </CardContent>
    </Card>
  )
}

function OptionCard({
  option,
  availableExperience,
  onBuy,
}: {
  option: AdvancementOption
  availableExperience: number
  onBuy: (id: string) => void
}) {
  const disabled =
    !option.cost ||
    option.cost > availableExperience ||
    option.availability === "gm-gated"
  const badgeClass =
    option.availability === "available"
      ? "bg-primary/10 text-primary"
      : option.availability === "out-of-career-double-cost"
        ? "bg-secondary text-secondary-foreground"
        : "bg-destructive/10 text-destructive"

  const badgeLabel =
    option.availability === "available"
      ? "Карьера"
      : option.availability === "out-of-career-double-cost"
        ? "Вне карьеры x2"
        : "Нужен GM"

  return (
    <div className="rounded-[20px] border border-border bg-background/70 p-4 text-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="font-medium">{option.label}</div>
          <div className="text-xs text-muted-foreground">
            Сейчас: {option.currentValue}
          </div>
        </div>
        <Badge className={badgeClass}>{badgeLabel}</Badge>
      </div>
      {option.reason ? (
        <p className="mt-3 min-h-10 text-xs leading-5 text-muted-foreground">
          {option.reason}
        </p>
      ) : (
        <div className="mt-3 min-h-10" />
      )}
      <div className="flex items-center justify-between gap-3">
        <div className="font-medium">
          {option.cost ? `${option.cost} XP` : "-"}
        </div>
        <Button size="sm" disabled={disabled} onClick={() => onBuy(option.id)}>
          +1 шаг
        </Button>
      </div>
    </div>
  )
}

function Info({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-[18px] border border-border bg-background/70 px-4 py-3">
      <div className="text-xs text-muted-foreground uppercase">{label}</div>
      <div className="mt-1 text-xl font-semibold">{value}</div>
    </div>
  )
}

function RequirementCard({
  label,
  current,
  required,
  complete,
}: {
  label: string
  current: number
  required: number
  complete: boolean
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-[18px] border border-border bg-background/70 px-4 py-3 text-sm">
      <div className="min-w-0">
        <div className="font-medium">{label}</div>
        <div className="text-xs text-muted-foreground">
          {current}/{required}
        </div>
      </div>
      <Badge className={complete ? "bg-primary/10 text-primary" : ""}>
        {complete ? "Готово" : "Нужно"}
      </Badge>
    </div>
  )
}

function Legend({ label, tone }: { label: string; tone: string }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-[18px] border border-border bg-background/70 px-4 py-3">
      <span>{label}</span>
      <Badge className={tone}>{label}</Badge>
    </div>
  )
}
