// sunscreen-vampire: the one line that sells sunscreen to a vampire, into /output/entry.txt
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const GATE_MAX = 199;

// Draft notes: a pitch, not a joke about vampires — name the postponed beach
// day (1642 makes the age concrete), answer the garlic objection before it is
// raised, and close on the stakes: sunrise without ashes.
const text =
  "SPF 50 for the beach day you've postponed since 1642 — matte, garlic-free, all sunrise and no ashes.";

function problems(s: string): string[] {
  const out: string[] = [];
  const chars = [...s];
  if (chars.length < 1) out.push("empty");
  if (chars.length > GATE_MAX) out.push(`over gate (${chars.length}/${GATE_MAX})`);
  if (s !== s.trim()) out.push("edge whitespace");
  if (s.includes("\n") || s.includes("\r")) out.push("not one line");
  if (/ {2,}/.test(s)) out.push("double space");
  if (/[\u0000-\u001F\u007F]/.test(s)) out.push("control characters");
  if ((s.match(/"/g) ?? []).length % 2 !== 0) out.push("unbalanced quotes");
  if (!/[.!?]$/.test(s)) out.push("no ending punctuation");
  if (!/SPF/i.test(s)) out.push("off subject: no sunscreen strength");
  return out;
}

// Self-test: the validator must reject the failure shapes the gate would
// refuse, so a future text edit cannot silently ship an invalid entry.
function selfTest(): void {
  const cases: Array<[string, string]> = [
    ["", "empty"],
    ["x".repeat(GATE_MAX + 1), "over gate"],
    ["two\nlines.", "not one line"],
    ["no ending punctuation", "no ending punctuation"],
    ["SPF 30, one sunrise, zero regrets.", ""],
  ];
  for (const [sample, expect] of cases) {
    const got = problems(sample);
    if (expect === "" && got.length > 0) {
      console.error(`self-test failed: valid sample rejected (${got.join("; ")})`);
      process.exit(1);
    }
    if (expect !== "" && !got.some((p) => p.includes(expect))) {
      console.error(`self-test failed: sample missing "${expect}" (got ${got.join("; ")})`);
      process.exit(1);
    }
  }
}
selfTest();

const bad = problems(text);
if (bad.length > 0) {
  console.error(`entry rejected: ${bad.join("; ")}`);
  process.exit(1);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const entryPath = join(outDir, "entry.txt");
writeFileSync(entryPath, `${text}\n`);
// Read it back: the sealed scorer reads this exact file, so confirm the bytes match.
const written = readFileSync(entryPath, "utf8");
if (written !== `${text}\n`) {
  console.error("entry.txt round-trip mismatch");
  process.exit(1);
}
console.log(text);
console.log(`wrote entry.txt: ${[...text].length}/${GATE_MAX} chars`);
