/**
 * Generate the ANSWERS env var JSON from a labeled test CSV (test_solved).
 *
 * Workflow:
 *   1. For each competition, prepare two CSVs:
 *      - {competition}_test.csv        → no label column, uploaded to Supabase storage (students download this)
 *      - {competition}_test_solved.csv → includes the label column, kept private (used to generate answer key)
 *
 *   2. Run this script against the solved CSV to generate the answer key JSON:
 *        node scripts/generate-answers.mjs titanic_test_solved.csv PassengerId Survived
 *        node scripts/generate-answers.mjs mushroom_test_solved.csv id class
 *        node scripts/generate-answers.mjs heart_test_solved.csv id target
 *
 *   3. Paste each output into .env.local:
 *        TITANIC_ANSWERS=<output>
 *        MUSHROOM_ANSWERS=<output>
 *        HEART_ANSWERS=<output>
 *
 * Usage:
 *   node scripts/generate-answers.mjs <path-to-solved-csv> [id-column] [label-column]
 *
 * Examples:
 *   node scripts/generate-answers.mjs titanic_test_solved.csv PassengerId Survived
 *   node scripts/generate-answers.mjs mushroom_test_solved.csv 0 1    # use column index
 *   node scripts/generate-answers.mjs heart_test_solved.csv          # auto-detects id + label
 */

import { readFileSync } from 'fs'
import { parse } from 'path'

const [,, csvPath, idArg, labelArg] = process.argv

if (!csvPath) {
    console.error('Usage: node scripts/generate-answers.mjs <csv-file> [id-column] [label-column]')
    process.exit(1)
}

const raw = readFileSync(csvPath, 'utf8')
const lines = raw.split(/\r?\n/).filter(l => l.trim())
if (lines.length < 2) {
    console.error('CSV has no data rows')
    process.exit(1)
}

// Parse header
const header = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, ''))

// Determine columns
const LABEL_NAMES = ['survived', 'label', 'target', 'class', 'prediction', 'output', 'y', 'result']

let idCol = idArg ? (isNaN(Number(idArg)) ? header.indexOf(idArg) : Number(idArg)) : 0
let labelCol = labelArg
    ? (isNaN(Number(labelArg)) ? header.indexOf(labelArg) : Number(labelArg))
    : header.findIndex(h => LABEL_NAMES.includes(h.toLowerCase()))

if (labelCol === -1) {
    labelCol = header.length - 1  // fall back to last column
}

console.error(`Using: id="${header[idCol]}" (col ${idCol}), label="${header[labelCol]}" (col ${labelCol})`)
console.error(`Parsing ${lines.length - 1} rows...`)

const answers = {}
for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(',').map(c => c.trim().replace(/^"|"$/g, ''))
    const id = cols[idCol]
    const label = cols[labelCol]
    if (id && label !== undefined && label !== '') {
        // Store numeric if possible, else string
        answers[id] = isNaN(Number(label)) ? label : Number(label)
    }
}

const count = Object.keys(answers).length
console.error(`Generated ${count} answer entries.`)
console.error(`Sample: ${JSON.stringify(Object.fromEntries(Object.entries(answers).slice(0, 3)))}`)
console.log(JSON.stringify(answers))
