import { mkdir, readFile, writeFile } from "node:fs/promises"
import path from "node:path"

import {
  CHAPTER_OUT_DIR,
  MANIFEST_FILE,
  NORMALIZED_FILE,
  ROOT,
  isBulletTitle,
  isRomanNumeral,
  isShortUpperFragment,
  slugForRoman,
  stripBulletTitle,
} from "./shared.mjs"

function detectChapterStarts(lines) {
  const starts = []

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index]

    if (!isBulletTitle(line)) {
      continue
    }

    const previousLine = lines[index - 1] ?? ""
    const beforePreviousLine = lines[index - 2] ?? ""

    if (isRomanNumeral(previousLine)) {
      starts.push({
        roman: previousLine,
        title: stripBulletTitle(line),
        startIndex: index - 1,
        bodyStartIndex: index + 1,
      })
      continue
    }

    if (
      isShortUpperFragment(previousLine) &&
      isRomanNumeral(beforePreviousLine)
    ) {
      starts.push({
        roman: beforePreviousLine,
        title: `${previousLine} ${stripBulletTitle(line)}`,
        startIndex: index - 2,
        bodyStartIndex: index + 1,
      })
    }
  }

  return starts
}

async function main() {
  const normalizedText = await readFile(NORMALIZED_FILE, "utf8")
  const lines = normalizedText.split(/\r?\n/u).filter(Boolean)
  const chapterStarts = detectChapterStarts(lines)

  if (chapterStarts.length !== 12) {
    throw new Error(
      `Expected 12 chapter starts, found ${chapterStarts.length}: ${chapterStarts
        .map((chapter) => `${chapter.roman} ${chapter.title}`)
        .join(", ")}`
    )
  }

  await mkdir(CHAPTER_OUT_DIR, { recursive: true })

  const manifest = []

  for (const [index, chapterStart] of chapterStarts.entries()) {
    const nextChapterStart = chapterStarts[index + 1]
    const endIndex = nextChapterStart
      ? nextChapterStart.startIndex
      : lines.length
    const slug = slugForRoman(chapterStart.roman)
    const chapterFile = path.join(CHAPTER_OUT_DIR, `${slug}.txt`)
    const bodyLines = lines.slice(chapterStart.bodyStartIndex, endIndex)

    await writeFile(chapterFile, `${bodyLines.join("\n")}\n`, "utf8")

    manifest.push({
      roman: chapterStart.roman,
      title: chapterStart.title,
      slug,
      sourceStartLine: chapterStart.startIndex + 1,
      sourceEndLine: endIndex,
      bodyFile: path.relative(ROOT, chapterFile),
    })
  }

  await writeFile(
    MANIFEST_FILE,
    `${JSON.stringify(manifest, null, 2)}\n`,
    "utf8"
  )

  console.log(`Split normalized text into ${manifest.length} chapter files`)
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
