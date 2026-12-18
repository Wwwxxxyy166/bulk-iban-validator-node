// Bulk IBAN validator: one candidate per input line, "<CC> VALID|INVALID"
// per output line. Reads the only file in /input, writes /output/<id>.out;
// argv[2]/argv[3] override the paths for local runs.
//
// Single pass over the raw bytes: spaces are skipped, a-z folded to A-Z,
// and the mod-97 checksum is accumulated digit by digit (letters expand to
// two digits, 10-35) with no big integers and no per-line allocation.
// The first four characters are held back and folded in at end of line,
// which is the ISO 13616 rearrangement. Non-ASCII bytes can never match
// the pattern, so they simply mark the line invalid; the two leading
// characters still decide the country code printed.
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';

let inPath = process.argv[2];
let outPath = process.argv[3];
if (!inPath) {
  const name = readdirSync('/input')[0];
  inPath = join('/input', name);
  if (!outPath) outPath = join('/output', name.replace(/\.in$/, '') + '.out');
}

const buf = readFileSync(inPath);
const n = buf.length;

// Every line ends with LF; a trailing partial line still counts.
let lines = 0;
for (let i = 0; i < n; i++) if (buf[i] === 10) lines++;
if (n > 0 && buf[n - 1] !== 10) lines++;

// Longest answer is "XX INVALID\n" (11 bytes).
const out = Buffer.alloc(lines * 11);
let o = 0;

let pos = 0; // characters kept so far on this line (spaces removed)
let c0 = -1; // first kept character, upper-cased
let c1 = -1; // second kept character, upper-cased
let bad = false; // pattern violated
let mod = 0; // checksum over characters from position 4 on
// Held-back first four characters: expanded value and its digit width.
const headVal = [0, 0, 0, 0];
const headMul = [10, 10, 10, 10];

function endLine() {
  let valid = false;
  if (!bad && pos >= 15 && pos <= 34) {
    let m = mod;
    for (let i = 0; i < 4; i++) m = (m * headMul[i] + headVal[i]) % 97;
    valid = m === 1;
  }
  if (c0 >= 65 && c0 <= 90 && c1 >= 65 && c1 <= 90) {
    out[o++] = c0;
    out[o++] = c1;
  } else {
    out[o++] = 88; // X
    out[o++] = 88;
    valid = false;
  }
  out[o++] = 32; // space
  if (valid) {
    out.write('VALID\n', o);
    o += 6;
  } else {
    out.write('INVALID\n', o);
    o += 8;
  }
  pos = 0;
  c0 = -1;
  c1 = -1;
  bad = false;
  mod = 0;
}

for (let i = 0; i < n; i++) {
  let ch = buf[i];
  if (ch === 10) {
    endLine();
    continue;
  }
  if (ch === 32) continue; // spaces are stripped
  if (ch >= 97 && ch <= 122) ch -= 32; // fold a-z to A-Z
  if (pos === 0) c0 = ch;
  else if (pos === 1) c1 = ch;
  if (!bad) {
    const isLetter = ch >= 65 && ch <= 90;
    const isDigit = ch >= 48 && ch <= 57;
    if (pos < 2 ? !isLetter : pos < 4 ? !isDigit : !(isLetter || isDigit)) {
      bad = true;
    } else if (pos < 4) {
      headVal[pos] = isLetter ? ch - 55 : ch - 48;
      headMul[pos] = isLetter ? 100 : 10;
    } else if (isLetter) {
      mod = (mod * 100 + ch - 55) % 97;
    } else {
      mod = (mod * 10 + ch - 48) % 97;
    }
  }
  pos++;
}
if (n > 0 && buf[n - 1] !== 10) endLine();

if (outPath) {
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, out.subarray(0, o));
} else {
  process.stdout.write(out.subarray(0, o));
}
