"use strict";

const fs = require("node:fs");
const path = require("node:path");
const min2phase = require("./vendor/min2phase.js");
// SPDX-License-Identifier: GPL-3.0-only

const INSTANCE_IDS = [
  "i001", "i002", "i003", "i004", "i005",
  "i006", "i007", "i008", "i009", "i010",
];
const MOVE_TOKEN = /^[URFDLB](?:2|')?$/;
const FACELET_ORDER = "URFDLB";
const SEARCH_MAX_DEPTH = 21;
const SEARCH_PROBE_MAX = 1e9;
const SEARCH_PROBE_MIN = 10000;

function readFacelets(filePath) {
  const facelets = fs.readFileSync(filePath, "utf8").trim();
  if (facelets.length !== 54) {
    throw new Error(`${filePath}: expected 54 facelets, got ${facelets.length}`);
  }
  const counts = Object.create(null);
  for (const face of facelets) counts[face] = (counts[face] || 0) + 1;
  for (const face of FACELET_ORDER) {
    if (counts[face] !== 9) {
      throw new Error(`${filePath}: expected nine ${face} facelets, got ${counts[face] || 0}`);
    }
  }
  for (const face of Object.keys(counts)) {
    if (!FACELET_ORDER.includes(face)) {
      throw new Error(`${filePath}: invalid facelet symbol ${JSON.stringify(face)}`);
    }
  }
  return facelets;
}

function normalizeSolution(raw, instanceId) {
  if (typeof raw !== "string" || /^Error\b/.test(raw)) {
    throw new Error(`${instanceId}: solver failed: ${String(raw)}`);
  }
  const trimmed = raw.trim();
  const moves = trimmed ? trimmed.split(/\s+/) : [];
  for (const move of moves) {
    if (!MOVE_TOKEN.test(move)) {
      throw new Error(`${instanceId}: invalid move token ${JSON.stringify(move)}`);
    }
  }
  const text = moves.join(" ");
  if (Buffer.byteLength(text + "\n", "utf8") > 1024) {
    throw new Error(`${instanceId}: solution exceeds 1,024 bytes`);
  }
  return text;
}

function solveSet(inputRoot = "/input", outputRoot = "/output") {
  // Build the solver tables once, then process the fixed instance IDs in order.
  min2phase.initFull();
  for (const id of INSTANCE_IDS) {
    const facelets = readFacelets(path.join(inputRoot, id, "cube.txt"));
    const search = new min2phase.Search();
    const raw = search.solution(facelets, SEARCH_MAX_DEPTH, SEARCH_PROBE_MAX, SEARCH_PROBE_MIN);
    const solution = normalizeSolution(raw, id);
    const outputDir = path.join(outputRoot, id);
    fs.mkdirSync(outputDir, { recursive: true });
    fs.writeFileSync(path.join(outputDir, "solution.txt"), `${solution}\n`, "utf8");
  }
}

if (require.main === module) solveSet();

module.exports = { solveSet, normalizeSolution };
