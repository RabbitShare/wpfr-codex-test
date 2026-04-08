"use client"

import * as React from "react"
import { useRouter } from "next/navigation"

import { BuilderShell } from "@/components/character-builder/builder-shell"
import { useCharacterCollection } from "@/components/character-provider"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { createInitialDraft } from "@/hooks/use-character-builder"
import type { CharacterDraft } from "@/lib/wfrp/types"

export function NewCharacterBuilder() {
  const router = useRouter()
  const { collection, hydrated, setDraft, createCharacterFromDraft } =
    useCharacterCollection()
  const fallbackDraft = React.useMemo(() => createInitialDraft(), [])
  const draft = collection.draft ?? fallbackDraft
  const handleDraftChange = React.useCallback(
    (nextDraft: CharacterDraft) => {
      setDraft(nextDraft)
    },
    [setDraft]
  )
  const handleCreateCharacter = React.useCallback(
    (nextDraft: CharacterDraft) => {
      const savedCharacter = createCharacterFromDraft(nextDraft)

      if (savedCharacter) {
        router.push(`/characters/${savedCharacter.id}`)
      }
    },
    [createCharacterFromDraft, router]
  )

  if (!hydrated) {
    return (
      <div className="mx-auto flex min-h-svh max-w-4xl items-center px-4 py-10 sm:px-6 lg:px-8">
        <Card className="w-full">
          <CardHeader>
            <CardTitle>Готовим черновик персонажа</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <p>
              Загружаем сохраненный прогресс и стартовые параметры создания.
            </p>
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="h-16 rounded-[18px] bg-muted" />
              <div className="h-16 rounded-[18px] bg-muted" />
              <div className="h-16 rounded-[18px] bg-muted" />
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <BuilderShell
      initialDraft={draft}
      onDraftChange={handleDraftChange}
      onCreateCharacter={handleCreateCharacter}
      listHref="/"
    />
  )
}
