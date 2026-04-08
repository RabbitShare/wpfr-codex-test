"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { useCharacterCollection } from "@/components/character-provider"
import { computeSavedCharacter } from "@/lib/wfrp/engine/progression"

export function CharacterHub() {
  const router = useRouter()
  const { collection, hydrated, startNewDraft, deleteCharacter } =
    useCharacterCollection()

  if (!hydrated) {
    return <HubLoadingState />
  }

  function handleCreate() {
    startNewDraft()
    router.push("/characters/new")
  }

  return (
    <div className="mx-auto flex min-h-svh max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
      <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-3">
          <Badge>Warhammer Fantasy Roleplay</Badge>
          <div>
            <h1 className="font-heading text-3xl font-semibold sm:text-5xl">
              Журнал персонажей
            </h1>
            <p className="mt-2 max-w-3xl text-sm leading-7 text-muted-foreground sm:text-base">
              Выбирай готовых героев, продолжай черновик или заводи нового
              персонажа без потери прогресса.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <QuickInfo label="1. Создай" value="народ, карьеру и биографию" />
            <QuickInfo label="2. Сохрани" value="лист героя в журнале" />
            <QuickInfo label="3. Развивай" value="XP, ступени и переходы" />
          </div>
        </div>
        <Button onClick={handleCreate}>Создать нового персонажа</Button>
      </header>

      {collection.draft ? (
        <Card className="border-primary/30 bg-primary/5">
          <CardHeader>
            <CardTitle>Незавершенный черновик</CardTitle>
            <CardDescription>
              Продолжи создание персонажа с того шага, на котором остановился.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1 text-sm text-muted-foreground">
              <div>
                Имя: {collection.draft.finishing.name || "Безымянный герой"}
              </div>
              <div>Народ: {collection.draft.speciesId || "Не выбран"}</div>
              <div>Карьера: {collection.draft.careerId || "Не выбрана"}</div>
            </div>
            <Button asChild>
              <Link href="/characters/new">Продолжить создание</Link>
            </Button>
          </CardContent>
        </Card>
      ) : null}

      <section className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-heading text-2xl font-semibold">
            Сохраненные персонажи
          </h2>
          <Badge>{collection.characters.length}</Badge>
        </div>

        {collection.characters.length ? (
          <div className="grid gap-4 lg:grid-cols-2">
            {collection.characters.map((character) => {
              const computed = computeSavedCharacter(character)

              return (
                <Card key={character.id} className="overflow-hidden">
                  <CardHeader>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <CardTitle>
                          {character.draft.finishing.name || "Безымянный герой"}
                        </CardTitle>
                        <CardDescription>
                          {computed.base.species?.label ?? "-"} -{" "}
                          {computed.currentCareer?.label ?? "-"}
                        </CardDescription>
                      </div>
                      <Badge
                        className={
                          computed.isCurrentCareerLevelComplete
                            ? "bg-primary/10 text-primary"
                            : ""
                        }
                      >
                        {computed.currentCareerLevelData?.label ?? "-"}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4 text-sm">
                    <div className="grid gap-3 sm:grid-cols-2">
                      <Info
                        label="Ступень"
                        value={character.currentCareerLevel}
                      />
                      <Info
                        label="Статус"
                        value={
                          computed.currentCareerLevelData
                            ? `${computed.currentCareerLevelData.statusTier} ${computed.currentCareerLevelData.statusStanding}`
                            : "-"
                        }
                      />
                      <Info
                        label="XP осталось"
                        value={computed.availableExperience}
                      />
                      <Info
                        label="Обновлен"
                        value={new Date(character.updatedAt).toLocaleDateString(
                          "ru-RU"
                        )}
                      />
                    </div>
                    <div className="flex flex-col gap-2 sm:flex-row">
                      <Button asChild className="flex-1">
                        <Link href={`/characters/${character.id}`}>
                          Открыть
                        </Link>
                      </Button>
                      <Button variant="outline" asChild className="flex-1">
                        <Link href={`/characters/${character.id}/improve`}>
                          Улучшить
                        </Link>
                      </Button>
                      <Button
                        variant="destructive"
                        onClick={() => deleteCharacter(character.id)}
                      >
                        Удалить
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        ) : (
          <Card>
            <CardContent className="py-10 text-center text-sm text-muted-foreground">
              Пока нет сохраненных героев. Создай первого персонажа и веди его
              карьеру от черновика до смены класса.
            </CardContent>
          </Card>
        )}
      </section>
    </div>
  )
}

function HubLoadingState() {
  return (
    <div className="mx-auto flex min-h-svh max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
      <header className="space-y-4">
        <div className="h-6 w-44 rounded-full bg-muted" />
        <div className="space-y-3">
          <div className="h-10 w-72 rounded-full bg-muted sm:h-14 sm:w-96" />
          <div className="h-5 w-full max-w-2xl rounded-full bg-muted" />
        </div>
      </header>
      <div className="grid gap-4 lg:grid-cols-2">
        {Array.from({ length: 3 }).map((_, index) => (
          <Card key={index}>
            <CardHeader>
              <div className="h-7 w-40 rounded-full bg-muted" />
              <div className="h-5 w-full max-w-sm rounded-full bg-muted" />
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="h-16 rounded-[20px] bg-muted" />
              <div className="h-9 w-36 rounded-full bg-muted" />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

function QuickInfo({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[18px] border border-border bg-background/70 px-4 py-3 text-sm">
      <div className="text-xs text-muted-foreground uppercase">{label}</div>
      <div className="mt-1 font-medium">{value}</div>
    </div>
  )
}

function Info({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-[18px] border border-border bg-background/70 px-4 py-3">
      <div className="text-xs text-muted-foreground uppercase">{label}</div>
      <div className="mt-1 font-semibold">{value}</div>
    </div>
  )
}
