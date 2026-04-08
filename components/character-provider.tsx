"use client"

import * as React from "react"

import { CAREERS } from "@/lib/wfrp/data/careers-index"
import { getDefaultCareerCharacteristicTrack } from "@/lib/wfrp/data/career-progressions"
import { createInitialDraft } from "@/hooks/use-character-builder"
import type {
  CharacterCollection,
  CharacterDraft,
  DevelopmentState,
  SavedCharacter,
} from "@/lib/wfrp/types"

const STORAGE_KEY = "wfrp-character-collection-v1"

type CharacterCollectionContextValue = {
  collection: CharacterCollection
  hydrated: boolean
  setDraft: (draft: CharacterDraft | null) => void
  startNewDraft: () => CharacterDraft
  createCharacterFromDraft: (draft: CharacterDraft) => SavedCharacter | null
  updateCharacter: (
    characterId: string,
    updater: (character: SavedCharacter) => SavedCharacter
  ) => void
  deleteCharacter: (characterId: string) => void
  getCharacter: (characterId: string) => SavedCharacter | undefined
}

const CharacterCollectionContext =
  React.createContext<CharacterCollectionContextValue | null>(null)

function createEmptyDevelopmentState(): DevelopmentState {
  return {
    characteristicAdvances: {},
    skillAdvances: {},
    talentAdvances: {},
  }
}

function createEmptyCollection(): CharacterCollection {
  return {
    draft: null,
    characters: [],
  }
}

function parseCollection(raw: string | null) {
  if (!raw) {
    return createEmptyCollection()
  }

  try {
    return JSON.parse(raw) as CharacterCollection
  } catch {
    return createEmptyCollection()
  }
}

function createSavedCharacter(draft: CharacterDraft): SavedCharacter | null {
  if (!draft.careerId) {
    return null
  }

  const career = CAREERS[draft.careerId]
  const now = new Date().toISOString()

  return {
    id: crypto.randomUUID(),
    createdAt: now,
    updatedAt: now,
    draft,
    currentCareerId: draft.careerId,
    currentCareerLevel: 1,
    earnedExperience: 0,
    postCreation: createEmptyDevelopmentState(),
    careerCharacteristicTracks: {
      [draft.careerId]: getDefaultCareerCharacteristicTrack(
        career.classId,
        draft.careerChoices.selectedCharacteristics
      ),
    },
    careerHistory: [],
  }
}

export function CharacterProvider({ children }: { children: React.ReactNode }) {
  const [collection, setCollection] = React.useState<CharacterCollection>(
    createEmptyCollection
  )
  const [hydrated, setHydrated] = React.useState(false)

  React.useEffect(() => {
    setCollection(parseCollection(window.localStorage.getItem(STORAGE_KEY)))
    setHydrated(true)
  }, [])

  React.useEffect(() => {
    if (!hydrated) {
      return
    }

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(collection))
  }, [collection, hydrated])

  const setDraft = React.useCallback((draft: CharacterDraft | null) => {
    setCollection((current) => ({ ...current, draft }))
  }, [])

  const startNewDraft = React.useCallback(() => {
    const draft = createInitialDraft()
    setCollection((current) => ({ ...current, draft }))
    return draft
  }, [])

  const createCharacterFromDraft = React.useCallback(
    (draft: CharacterDraft) => {
      const savedCharacter = createSavedCharacter(draft)

      if (!savedCharacter) {
        return null
      }

      setCollection((current) => ({
        ...current,
        draft: null,
        characters: [savedCharacter, ...current.characters],
      }))

      return savedCharacter
    },
    []
  )

  const updateCharacter = React.useCallback(
    (
      characterId: string,
      updater: (character: SavedCharacter) => SavedCharacter
    ) => {
      setCollection((current) => ({
        ...current,
        characters: current.characters.map((character) =>
          character.id === characterId
            ? {
                ...updater(character),
                updatedAt: new Date().toISOString(),
              }
            : character
        ),
      }))
    },
    []
  )

  const deleteCharacter = React.useCallback((characterId: string) => {
    setCollection((current) => ({
      ...current,
      characters: current.characters.filter(
        (character) => character.id !== characterId
      ),
    }))
  }, [])

  const getCharacter = React.useCallback(
    (characterId: string) =>
      collection.characters.find((character) => character.id === characterId),
    [collection.characters]
  )

  return (
    <CharacterCollectionContext.Provider
      value={{
        collection,
        hydrated,
        setDraft,
        startNewDraft,
        createCharacterFromDraft,
        updateCharacter,
        deleteCharacter,
        getCharacter,
      }}
    >
      {children}
    </CharacterCollectionContext.Provider>
  )
}

export function useCharacterCollection() {
  const context = React.useContext(CharacterCollectionContext)

  if (!context) {
    throw new Error(
      "useCharacterCollection must be used within CharacterProvider"
    )
  }

  return context
}
