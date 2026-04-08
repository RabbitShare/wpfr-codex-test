import path from "node:path"

export const ROOT = process.cwd()

export const RAW_RULES_FILE = path.join(ROOT, "rules.txt")
export const OUT_DIR = path.join(ROOT, "out", "wfrp-rules")
export const NORMALIZED_FILE = path.join(OUT_DIR, "normalized.txt")
export const REVIEW_FILE = path.join(OUT_DIR, "review.txt")
export const CHAPTER_OUT_DIR = path.join(OUT_DIR, "chapters")
export const MANIFEST_FILE = path.join(OUT_DIR, "manifest.json")
export const DOCS_DIR = path.join(ROOT, "docs", "wfrp")
export const DOCS_CHAPTERS_DIR = path.join(DOCS_DIR, "chapters")

export const PAGE_HEADER = "WARHAMMER FANTASY ROLEPLAY"

export const ROMAN_NUMERALS = [
  "I",
  "II",
  "III",
  "IV",
  "V",
  "VI",
  "VII",
  "VIII",
  "IX",
  "X",
  "XI",
  "XII",
]

export const CHAPTER_SLUGS = {
  I: "01-vvedenie",
  II: "02-personazh",
  III: "03-klassy-i-karery",
  IV: "04-navyki-i-talanty",
  V: "05-pravila",
  VI: "06-mezhdu-priklyucheniyami",
  VII: "07-religiya-i-vera",
  VIII: "08-magiya",
  IX: "09-vedushchii",
  X: "10-slavnyi-reikland",
  XI: "11-rukovodstvo-pokupatelya",
  XII: "12-bestiarii",
}

const ROMAN_GLYPH_MAP = {
  Х: "X",
  х: "x",
  І: "I",
  і: "i",
}

const CONTROL_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/gu
const REPLACEMENT_RE = /\uFFFD+/gu
const SOFT_HYPHEN_RE = /\u00AD/gu
const PAGE_NUMBER_RE = /^\d{1,3}$/u
const STANDALONE_BULLET_RE = /^•+$/u
const TRAILING_HEADER_RE = /\s+WARHAMMER FANTASY ROLEPLAY\s*$/u
const LETTER_RE = /\p{L}/gu
const UPPERCASE_LETTER_RE = /\p{Lu}/gu
const TITLE_CASE_WORD_RE = /^\p{Lu}[\p{Ll}\p{M}-]*$/u
const UPPER_HEADING_SKIP_SET = new Set(["да", "нет"])

export function normalizeWhitespace(text) {
  return text
    .replace(/\u00A0/gu, " ")
    .replace(/[ \t]+/gu, " ")
    .trim()
}

export function cleanRawLine(line) {
  return collapseRepeatedPhrase(
    compactUrlFragments(
      normalizeWhitespace(
        line
          .replace(CONTROL_RE, "")
          .replace(SOFT_HYPHEN_RE, "")
          .replace(REPLACEMENT_RE, " ")
          .replace(TRAILING_HEADER_RE, "")
      )
    )
  )
}

function compactUrlFragments(line) {
  return line.replace(
    /https?:\/\/[^\s)]+(?:\s*[./]\s*[^\s./)]+)+(?:\s*\/\s*)?/gu,
    (match) => match.replace(/\s+/gu, "")
  )
}

function collapseRepeatedPhrase(line) {
  const repeatedPhrase = line.match(/^(.{2,48}?)\s+\1$/u)

  if (!repeatedPhrase) {
    return line
  }

  return repeatedPhrase[1]
}

export function shouldDropNormalizedLine(line) {
  if (!line) {
    return true
  }

  return (
    line === PAGE_HEADER ||
    PAGE_NUMBER_RE.test(line) ||
    STANDALONE_BULLET_RE.test(line)
  )
}

export function shouldReviewLine(rawLine, cleanedLine) {
  if (!cleanedLine) {
    return false
  }

  if (rawLine !== cleanedLine && /\uFFFD|\u0008|\u0003/u.test(rawLine)) {
    return true
  }

  if (/\uFFFD/u.test(cleanedLine)) {
    return true
  }

  if (/\bhttps?:\/\/\S+\s+\S+/u.test(cleanedLine)) {
    return true
  }

  if (/^-/u.test(cleanedLine)) {
    return true
  }

  return false
}

export function mergeWrappedLines(lines) {
  const merged = []

  for (const line of lines) {
    const previous = merged.at(-1)

    if (previous && shouldAppendStandaloneOperator(line)) {
      merged[merged.length - 1] = `${previous} ${line}`
      continue
    }

    if (previous && shouldMergeHyphenatedWord(previous, line)) {
      merged[merged.length - 1] = previous.slice(0, -1) + line
      continue
    }

    if (previous && shouldMergeInlineContinuation(previous, line)) {
      merged[merged.length - 1] = `${previous} ${line}`
      continue
    }

    if (previous && shouldMergeDanglingDash(previous, line)) {
      merged[merged.length - 1] = `${previous} ${line}`
      continue
    }

    merged.push(line)
  }

  return merged
}

function shouldMergeHyphenatedWord(previous, current) {
  return /[\p{L}][\-\u2010\u2011]$/u.test(previous) && /^\p{Ll}/u.test(current)
}

function shouldMergeDanglingDash(previous, current) {
  return /\p{Ll}$/u.test(previous) && /^-\s+\p{Ll}/u.test(current)
}

function shouldAppendStandaloneOperator(current) {
  return /^[-–=]$/u.test(current)
}

function shouldMergeInlineContinuation(previous, current) {
  return (
    /^[=/%)]/u.test(current) ||
    /[-–=]$/u.test(previous) ||
    (/[(/]$/u.test(previous) && /^\d/u.test(current))
  )
}

export function normalizeRomanMarker(line) {
  return line
    .trim()
    .replace(/[ХхІі]/gu, (char) => ROMAN_GLYPH_MAP[char] ?? char)
    .toUpperCase()
}

export function isRomanNumeral(line) {
  return ROMAN_NUMERALS.includes(normalizeRomanMarker(line))
}

export function isStandaloneBullet(line) {
  return STANDALONE_BULLET_RE.test(line.trim())
}

export function isBulletTitle(line) {
  return /^•\s+.+?\s+•$/u.test(line)
}

export function stripBulletTitle(line) {
  return line.replace(/^•\s+/u, "").replace(/\s+•$/u, "")
}

export function slugForRoman(roman) {
  const slug = CHAPTER_SLUGS[roman]

  if (!slug) {
    throw new Error(`Unknown chapter slug for roman numeral: ${roman}`)
  }

  return slug
}

export function canonicalizeText(line) {
  return line
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]+/gu, " ")
    .replace(/\s+/gu, " ")
    .trim()
}

export function isUpperHeadingCandidate(line) {
  const trimmed = line.trim()
  const canonical = canonicalizeText(trimmed)

  if (!trimmed || trimmed.length > 72) {
    return false
  }

  if (UPPER_HEADING_SKIP_SET.has(canonical)) {
    return false
  }

  if (/[:.;,]$/u.test(trimmed)) {
    return false
  }

  if (/^https?:\/\//iu.test(trimmed)) {
    return false
  }

  const letters = trimmed.match(LETTER_RE) ?? []

  if (letters.length === 0) {
    return false
  }

  if (letters.length <= 2) {
    return false
  }

  const upperLetters = trimmed.match(UPPERCASE_LETTER_RE) ?? []
  const uppercaseRatio = upperLetters.length / letters.length

  if (/^\d+\.\s+/u.test(trimmed)) {
    return uppercaseRatio >= 0.55
  }

  return uppercaseRatio >= 0.75
}

export function isShortUpperFragment(line) {
  return isUpperHeadingCandidate(line) && line.length <= 24
}

export function isUpperHeadingContinuation(line) {
  const trimmed = line.trim().replace(/[.:;!?]$/u, "")

  if (!trimmed) {
    return false
  }

  return isUpperHeadingCandidate(trimmed)
}

export function normalizeHeadingLine(line) {
  return line.trim().replace(/[.:;!?]$/u, "")
}

export function isSentenceCaseHeading(line, previousLine, nextLine) {
  const trimmed = line.trim()
  const isQuestionHeading = /\?$/u.test(trimmed)
  const canonical = canonicalizeText(trimmed)

  if (!trimmed || trimmed.length > 48) {
    return false
  }

  if (UPPER_HEADING_SKIP_SET.has(canonical)) {
    return false
  }

  if (!nextLine || !/^\p{Lu}/u.test(nextLine)) {
    return false
  }

  if (/[,:;.]$/u.test(trimmed) || /…$/u.test(trimmed)) {
    return false
  }

  if (isQuestionHeading) {
    return false
  }

  if (!/^\p{Lu}/u.test(trimmed)) {
    return false
  }

  if (trimmed.includes(",") || trimmed.includes("—")) {
    return false
  }

  const words = trimmed.split(/\s+/u)

  if (words.length > 5) {
    return false
  }

  if (words.some((word) => /[.!?…]/u.test(word.slice(0, -1)))) {
    return false
  }

  const titleCaseWords = words.filter((word) => {
    const bare = word.replace(/[!?()«»"“”]/gu, "")
    return bare.length > 0 && TITLE_CASE_WORD_RE.test(bare)
  })

  if (titleCaseWords.length === 0) {
    return false
  }

  if (previousLine && !/[.!?…:]$/u.test(previousLine)) {
    return false
  }

  return true
}

export function isLikelyListItem(line) {
  const trimmed = line.trim()

  if (!trimmed) {
    return false
  }

  if (/^\d+\s*=\s*[-−\d]+/u.test(trimmed)) {
    return false
  }

  if (/^\d+\.\s+/u.test(trimmed) && !isUpperHeadingCandidate(trimmed)) {
    return true
  }

  if (/^(?:\d+d\d+|\d{1,3}(?:[–-]\d{1,3})?|00)\s+\S+/u.test(trimmed)) {
    return true
  }

  if (/—\s*(?:стр\.\s*)?\d{1,3}$/u.test(trimmed)) {
    return true
  }

  return false
}

export function joinParagraphLines(lines) {
  return normalizeWhitespace(lines.join(" "))
}

export function toTitleLine(title) {
  return `# ${title}`
}
