import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

type Rule = { name: string; test: (line: string) => boolean };

const apology =
  "Please accept my sincerest apologies for deleting production; I have left the backup, the incident report, and my resignation in alphabetical order.";

const mustContain = ["Please", "apologies", "deleting production", "backup", "incident report", "resignation"];
const mustNotContain = ["oops", "my bad", "lol", "not my fault", "someone else"];

const rules: Rule[] = [
  { name: "length within 280", test: (l) => l.length > 0 && l.length <= 280 },
  { name: "exactly one line", test: (l) => l.split("\n").length === 1 && !l.includes("\r") },
  { name: "ASCII only", test: (l) => /^[\x00-\x7F]*$/.test(l) },
  { name: "polite opening", test: (l) => l.startsWith("Please ") },
  { name: "ends with period", test: (l) => l.endsWith(".") },
  { name: "contains required phrases", test: (l) => mustContain.every((p) => l.includes(p)) },
  {
    name: "contains no flippant phrases",
    test: (l) => mustNotContain.every((p) => !l.toLowerCase().includes(p)),
  },
  { name: "no double spaces", test: (l) => !l.includes("  ") },
  { name: "exactly one semicolon", test: (l) => (l.match(/;/g) ?? []).length === 1 },
  {
    // The closing gag promises alphabetical order, so verify the three
    // left-behind items really do appear in alphabetical sequence.
    name: "items listed in alphabetical order",
    test: (l) => {
      const items = ["backup", "incident report", "resignation"];
      const sorted = [...items].sort();
      if (items.some((item, i) => item !== sorted[i])) return false;
      const positions = items.map((item) => l.indexOf(item));
      return positions.every((pos, i) => pos >= 0 && (i === 0 || pos > positions[i - 1]));
    },
  },
  {
    // Politeness is the whole brief: the apology must land before the
    // confession, and the formal "sincerest" must not be downgraded.
    name: "apology precedes confession",
    test: (l) =>
      l.includes("sincerest apologies") &&
      l.indexOf("apologies") < l.indexOf("deleting production"),
  },
];

for (const rule of rules) {
  if (!rule.test(apology)) {
    throw new Error(`delete-prod-please-line failed rule: ${rule.name}`);
  }
}

const outputDir = process.env.MAKEFUN_OUTPUT_DIR;
if (!outputDir) {
  throw new Error("MAKEFUN_OUTPUT_DIR must be set");
}

mkdirSync(outputDir, { recursive: true });
const filePath = resolve(outputDir, "entry.txt");
const text = apology + "\n";
writeFileSync(filePath, text, "utf8");

const roundTrip = readFileSync(filePath, "utf8");
if (roundTrip !== text) {
  throw new Error("entry.txt did not round-trip byte-identically");
}

process.stdout.write(text);
