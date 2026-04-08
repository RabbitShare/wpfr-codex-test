import { mkdir, readFile, rm, writeFile } from "node:fs/promises"
import path from "node:path"

import {
  DOCS_CHAPTERS_DIR,
  DOCS_DIR,
  MANIFEST_FILE,
  ROOT,
  canonicalizeText,
  isLikelyListItem,
  isRomanNumeral,
  isSentenceCaseHeading,
  isStandaloneBullet,
  isUpperHeadingCandidate,
  isUpperHeadingContinuation,
  joinParagraphLines,
  mergeWrappedLines,
  normalizeHeadingLine,
  toTitleLine,
} from "./shared.mjs"

function stripChapterNoise(lines, chapter) {
  const cleaned = []
  const chapterTitle = canonicalizeText(chapter.title)
  const chapterTitleWithRoman = canonicalizeText(
    `${chapter.title} ${chapter.roman}`
  )
  const hyphenatedChapterTitleSuffixRe = new RegExp(
    `([\\p{L}][-\\u2010\\u2011])\\s+${escapeRegExp(chapter.title).replace(/\s+/gu, "\\s+")}\\s*$`,
    "iu"
  )
  const trailingChapterTitleRe = new RegExp(
    `\\s+${escapeRegExp(chapter.title).replace(/\s+/gu, "\\s+")}\\s*$`,
    "iu"
  )

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index]
    const nextLine = lines[index + 1] ?? ""
    const canonicalLine = canonicalizeText(line)

    if (!canonicalLine) {
      continue
    }

    if (isStandaloneBullet(line)) {
      continue
    }

    const trimmedChapterSuffix = line
      .replace(hyphenatedChapterTitleSuffixRe, "$1")
      .trimEnd()

    if (trimmedChapterSuffix !== line) {
      if (trimmedChapterSuffix) {
        cleaned.push(trimmedChapterSuffix)
      }

      continue
    }

    const strippedInterleavedHeading = stripInterleavedHeadingSuffix(
      line,
      nextLine,
      chapterTitle
    )

    if (strippedInterleavedHeading !== line) {
      if (strippedInterleavedHeading) {
        cleaned.push(strippedInterleavedHeading)
      }

      continue
    }

    if (canonicalLine === chapterTitleWithRoman) {
      continue
    }

    if (isRomanNumeral(nextLine)) {
      const trimmedLine = line.replace(trailingChapterTitleRe, "").trimEnd()

      if (trimmedLine !== line) {
        if (trimmedLine) {
          cleaned.push(trimmedLine)
        }

        index += 1
        continue
      }
    }

    if (canonicalLine === chapterTitle && isRomanNumeral(nextLine)) {
      index += 1
      continue
    }

    if (canonicalLine === chapterTitle) {
      continue
    }

    if (isRomanNumeral(line)) {
      continue
    }

    cleaned.push(line)
  }

  return cleaned
}

function getSectionHeading(lines, index) {
  const line = lines[index]
  const nextLine = lines[index + 1] ?? ""
  const thirdLine = lines[index + 2] ?? ""
  const previousLine = lines[index - 1] ?? ""
  const canonicalLine = canonicalizeText(line)
  const canonicalNextLine = canonicalizeText(nextLine)

  if (!line) {
    return null
  }

  if (canonicalLine && canonicalLine === canonicalNextLine) {
    return {
      text: normalizeHeadingLine(line),
      consumed: 2,
    }
  }

  if (isUpperHeadingCandidate(line)) {
    if (
      nextLine &&
      thirdLine &&
      (isUpperHeadingCandidate(nextLine) ||
        isUpperHeadingContinuation(nextLine)) &&
      (isUpperHeadingCandidate(thirdLine) ||
        isUpperHeadingContinuation(thirdLine)) &&
      line.length <= 40 &&
      nextLine.length <= 40 &&
      thirdLine.length <= 40 &&
      `${normalizeHeadingLine(line)} ${normalizeHeadingLine(nextLine)} ${normalizeHeadingLine(thirdLine)}`
        .length <= 110
    ) {
      return {
        text: `${normalizeHeadingLine(line)} ${normalizeHeadingLine(nextLine)} ${normalizeHeadingLine(thirdLine)}`,
        consumed: 3,
      }
    }

    if (
      nextLine &&
      (isUpperHeadingCandidate(nextLine) ||
        isUpperHeadingContinuation(nextLine)) &&
      line.length <= 48 &&
      nextLine.length <= 48 &&
      `${normalizeHeadingLine(line)} ${normalizeHeadingLine(nextLine)}`
        .length <= 84
    ) {
      return {
        text: `${normalizeHeadingLine(line)} ${normalizeHeadingLine(nextLine)}`,
        consumed: 2,
      }
    }

    return {
      text: normalizeHeadingLine(line),
      consumed: 1,
    }
  }

  if (isSentenceCaseHeading(line, previousLine, nextLine)) {
    return {
      text: normalizeHeadingLine(line),
      consumed: 1,
    }
  }

  return null
}

function renderMarkdownBlocks(lines) {
  const blocks = []
  let paragraph = []

  const flushParagraph = () => {
    if (paragraph.length === 0) {
      return
    }

    blocks.push(joinParagraphLines(paragraph))
    paragraph = []
  }

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index]

    if (isStandaloneBullet(line) || isRomanNumeral(line)) {
      continue
    }

    const heading = getSectionHeading(lines, index)

    if (heading) {
      flushParagraph()
      blocks.push(`## ${heading.text}`)
      index += heading.consumed - 1
      continue
    }

    if (isLikelyListItem(line)) {
      flushParagraph()
      const parts = [line]

      while (index + 1 < lines.length) {
        const nextLine = lines[index + 1]

        if (
          !nextLine ||
          isStandaloneBullet(nextLine) ||
          isRomanNumeral(nextLine) ||
          isLikelyListItem(nextLine) ||
          getSectionHeading(lines, index + 1)
        ) {
          break
        }

        if (!shouldContinueListItem(parts.at(-1), nextLine)) {
          break
        }

        parts.push(nextLine)
        index += 1
      }

      blocks.push(`- ${joinParagraphLines(parts)}`)
      continue
    }

    paragraph.push(line)
  }

  flushParagraph()

  return blocks.join("\n\n")
}

function shouldContinueListItem(previousLine, nextLine) {
  if (/^\p{Lu}.*:$/u.test(nextLine) && /[.!?)]$/u.test(previousLine)) {
    return false
  }

  return (
    /^[=/%)]/u.test(nextLine) ||
    /^[\]})»"“”.,;:!?-]/u.test(nextLine) ||
    /^\p{Ll}/u.test(nextLine) ||
    /[,:;=–-]$/u.test(previousLine) ||
    !/[.!?…:]$/u.test(previousLine)
  )
}

function stripInterleavedHeadingSuffix(line, nextLine, chapterTitle) {
  const match = line.match(/^(.*?[\-\u2010\u2011])\s+(.+)$/u)

  if (!match) {
    return line
  }

  const [, prefix, suffix] = match
  const canonicalSuffix = canonicalizeText(suffix)

  if (!canonicalSuffix) {
    return line
  }

  if (canonicalSuffix === chapterTitle) {
    return prefix.trimEnd()
  }

  if (!nextLine || !isUpperHeadingCandidate(suffix)) {
    return line
  }

  if (canonicalizeText(nextLine).startsWith(canonicalSuffix)) {
    return prefix.trimEnd()
  }

  return line
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&")
}

function renderChapterMarkdown(chapter, chapterText) {
  const rawLines = chapterText.split(/\r?\n/u).filter(Boolean)
  const cleanedLines = mergeWrappedLines(stripChapterNoise(rawLines, chapter))
  const body = renderMarkdownBlocks(cleanedLines)

  return [
    toTitleLine(chapter.title),
    "",
    "_Source: `rules.txt`. Generated by the WFRP migration pipeline._",
    "",
    body,
    "",
  ].join("\n")
}

function renderReadme(manifest) {
  const chapterLinks = manifest
    .map((chapter) => `- [${chapter.title}](./chapters/${chapter.slug}.md)`)
    .join("\n")

  return `# WFRP Rules Corpus

This directory stores a cleaned Markdown corpus generated from \`rules.txt\`.

## Pipeline

- Raw source: \`rules.txt\`
- Temporary artifacts: \`out/wfrp-rules\`
- Generated chapters: \`docs/wfrp/chapters\`

## Commands

- \`npm run wfrp:normalize\`
- \`npm run wfrp:split\`
- \`npm run wfrp:docs\`
- \`npm run wfrp:migrate\`

## Chapters

${chapterLinks}
`
}

async function main() {
  const manifest = JSON.parse(await readFile(MANIFEST_FILE, "utf8"))

  await mkdir(DOCS_DIR, { recursive: true })
  await rm(DOCS_CHAPTERS_DIR, { recursive: true, force: true })
  await mkdir(DOCS_CHAPTERS_DIR, { recursive: true })

  for (const chapter of manifest) {
    const chapterSource = await readFile(
      path.join(ROOT, chapter.bodyFile),
      "utf8"
    )
    const markdown = renderChapterMarkdown(chapter, chapterSource)
    const outputFile = path.join(DOCS_CHAPTERS_DIR, `${chapter.slug}.md`)

    await writeFile(outputFile, markdown, "utf8")
  }

  const readme = renderReadme(manifest)
  await writeFile(path.join(DOCS_DIR, "README.md"), readme, "utf8")

  console.log(`Rendered ${manifest.length} chapters into ${DOCS_CHAPTERS_DIR}`)
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
