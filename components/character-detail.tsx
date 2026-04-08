"use client"

import Link from "next/link"
import { useParams } from "next/navigation"

import { CharacterSheetView } from "@/components/character-sheet/character-sheet-view"
import { useCharacterCollection } from "@/components/character-provider"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { computeSavedCharacter } from "@/lib/wfrp/engine/progression"

export function CharacterDetail() {
  const params = useParams<{ id: string }>()
  const { getCharacter, hydrated } = useCharacterCollection()

  if (!hydrated) {
    return (
      <div className="mx-auto flex min-h-svh max-w-3xl items-center px-4 py-10">
        <Card className="w-full">
          <CardContent className="space-y-4 py-10 text-center">
            <div className="text-lg font-semibold">
              Загружаем лист персонажа
            </div>
            <div className="text-sm text-muted-foreground">
              Восстанавливаем данные героя и его текущий прогресс.
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  const character = getCharacter(params.id)

  if (!character) {
    return (
      <div className="mx-auto flex min-h-svh max-w-3xl items-center px-4 py-10">
        <Card className="w-full">
          <CardContent className="space-y-4 py-10 text-center">
            <div className="text-lg font-semibold">Персонаж не найден</div>
            <div className="text-sm text-muted-foreground">
              Возможно, его удалили или localStorage был очищен.
            </div>
            <Button asChild>
              <Link href="/">Вернуться к журналу</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <CharacterSheetView
      character={character}
      computed={computeSavedCharacter(character)}
    />
  )
}
