"use client"

import Link from "next/link"
import * as React from "react"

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
import { Textarea } from "@/components/ui/textarea"
import {
  BACKSTORY_QUESTIONS,
  MOTIVATION_EXAMPLES,
  PARTY_PROMPTS,
} from "@/lib/wfrp/data/flavor"
import { CHARACTERISTICS, SPECIES_LIST } from "@/lib/wfrp/data/species"
import { SPECIES_OPTIONS } from "@/lib/wfrp/data/species-options"
import {
  CAREER_CLASSES,
  CAREER_LIST,
  CAREERS,
} from "@/lib/wfrp/data/careers-index"
import { CAREER_FIRST_LEVELS } from "@/lib/wfrp/data/career-first-levels"
import { getCharacteristicAllocationRemaining } from "@/lib/wfrp/engine/derived"
import { useCharacterBuilder } from "@/hooks/use-character-builder"
import type { CharacterDraft } from "@/lib/wfrp/types"
import { BUILDER_STEPS } from "@/lib/wfrp/types"
import { cn } from "@/lib/utils"

function PillButton({
  active,
  children,
  className,
  ...props
}: React.ComponentProps<"button"> & { active?: boolean }) {
  return (
    <button
      className={cn(
        "rounded-full border px-4 py-2 text-sm transition",
        active
          ? "border-primary bg-primary text-primary-foreground"
          : "border-border bg-background/70 text-muted-foreground hover:border-primary/40 hover:text-foreground",
        className
      )}
      {...props}
    >
      {children}
    </button>
  )
}

function NumberField({
  label,
  value,
  min = 0,
  max,
  onChange,
  suffix,
}: {
  label: string
  value: number
  min?: number
  max?: number
  onChange: (value: number) => void
  suffix?: string
}) {
  return (
    <label className="flex flex-col gap-3 rounded-[22px] border border-border bg-background/70 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
      <div className="min-w-0">
        <div className="font-medium">{label}</div>
        {suffix ? (
          <div className="text-xs text-muted-foreground">{suffix}</div>
        ) : null}
      </div>
      <Input
        type="number"
        min={min}
        max={max}
        value={value}
        onChange={(event) => onChange(Number(event.target.value) || 0)}
        className="h-10 w-full rounded-2xl text-right sm:w-24"
      />
    </label>
  )
}

function SummaryRow({
  label,
  value,
  className,
}: {
  label: string
  value: React.ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-3",
        className
      )}
    >
      <span className="text-muted-foreground">{label}</span>
      <span className="min-w-0 text-left font-medium break-words sm:text-right">
        {value}
      </span>
    </div>
  )
}

function SectionTitle({
  title,
  description,
  action,
}: {
  title: string
  description?: React.ReactNode
  action?: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0">
        <div className="font-heading text-lg font-semibold">{title}</div>
        {description ? (
          <p className="text-sm text-muted-foreground">{description}</p>
        ) : null}
      </div>
      {action ? <div className="sm:shrink-0">{action}</div> : null}
    </div>
  )
}

function DraftToolsCard({ onReset }: { onReset: () => void }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Черновик</CardTitle>
        <CardDescription>
          Вторичные действия спрятаны здесь, чтобы не мешать основному flow.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <details className="rounded-[22px] border border-border bg-background/70 p-4 text-sm">
          <summary className="cursor-pointer list-none font-medium text-muted-foreground">
            Сервисные действия
          </summary>
          <div className="mt-3 space-y-3 text-muted-foreground">
            <p>
              Полный сброс удалит текущий черновик и вернет тебя к началу
              создания.
            </p>
            <Button variant="destructive" size="sm" onClick={onReset}>
              Сбросить черновик
            </Button>
          </div>
        </details>
      </CardContent>
    </Card>
  )
}

type BuilderShellProps = {
  initialDraft?: CharacterDraft
  onDraftChange?: (draft: CharacterDraft) => void
  onCreateCharacter?: (draft: CharacterDraft) => void
  listHref?: string
}

export function BuilderShell({
  initialDraft,
  onDraftChange,
  onCreateCharacter,
  listHref,
}: BuilderShellProps) {
  const {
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
  } = useCharacterBuilder({ initialDraft, onDraftChange })

  const allocationRemaining = getCharacteristicAllocationRemaining(draft)
  const careerOptions = draft.meta.randomCareerOptions
    .map((careerId) => CAREERS[careerId])
    .filter((career) => Boolean(career))

  const activeStepIndex = BUILDER_STEPS.indexOf(draft.meta.step)
  const canGoBack = activeStepIndex > 0
  const canGoForward = activeStepIndex < BUILDER_STEPS.length - 1
  const currentStepStatus = computed.stepStatuses[activeStepIndex]
  const firstIncompleteStepIndex = computed.stepStatuses.findIndex(
    (step) => !step.complete
  )
  const maxUnlockedStepIndex =
    firstIncompleteStepIndex === -1
      ? BUILDER_STEPS.length - 1
      : Math.min(BUILDER_STEPS.length - 1, firstIncompleteStepIndex + 1)
  const speciesOptions = draft.speciesId
    ? SPECIES_OPTIONS[draft.speciesId]
    : null
  const careerLevel = draft.careerId
    ? CAREER_FIRST_LEVELS[draft.careerId]
    : null
  const availableCareers = draft.speciesId
    ? CAREER_LIST.filter((career) =>
        career.availableTo.includes(draft.speciesId!)
      )
    : []
  const completedStepsCount = computed.stepStatuses.filter(
    (step) => step.complete
  ).length

  const starterCharacteristicAdvanceTotal = Object.values(
    draft.careerChoices.characteristicAdvances
  ).reduce((sum, value) => sum + (value ?? 0), 0)
  const careerSkillAdvanceTotal = Object.values(
    draft.careerChoices.skillAdvances
  ).reduce((sum, value) => sum + value, 0)

  function goToRelativeStep(offset: -1 | 1) {
    const nextIndex = Math.min(
      BUILDER_STEPS.length - 1,
      Math.max(0, activeStepIndex + offset)
    )
    setStep(BUILDER_STEPS[nextIndex])
  }

  function handleCareerRoll(mode: "single" | "triple") {
    chooseRandomCareer(mode)
  }

  function renderSpeciesStep() {
    return (
      <Card>
        <CardHeader>
          <CardTitle>1. Народ</CardTitle>
          <CardDescription>
            Выбери народ вручную или доверься броску `1d100`, чтобы получить +20
            XP.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="flex flex-wrap gap-3">
            <Button onClick={chooseRandomSpecies}>Случайный народ</Button>
            {draft.meta.acceptedRandomSpecies ? (
              <Badge className="bg-primary/10 text-primary">
                +20 XP за волю случая
              </Badge>
            ) : null}
          </div>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {SPECIES_LIST.map((species) => {
              const active = draft.speciesId === species.id
              return (
                <button
                  key={species.id}
                  type="button"
                  onClick={() => setSpecies(species.id, false)}
                  className={cn(
                    "rounded-[24px] border p-5 text-left transition",
                    active
                      ? "border-primary bg-primary/10 shadow-[0_0_0_1px_var(--color-primary)]"
                      : "border-border bg-background/70 hover:border-primary/40 hover:bg-background"
                  )}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <div className="font-heading text-lg font-semibold">
                        {species.label}
                      </div>
                      <div className="text-xs tracking-[0.18em] text-muted-foreground uppercase">
                        {species.subtitle}
                      </div>
                    </div>
                    <Badge>Ск {species.movement}</Badge>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-muted-foreground">
                    {species.description}
                  </p>
                </button>
              )
            })}
          </div>
        </CardContent>
      </Card>
    )
  }

  function renderCareerStep() {
    return (
      <Card>
        <CardHeader>
          <CardTitle>2. Класс и карьера</CardTitle>
          <CardDescription>
            Можно выбрать карьеру вручную, взять один случайный результат за +50
            XP или три варианта за +25 XP.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          {!draft.speciesId ? (
            <div className="rounded-[24px] border border-dashed border-border px-5 py-8 text-sm text-muted-foreground">
              Сначала определи народ, чтобы увидеть список доступных карьер.
            </div>
          ) : (
            <>
              <div className="flex flex-wrap gap-3">
                <Button onClick={() => handleCareerRoll("single")}>
                  1 случайная карьера
                </Button>
                <Button
                  variant="outline"
                  onClick={() => handleCareerRoll("triple")}
                >
                  3 случайных варианта
                </Button>
                {draft.meta.careerRollMode === "single" ? (
                  <Badge className="bg-primary/10 text-primary">
                    +50 XP за случайную карьеру
                  </Badge>
                ) : null}
                {draft.meta.careerRollMode === "triple" ? (
                  <Badge className="bg-primary/10 text-primary">
                    +25 XP за выбор из трёх
                  </Badge>
                ) : null}
              </div>

              {careerOptions.length > 1 ? (
                <div className="rounded-[24px] border border-border bg-background/70 p-4">
                  <div className="mb-3 text-xs tracking-[0.18em] text-muted-foreground uppercase">
                    Случайные варианты
                  </div>
                  <div className="grid gap-3 md:grid-cols-3">
                    {careerOptions.map((career) => (
                      <button
                        key={career.id}
                        type="button"
                        onClick={() => setCareer(career.id, "triple")}
                        className={cn(
                          "rounded-[20px] border p-4 text-left transition",
                          draft.careerId === career.id
                            ? "border-primary bg-primary/10"
                            : "border-border hover:border-primary/40"
                        )}
                      >
                        <div className="font-medium">{career.label}</div>
                        <div className="mt-2 text-sm text-muted-foreground">
                          {career.description}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}

              {Object.values(CAREER_CLASSES).map((careerClass) => {
                const careers = availableCareers.filter(
                  (career) => career.classId === careerClass.id
                )
                if (!careers.length) return null

                return (
                  <div key={careerClass.id} className="space-y-3">
                    <div>
                      <div className="font-heading text-xl font-semibold">
                        {careerClass.label}
                      </div>
                      <p className="text-sm leading-6 text-muted-foreground">
                        {careerClass.description}
                      </p>
                    </div>
                    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                      {careers.map((career) => {
                        const active = draft.careerId === career.id
                        const level = CAREER_FIRST_LEVELS[career.id]
                        return (
                          <button
                            key={career.id}
                            type="button"
                            onClick={() => setCareer(career.id)}
                            className={cn(
                              "rounded-[22px] border p-4 text-left transition",
                              active
                                ? "border-primary bg-primary/10"
                                : "border-border bg-background/70 hover:border-primary/40"
                            )}
                          >
                            <div className="font-medium">{career.label}</div>
                            <p className="mt-2 text-sm leading-6 text-muted-foreground">
                              {career.description}
                            </p>
                            <div className="mt-3 flex flex-wrap gap-2 text-xs">
                              <Badge>{level.label}</Badge>
                              <Badge>
                                {level.statusTier} {level.statusStanding}
                              </Badge>
                            </div>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
            </>
          )}
        </CardContent>
      </Card>
    )
  }

  function renderCharacteristicsStep() {
    return (
      <Card>
        <CardHeader>
          <CardTitle>3. Характеристики</CardTitle>
          <CardDescription>
            Поддержаны три режима: чистые броски, перестановка бросков и ручное
            распределение 100 очков.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="flex flex-wrap gap-2">
            {[
              { id: "rolled", label: "Чистые броски" },
              { id: "reordered", label: "Перестановка бросков" },
              { id: "allocated", label: "100 очков вручную" },
            ].map((mode) => (
              <PillButton
                key={mode.id}
                active={draft.characteristics.method === mode.id}
                onClick={() =>
                  setGenerationMethod(
                    mode.id as typeof draft.characteristics.method
                  )
                }
              >
                {mode.label}
              </PillButton>
            ))}
            <Button variant="outline" onClick={rerollCharacteristics}>
              Перегенерировать
            </Button>
          </div>

          {draft.characteristics.method !== "allocated" ? (
            <div className="rounded-[24px] border border-border bg-background/60 p-4">
              <div className="text-xs tracking-[0.18em] text-muted-foreground uppercase">
                Броски 2d10
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {draft.characteristics.rolledValues.map((value, index) => (
                  <div
                    key={`${value}-${index}`}
                    className="rounded-full border border-border bg-secondary/70 px-3 py-1.5 text-sm"
                  >
                    {value}
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          <div className="grid gap-3 md:grid-cols-2">
            {CHARACTERISTICS.map((characteristic) => (
              <NumberField
                key={characteristic.id}
                label={characteristic.label}
                suffix={characteristic.shortLabel}
                min={draft.characteristics.method === "allocated" ? 4 : 2}
                max={draft.characteristics.method === "allocated" ? 18 : 20}
                value={draft.characteristics.assignedValues[characteristic.id]}
                onChange={(value) => setAssignedRoll(characteristic.id, value)}
              />
            ))}
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-[24px] border border-border bg-background/70 p-4">
              <div className="text-xs tracking-[0.18em] text-muted-foreground uppercase">
                Дополнительные пункты судьбы и упорства
              </div>
              <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="text-sm text-muted-foreground">
                  Вложить в судьбу:{" "}
                  <span className="font-medium text-foreground">
                    {draft.characteristics.extraPointsToFate}
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={computed.species?.extraPoints ?? 0}
                  value={draft.characteristics.extraPointsToFate}
                  onChange={(event) =>
                    setExtraPointsToFate(Number(event.target.value))
                  }
                  className="w-full accent-[var(--color-primary)] sm:w-36"
                />
              </div>
            </div>
            <div className="rounded-[24px] border border-border bg-background/70 p-4 text-sm leading-7 text-muted-foreground">
              {draft.characteristics.method === "allocated"
                ? `Осталось распределить ${allocationRemaining} очков. На каждую характеристику можно дать от 4 до 18.`
                : "Базовые значения уже учитывают народные модификаторы. Если оставишь вариант целиком случайным, получишь бонусный XP."}
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  function renderSkillsTalentsStep() {
    if (!speciesOptions || !careerLevel) {
      return (
        <Card>
          <CardHeader>
            <CardTitle>4. Навыки и таланты</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Сначала выбери народ и карьеру.
          </CardContent>
        </Card>
      )
    }

    return (
      <Card>
        <CardHeader>
          <CardTitle>4. Навыки и таланты</CardTitle>
          <CardDescription>
            Этот шаг объединяет народные выборы, стартовые карьерные
            характеристики, 40 шагов развития навыков и первый карьерный талант.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          <section className="space-y-4">
            <SectionTitle
              title="Народные навыки"
              description="Выбери 3 навыка по +5 и 3 навыка по +3."
            />
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {speciesOptions.skills.map((skill) => {
                const isPlusFive = draft.speciesChoices.plusFive.includes(skill)
                const isPlusThree =
                  draft.speciesChoices.plusThree.includes(skill)
                return (
                  <div
                    key={skill}
                    className="rounded-[22px] border border-border bg-background/70 p-4"
                  >
                    <div className="font-medium">{skill}</div>
                    <div className="mt-3 flex gap-2">
                      <PillButton
                        active={isPlusFive}
                        onClick={() => toggleSpeciesSkill(skill, "plusFive")}
                      >
                        +5
                      </PillButton>
                      <PillButton
                        active={isPlusThree}
                        onClick={() => toggleSpeciesSkill(skill, "plusThree")}
                      >
                        +3
                      </PillButton>
                    </div>
                  </div>
                )
              })}
            </div>
          </section>

          <section className="space-y-4">
            <SectionTitle
              title="Народные таланты"
              description="Обязательные таланты уже добавлены; альтернативные можно переключать."
              action={
                speciesOptions.randomTalentCount ? (
                  <Button
                    variant="outline"
                    onClick={rerollSpeciesTalents}
                    className="w-full sm:w-auto"
                  >
                    Перебросить случайные таланты
                  </Button>
                ) : null
              }
            />
            <div className="grid gap-4 md:grid-cols-2">
              {speciesOptions.talentChoices.map((choice, index) => (
                <div
                  key={choice.join("-")}
                  className="rounded-[22px] border border-border bg-background/70 p-4"
                >
                  <div className="mb-3 text-sm text-muted-foreground">
                    Выбор {index + 1}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {choice.map((talent) => (
                      <PillButton
                        key={talent}
                        active={draft.speciesChoices.selectedTalents.includes(
                          talent
                        )}
                        onClick={() => setSpeciesTalentChoice(index, talent)}
                      >
                        {talent}
                      </PillButton>
                    ))}
                  </div>
                </div>
              ))}
              <div className="rounded-[22px] border border-border bg-background/70 p-4">
                <div className="text-sm text-muted-foreground">
                  Все активные таланты народа
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {draft.speciesChoices.selectedTalents.map((talent) => (
                    <Badge key={talent}>{talent}</Badge>
                  ))}
                  {draft.speciesChoices.randomTalents.map((talent) => (
                    <Badge key={talent} className="bg-primary/10 text-primary">
                      {talent}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          </section>

          <section className="space-y-4">
            <SectionTitle
              title="Карьерные характеристики"
              description="Выбери любые 3 характеристики и распредели между ними 5 стартовых шагов развития."
            />
            <div className="flex flex-wrap gap-2">
              {CHARACTERISTICS.map((characteristic) => (
                <PillButton
                  key={characteristic.id}
                  active={draft.careerChoices.selectedCharacteristics.includes(
                    characteristic.id
                  )}
                  onClick={() => toggleCareerCharacteristic(characteristic.id)}
                >
                  {characteristic.shortLabel}
                </PillButton>
              ))}
            </div>
            <div className="grid gap-3 md:grid-cols-3">
              {draft.careerChoices.selectedCharacteristics.map(
                (characteristicId) => {
                  const characteristic = CHARACTERISTICS.find(
                    (item) => item.id === characteristicId
                  )
                  return characteristic ? (
                    <NumberField
                      key={characteristic.id}
                      label={characteristic.label}
                      value={
                        draft.careerChoices.characteristicAdvances[
                          characteristic.id
                        ] ?? 0
                      }
                      onChange={(value) =>
                        setCareerCharacteristicAdvance(characteristic.id, value)
                      }
                      suffix="Стартовые шаги развития"
                    />
                  ) : null
                }
              )}
            </div>
            <div className="text-sm text-muted-foreground">
              Распределено {starterCharacteristicAdvanceTotal} из 5.
            </div>
          </section>

          <section className="space-y-4">
            <SectionTitle
              title="Карьерные навыки"
              description={
                <>
                  Первая ступень `{careerLevel.label}` даёт{" "}
                  {careerLevel.skills.length} навыков. Распредели 40 шагов, не
                  больше 10 на один навык.
                </>
              }
            />
            <div className="grid gap-3 md:grid-cols-2">
              {careerLevel.skills.map((skill) => (
                <NumberField
                  key={skill}
                  label={skill}
                  value={draft.careerChoices.skillAdvances[skill] ?? 0}
                  min={0}
                  max={10}
                  onChange={(value) => setCareerSkillAdvance(skill, value)}
                />
              ))}
            </div>
            <div className="text-sm text-muted-foreground">
              Распределено {careerSkillAdvanceTotal} из 40.
            </div>
          </section>

          <section className="space-y-4">
            <SectionTitle
              title="Карьерный талант"
              description="На старте ты получаешь 1 шаг развития в одном таланте текущей ступени."
            />
            <div className="flex flex-wrap gap-2">
              {careerLevel.talents.map((talent) => (
                <PillButton
                  key={talent}
                  active={draft.careerChoices.selectedTalent === talent}
                  onClick={() => setCareerTalent(talent)}
                >
                  {talent}
                </PillButton>
              ))}
            </div>
          </section>
        </CardContent>
      </Card>
    )
  }

  function renderEquipmentStep() {
    return (
      <Card>
        <CardHeader>
          <CardTitle>5. Имущество</CardTitle>
          <CardDescription>
            Стартовое имущество собирается из класса, первой ступени карьеры и
            статусного богатства.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-[24px] border border-border bg-background/70 p-4">
              <div className="text-xs tracking-[0.18em] text-muted-foreground uppercase">
                За класс
              </div>
              <ul className="mt-3 space-y-2 text-sm leading-6">
                {draft.equipment.classItems.map((item) => (
                  <li key={item}>- {item}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-[24px] border border-border bg-background/70 p-4">
              <div className="text-xs tracking-[0.18em] text-muted-foreground uppercase">
                За карьеру
              </div>
              <ul className="mt-3 space-y-2 text-sm leading-6">
                {draft.equipment.careerItems.map((item) => (
                  <li key={item}>- {item}</li>
                ))}
              </ul>
            </div>
          </div>
          <div className="rounded-[24px] border border-border bg-background/70 p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="text-xs tracking-[0.18em] text-muted-foreground uppercase">
                  Стартовое богатство
                </div>
                <div className="mt-2 text-lg font-semibold">
                  {computed.equipment.wealth?.label ?? "Ещё не рассчитано"}
                </div>
              </div>
              <Button
                variant="outline"
                onClick={rerollWealth}
                className="w-full sm:w-auto"
              >
                Перебросить богатство
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  function renderFinishingStep() {
    return (
      <Card>
        <CardHeader>
          <CardTitle>6. Последние штрихи</CardTitle>
          <CardDescription>
            Имя, внешний облик, особенность характера и личные амбиции завершают
            основу персонажа.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Input
              value={draft.finishing.name}
              onChange={(event) =>
                setFinishingField("name", event.target.value)
              }
              placeholder="Имя персонажа"
            />
            <Input
              value={draft.finishing.age}
              onChange={(event) => setFinishingField("age", event.target.value)}
              placeholder="Возраст"
            />
            <Input
              value={draft.finishing.height}
              onChange={(event) =>
                setFinishingField("height", event.target.value)
              }
              placeholder="Рост"
            />
            <Input
              value={draft.finishing.hair}
              onChange={(event) =>
                setFinishingField("hair", event.target.value)
              }
              placeholder="Цвет волос"
            />
            <Input
              value={draft.finishing.eyes}
              onChange={(event) =>
                setFinishingField("eyes", event.target.value)
              }
              placeholder="Цвет глаз"
            />
            <Input
              value={draft.finishing.quirk}
              onChange={(event) =>
                setFinishingField("quirk", event.target.value)
              }
              placeholder="Психическая особенность"
            />
          </div>
          <Textarea
            value={draft.finishing.motivation}
            onChange={(event) =>
              setFinishingField("motivation", event.target.value)
            }
            placeholder={`Мотивация. Примеры: ${MOTIVATION_EXAMPLES.join(", ")}`}
          />
          <div className="grid gap-4 md:grid-cols-2">
            <Textarea
              value={draft.finishing.shortAmbition}
              onChange={(event) =>
                setFinishingField("shortAmbition", event.target.value)
              }
              placeholder="Краткосрочная амбиция"
              className="min-h-24"
            />
            <Textarea
              value={draft.finishing.longAmbition}
              onChange={(event) =>
                setFinishingField("longAmbition", event.target.value)
              }
              placeholder="Долгосрочная амбиция"
              className="min-h-24"
            />
          </div>
        </CardContent>
      </Card>
    )
  }

  function renderPartyStep() {
    return (
      <Card>
        <CardHeader>
          <CardTitle>7. Команда</CardTitle>
          <CardDescription>
            Свяжи персонажа с отрядом и опиши командные амбиции.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {PARTY_PROMPTS.map((prompt, index) => {
            const field = (
              ["connection", "role", "shortAmbition", "longAmbition"] as const
            )[index]
            return (
              <div key={prompt} className="space-y-2">
                <div className="text-sm font-medium">{prompt}</div>
                <Textarea
                  value={draft.party[field]}
                  onChange={(event) => setPartyField(field, event.target.value)}
                  className="min-h-24"
                />
              </div>
            )
          })}
        </CardContent>
      </Card>
    )
  }

  function renderBackstoryStep() {
    return (
      <Card>
        <CardHeader>
          <CardTitle>8. Оживляем персонажа</CardTitle>
          <CardDescription>
            Ответь на десять вопросов из книги, чтобы сплести биографию
            персонажа и группы.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          {BACKSTORY_QUESTIONS.map((question) => (
            <div key={question} className="space-y-2">
              <div className="font-medium">{question}</div>
              <Textarea
                value={draft.backstory[question] ?? ""}
                onChange={(event) =>
                  setBackstoryAnswer(question, event.target.value)
                }
              />
            </div>
          ))}
        </CardContent>
      </Card>
    )
  }

  function renderDevelopmentStep() {
    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>9. Развитие</CardTitle>
            <CardDescription>
              Потрать бонусный XP, полученный во время создания, на доступные
              характеристики, навыки и таланты текущей ступени.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid gap-4 md:grid-cols-3">
              <div className="rounded-[22px] border border-border bg-background/70 p-4 text-sm">
                <div className="text-muted-foreground">Получено XP</div>
                <div className="mt-1 text-2xl font-semibold">
                  {computed.extraExperience}
                </div>
              </div>
              <div className="rounded-[22px] border border-border bg-background/70 p-4 text-sm">
                <div className="text-muted-foreground">Потрачено XP</div>
                <div className="mt-1 text-2xl font-semibold">
                  {computed.spentExperience}
                </div>
              </div>
              <div className="rounded-[22px] border border-border bg-background/70 p-4 text-sm">
                <div className="text-muted-foreground">Осталось XP</div>
                <div
                  className={cn(
                    "mt-1 text-2xl font-semibold",
                    computed.availableExperience < 0 ? "text-destructive" : ""
                  )}
                >
                  {computed.availableExperience}
                </div>
              </div>
            </div>

            <section className="space-y-4">
              <SectionTitle title="Характеристики текущей карьеры" />
              <div className="grid gap-3 md:grid-cols-3">
                {computed.availableCareerCharacteristics.map(
                  (characteristicId) => {
                    const characteristic = CHARACTERISTICS.find(
                      (item) => item.id === characteristicId
                    )
                    return characteristic ? (
                      <NumberField
                        key={characteristic.id}
                        label={characteristic.label}
                        value={
                          draft.development.characteristicAdvances[
                            characteristic.id
                          ] ?? 0
                        }
                        onChange={(value) =>
                          setDevelopmentCharacteristicAdvance(
                            characteristic.id,
                            value
                          )
                        }
                        suffix="XP-шаги после создания"
                      />
                    ) : null
                  }
                )}
              </div>
            </section>

            <section className="space-y-4">
              <SectionTitle title="Навыки текущей ступени" />
              <div className="grid gap-3 md:grid-cols-2">
                {(careerLevel?.skills ?? []).map((skill) => (
                  <NumberField
                    key={skill}
                    label={skill}
                    value={draft.development.skillAdvances[skill] ?? 0}
                    onChange={(value) =>
                      setDevelopmentSkillAdvance(skill, value)
                    }
                  />
                ))}
              </div>
            </section>

            <section className="space-y-4">
              <SectionTitle title="Таланты текущей ступени" />
              <div className="grid gap-3 md:grid-cols-2">
                {(careerLevel?.talents ?? []).map((talent) => (
                  <NumberField
                    key={talent}
                    label={talent}
                    value={draft.development.talentAdvances[talent] ?? 0}
                    onChange={(value) =>
                      setDevelopmentTalentAdvance(talent, value)
                    }
                  />
                ))}
              </div>
            </section>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Итоговый лист персонажа</CardTitle>
            <CardDescription>
              Финальная сводка по всем шагам создания на текущий момент.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <div>
                <div className="text-xs tracking-[0.16em] text-muted-foreground uppercase">
                  Имя
                </div>
                <div className="mt-1 font-medium">
                  {draft.finishing.name || "Безымянный герой"}
                </div>
              </div>
              <div>
                <div className="text-xs tracking-[0.16em] text-muted-foreground uppercase">
                  Народ
                </div>
                <div className="mt-1 font-medium">
                  {computed.species?.label ?? "-"}
                </div>
              </div>
              <div>
                <div className="text-xs tracking-[0.16em] text-muted-foreground uppercase">
                  Карьера
                </div>
                <div className="mt-1 font-medium">
                  {computed.careerFirstLevel?.label ??
                    computed.career?.label ??
                    "-"}
                </div>
              </div>
              <div>
                <div className="text-xs tracking-[0.16em] text-muted-foreground uppercase">
                  Статус
                </div>
                <div className="mt-1 font-medium">
                  {computed.careerFirstLevel
                    ? `${computed.careerFirstLevel.statusTier} ${computed.careerFirstLevel.statusStanding}`
                    : "-"}
                </div>
              </div>
            </div>

            <div>
              <div className="mb-3 text-xs tracking-[0.18em] text-muted-foreground uppercase">
                Характеристики
              </div>
              <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
                {computed.characteristics.map((characteristic) => (
                  <div
                    key={characteristic.id}
                    className="rounded-[20px] border border-border bg-background/70 px-4 py-3"
                  >
                    <div className="text-xs tracking-[0.16em] text-muted-foreground uppercase">
                      {characteristic.shortLabel}
                    </div>
                    <div className="mt-1 text-xl font-semibold">
                      {characteristic.currentValue}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Развитие {characteristic.advance}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <div>
                <div className="mb-3 text-xs tracking-[0.18em] text-muted-foreground uppercase">
                  Навыки
                </div>
                <div className="space-y-2 text-sm leading-6">
                  {computed.skills.map((skill) => (
                    <div
                      key={skill.name}
                      className="rounded-[18px] border border-border bg-background/70 px-4 py-3"
                    >
                      <div className="font-medium">{skill.name}</div>
                      <div className="break-words text-muted-foreground">
                        Народ {skill.speciesAdvance} / Карьера{" "}
                        {skill.careerAdvance} / XP {skill.developmentAdvance} /
                        Итого {skill.totalAdvance}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <div className="mb-3 text-xs tracking-[0.18em] text-muted-foreground uppercase">
                  Таланты и имущество
                </div>
                <div className="space-y-2 text-sm leading-6">
                  {computed.talents.map((talent) => (
                    <div
                      key={talent.name}
                      className="rounded-[18px] border border-border bg-background/70 px-4 py-3"
                    >
                      <div className="font-medium">{talent.name}</div>
                      <div className="break-words text-muted-foreground">
                        Уровень {talent.level} · {talent.source}
                      </div>
                    </div>
                  ))}
                  <div className="rounded-[18px] border border-border bg-background/70 px-4 py-3">
                    <div className="font-medium">Богатство</div>
                    <div className="text-muted-foreground">
                      {computed.equipment.wealth?.label ?? "-"}
                    </div>
                  </div>
                  <div className="rounded-[18px] border border-border bg-background/70 px-4 py-3">
                    <div className="font-medium">Имущество</div>
                    <div className="break-words text-muted-foreground">
                      {computed.equipment.items.join(", ") || "-"}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-[20px] border border-border bg-background/70 p-4 text-sm leading-7">
                <div className="font-medium">Мотивация и амбиции</div>
                <div className="mt-2 text-muted-foreground">
                  {draft.finishing.motivation || "-"}
                </div>
                <div className="mt-3 text-muted-foreground">
                  Краткосрочная: {draft.finishing.shortAmbition || "-"}
                </div>
                <div className="text-muted-foreground">
                  Долгосрочная: {draft.finishing.longAmbition || "-"}
                </div>
              </div>
              <div className="rounded-[20px] border border-border bg-background/70 p-4 text-sm leading-7">
                <div className="font-medium">Команда</div>
                <div className="mt-2 text-muted-foreground">
                  {draft.party.connection || "-"}
                </div>
                <div className="mt-3 text-muted-foreground">
                  Роль: {draft.party.role || "-"}
                </div>
                <div className="text-muted-foreground">
                  Командная цель: {draft.party.shortAmbition || "-"}
                </div>
              </div>
            </div>

            {onCreateCharacter ? (
              <div className="flex flex-col gap-3 rounded-[20px] border border-primary/30 bg-primary/5 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="font-medium">Персонаж готов к сохранению</div>
                  <div className="text-sm text-muted-foreground">
                    Сохрани героя в журнале персонажей и продолжай прокачку на
                    отдельной странице.
                  </div>
                </div>
                <Button
                  onClick={() => onCreateCharacter(draft)}
                  className="w-full sm:w-auto"
                >
                  Создать персонажа
                </Button>
              </div>
            ) : null}
          </CardContent>
        </Card>
      </div>
    )
  }

  function renderCurrentStep() {
    switch (draft.meta.step) {
      case "species":
        return renderSpeciesStep()
      case "career":
        return renderCareerStep()
      case "characteristics":
        return renderCharacteristicsStep()
      case "skills-talents":
        return renderSkillsTalentsStep()
      case "equipment":
        return renderEquipmentStep()
      case "finishing":
        return renderFinishingStep()
      case "party":
        return renderPartyStep()
      case "backstory":
        return renderBackstoryStep()
      case "development":
        return renderDevelopmentStep()
      default:
        return null
    }
  }

  function renderDesktopSummaryCard() {
    return (
      <Card className="hidden overflow-hidden lg:block">
        <CardHeader className="border-b border-border/70 bg-background/70">
          <CardTitle>Лист персонажа</CardTitle>
          <CardDescription>
            Сводка по текущему черновику с XP, статусом и прогрессом по шагам.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6 py-6">
          <div className="grid gap-3 rounded-[24px] border border-border bg-background/70 p-4 text-sm">
            <SummaryRow
              label="Имя"
              value={draft.finishing.name || "Безымянный"}
            />
            <SummaryRow
              label="Народ"
              value={computed.species?.label ?? "Не выбран"}
            />
            <SummaryRow
              label="Карьера"
              value={
                computed.careerFirstLevel?.label ??
                computed.career?.label ??
                "Не выбрана"
              }
            />
            <SummaryRow
              label="Класс"
              value={computed.careerClass?.label ?? "-"}
            />
            <SummaryRow
              label="Статус"
              value={
                computed.careerFirstLevel
                  ? `${computed.careerFirstLevel.statusTier} ${computed.careerFirstLevel.statusStanding}`
                  : "-"
              }
            />
          </div>

          <div>
            <div className="mb-3 text-xs tracking-[0.18em] text-muted-foreground uppercase">
              Параметры
            </div>
            <div className="grid grid-cols-2 gap-3">
              {computed.characteristics.map((characteristic) => (
                <div
                  key={characteristic.id}
                  className="rounded-[20px] border border-border bg-background/70 px-4 py-3"
                >
                  <div className="text-xs tracking-[0.16em] text-muted-foreground uppercase">
                    {characteristic.shortLabel}
                  </div>
                  <div className="mt-1 text-xl font-semibold">
                    {characteristic.currentValue}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Рейтинг {characteristic.rating}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-3 rounded-[24px] border border-border bg-background/70 p-4 text-sm">
            <SummaryRow label="Здоровье" value={computed.wounds} />
            <SummaryRow label="Скорость" value={computed.movement} />
            <SummaryRow
              label="Судьба / Удача"
              value={`${computed.fate} / ${computed.fortune}`}
            />
            <SummaryRow
              label="Упорство / Решимость"
              value={`${computed.resilience} / ${computed.resolve}`}
            />
            <SummaryRow label="Бонусный XP" value={computed.extraExperience} />
            <SummaryRow
              label="Осталось XP"
              value={computed.availableExperience}
              className={
                computed.availableExperience < 0 ? "text-destructive" : ""
              }
            />
          </div>

          <div>
            <div className="mb-3 text-xs tracking-[0.18em] text-muted-foreground uppercase">
              Прогресс
            </div>
            <div className="space-y-2">
              {computed.stepStatuses.map((step) => (
                <div
                  key={step.id}
                  className="flex items-center justify-between gap-3 rounded-[18px] border border-border bg-background/70 px-4 py-3 text-sm"
                >
                  <span className="min-w-0 break-words">{step.label}</span>
                  <Badge
                    className={
                      step.complete ? "bg-primary/10 text-primary" : ""
                    }
                  >
                    {step.complete ? "Готово" : "В работе"}
                  </Badge>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  function renderMobileSummaryCard() {
    return (
      <Card className="overflow-hidden lg:hidden">
        <CardHeader className="gap-4 border-b border-border/70 bg-background/70">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-2">
              <Badge>Полевой лист</Badge>
              <div>
                <CardTitle className="text-lg">
                  {draft.finishing.name || "Безымянный герой"}
                </CardTitle>
                <CardDescription className="mt-1">
                  {computed.species?.label ?? "Народ не выбран"}
                  {computed.careerFirstLevel?.label || computed.career?.label
                    ? ` - ${computed.careerFirstLevel?.label ?? computed.career?.label}`
                    : ""}
                </CardDescription>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 text-sm sm:min-w-44">
              <div className="rounded-[18px] border border-border bg-background/70 px-3 py-2">
                <div className="text-xs tracking-[0.14em] text-muted-foreground uppercase">
                  Шаг
                </div>
                <div className="mt-1 font-semibold">
                  {activeStepIndex + 1}/{BUILDER_STEPS.length}
                </div>
              </div>
              <div className="rounded-[18px] border border-border bg-background/70 px-3 py-2">
                <div className="text-xs tracking-[0.14em] text-muted-foreground uppercase">
                  XP
                </div>
                <div className="mt-1 font-semibold">
                  {computed.availableExperience}
                </div>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div className="rounded-[18px] border border-border bg-background/70 px-3 py-2">
              <div className="text-xs tracking-[0.14em] text-muted-foreground uppercase">
                Здоровье
              </div>
              <div className="mt-1 font-semibold">{computed.wounds}</div>
            </div>
            <div className="rounded-[18px] border border-border bg-background/70 px-3 py-2">
              <div className="text-xs tracking-[0.14em] text-muted-foreground uppercase">
                Скорость
              </div>
              <div className="mt-1 font-semibold">{computed.movement}</div>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4 py-4">
          <div className="grid gap-2 rounded-[24px] border border-border bg-background/70 p-4 text-sm">
            <SummaryRow
              label="Статус"
              value={computed.careerClass?.label ?? "-"}
            />
            <SummaryRow
              label="Сословие"
              value={
                computed.careerFirstLevel
                  ? `${computed.careerFirstLevel.statusTier} ${computed.careerFirstLevel.statusStanding}`
                  : "-"
              }
            />
            <SummaryRow
              label="Судьба / Удача"
              value={`${computed.fate} / ${computed.fortune}`}
            />
            <SummaryRow
              label="Готово шагов"
              value={`${completedStepsCount}/${BUILDER_STEPS.length}`}
            />
          </div>

          <details className="group rounded-[24px] border border-border bg-background/70 p-4">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-medium">
              Прогресс и параметры
              <span className="text-xs text-muted-foreground transition group-open:rotate-45">
                +
              </span>
            </summary>
            <div className="mt-4 space-y-4">
              <div className="grid grid-cols-2 gap-2">
                {computed.characteristics.map((characteristic) => (
                  <div
                    key={characteristic.id}
                    className="rounded-[18px] border border-border bg-card/80 px-3 py-2 text-sm"
                  >
                    <div className="text-xs tracking-[0.14em] text-muted-foreground uppercase">
                      {characteristic.shortLabel}
                    </div>
                    <div className="mt-1 font-semibold">
                      {characteristic.currentValue}
                    </div>
                  </div>
                ))}
              </div>
              <div className="space-y-2">
                {computed.stepStatuses.map((step) => (
                  <div
                    key={step.id}
                    className="flex items-center justify-between gap-3 rounded-[18px] border border-border bg-card/80 px-3 py-2 text-sm"
                  >
                    <span className="min-w-0 break-words">{step.label}</span>
                    <Badge
                      className={
                        step.complete ? "bg-primary/10 text-primary" : ""
                      }
                    >
                      {step.complete ? "Готово" : "В работе"}
                    </Badge>
                  </div>
                ))}
              </div>
            </div>
          </details>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="mx-auto flex min-h-svh max-w-7xl flex-col gap-6 px-4 py-6 pb-28 sm:px-6 sm:pb-6 lg:px-8 lg:py-10">
      <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-3xl space-y-3">
          <Badge>Warhammer Fantasy Roleplay</Badge>
          <h1 className="font-heading text-3xl leading-tight font-semibold tracking-[0.04em] text-foreground sm:text-5xl sm:leading-none">
            Билдер персонажа Старого Света
          </h1>
          <p className="max-w-2xl text-sm leading-7 text-muted-foreground sm:text-base">
            Полный flow создания персонажа по `rules.txt`: народ, карьера,
            характеристики, навыки, имущество, биография и стартовое развитие.
          </p>
        </div>
        <div className="flex w-full flex-wrap gap-2 sm:w-auto sm:justify-end">
          {listHref ? (
            <Button variant="outline" asChild>
              <Link href={listHref}>К персонажам</Link>
            </Button>
          ) : null}
          <Badge className="h-9 px-4">
            {completedStepsCount}/{BUILDER_STEPS.length} шагов
          </Badge>
        </div>
      </header>

      {renderMobileSummaryCard()}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
        <div className="order-2 space-y-6 lg:order-1">
          <Card>
            <CardHeader className="gap-3">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <CardTitle>{currentStepStatus.label}</CardTitle>
                  <CardDescription>
                    {currentStepStatus.complete
                      ? "Шаг заполнен. Можно двигаться дальше или проверить сводку персонажа."
                      : "Закрой пункты ниже, чтобы уверенно перейти к следующему шагу."}
                  </CardDescription>
                </div>
                <Badge
                  className={
                    currentStepStatus.complete
                      ? "bg-primary/10 text-primary"
                      : ""
                  }
                >
                  {currentStepStatus.complete ? "Шаг готов" : "Нужны действия"}
                </Badge>
              </div>
              {currentStepStatus.details.length ? (
                <div className="grid gap-2 rounded-[22px] border border-border bg-background/70 p-4 text-sm text-muted-foreground">
                  {currentStepStatus.details.map((detail) => (
                    <div key={detail} className="flex gap-2">
                      <span className="text-primary">-</span>
                      <span>{detail}</span>
                    </div>
                  ))}
                </div>
              ) : null}
            </CardHeader>
          </Card>

          <Card>
            <CardHeader className="gap-4">
              <div className="-mx-1 flex snap-x snap-mandatory gap-2 overflow-x-auto px-1 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {computed.stepStatuses.map((step, index) => (
                  <button
                    key={step.id}
                    type="button"
                    onClick={() => setStep(step.id)}
                    disabled={index > maxUnlockedStepIndex}
                    className={cn(
                      "shrink-0 snap-start rounded-full border px-4 py-2 text-sm transition",
                      draft.meta.step === step.id
                        ? "border-primary bg-primary text-primary-foreground"
                        : step.complete
                          ? "border-primary/30 bg-primary/10 text-foreground"
                          : "border-border bg-background/70 text-muted-foreground hover:border-primary/40 disabled:cursor-not-allowed disabled:hover:border-border"
                    )}
                  >
                    {step.label}
                  </button>
                ))}
              </div>
            </CardHeader>
          </Card>

          {renderCurrentStep()}

          <Card className="hidden sm:block">
            <CardContent className="flex flex-col gap-3 py-6 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
              <Button
                variant="outline"
                disabled={!canGoBack}
                onClick={() => goToRelativeStep(-1)}
                className="w-full sm:w-auto"
              >
                Назад
              </Button>
              <div className="text-sm text-muted-foreground">
                Шаг {activeStepIndex + 1} из {BUILDER_STEPS.length}
              </div>
              <Button
                disabled={!canGoForward}
                onClick={() => goToRelativeStep(1)}
                className="w-full sm:w-auto"
              >
                Дальше
              </Button>
            </CardContent>
          </Card>
        </div>

        <aside className="order-1 space-y-6 lg:sticky lg:top-6 lg:order-2">
          {renderDesktopSummaryCard()}
          <DraftToolsCard onReset={resetDraft} />
        </aside>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border/80 bg-background/95 px-4 py-3 backdrop-blur supports-[padding:max(0px)]:pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:hidden">
        <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3">
          <Button
            variant="outline"
            disabled={!canGoBack}
            onClick={() => goToRelativeStep(-1)}
            className="w-full"
          >
            Назад
          </Button>
          <div className="min-w-0 text-center text-xs leading-5 text-muted-foreground">
            <div className="font-medium text-foreground">
              {activeStepIndex + 1}/{BUILDER_STEPS.length}
            </div>
            <div className="truncate">
              {computed.stepStatuses[activeStepIndex]?.label}
            </div>
          </div>
          <Button
            disabled={!canGoForward}
            onClick={() => goToRelativeStep(1)}
            className="w-full"
          >
            Дальше
          </Button>
        </div>
      </div>
    </div>
  )
}
