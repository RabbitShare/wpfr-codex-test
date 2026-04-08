import { mkdir, readFile, writeFile } from "node:fs/promises"

import {
  OUT_DIR,
  RAW_RULES_FILE,
  REVIEW_FILE,
  NORMALIZED_FILE,
  cleanRawLine,
  mergeWrappedLines,
  shouldDropNormalizedLine,
  shouldReviewLine,
} from "./shared.mjs"

async function main() {
  const rawText = await readFile(RAW_RULES_FILE, "utf8")
  const rawLines = rawText.split(/\r?\n/u)
  const keptLines = []
  const reviewEntries = []

  for (const [index, rawLine] of rawLines.entries()) {
    const cleanedLine = cleanRawLine(rawLine)

    if (shouldReviewLine(rawLine, cleanedLine)) {
      reviewEntries.push(`[${index + 1}] raw: ${rawLine}`)
      reviewEntries.push(`    clean: ${cleanedLine}`)
    }

    if (shouldDropNormalizedLine(cleanedLine)) {
      continue
    }

    keptLines.push(cleanedLine)
  }

  const mergedLines = mergeWrappedLines(keptLines)

  await mkdir(OUT_DIR, { recursive: true })
  await writeFile(NORMALIZED_FILE, `${mergedLines.join("\n")}\n`, "utf8")
  await writeFile(REVIEW_FILE, `${reviewEntries.join("\n")}\n`, "utf8")

  console.log(`Normalized ${mergedLines.length} lines into ${NORMALIZED_FILE}`)
  console.log(
    `Wrote ${reviewEntries.length / 2} review entries to ${REVIEW_FILE}`
  )
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
