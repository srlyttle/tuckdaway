#!/usr/bin/env node
/**
 * Google Keep → Tuckdaway import script
 *
 * Usage:
 *   node scripts/import-keep.mjs <path-to-keep-export-folder>
 *
 * The Keep export folder contains one JSON file per note (from Google Takeout).
 * This script parses them and outputs a seed SQL file at scripts/seed.sql
 * which can be loaded into the app's SQLite database.
 */

import fs from "fs";
import path from "path";
import crypto from "crypto";

const newId = () => crypto.randomUUID();
const now = Date.now();

const keepDir = process.argv[2];
if (!keepDir) {
  console.error("Usage: node scripts/import-keep.mjs <path-to-keep-export-folder>");
  process.exit(1);
}

if (!fs.existsSync(keepDir)) {
  console.error(`Directory not found: ${keepDir}`);
  process.exit(1);
}

const files = fs.readdirSync(keepDir).filter((f) => f.endsWith(".json"));
console.log(`Found ${files.length} Keep JSON files`);

const labelMap = new Map(); // name → id
const items = [];
const itemLabels = [];
let skipped = 0;

for (const file of files) {
  const raw = fs.readFileSync(path.join(keepDir, file), "utf8");
  let note;
  try {
    note = JSON.parse(raw);
  } catch {
    console.warn(`Skipping invalid JSON: ${file}`);
    continue;
  }

  if (note.isTrashed) {
    skipped++;
    continue;
  }

  // Extract URL and title from annotations
  const annotation = note.annotations?.[0];
  const url = annotation?.url ?? null;
  const annotationTitle = annotation?.title ?? null;

  const title = note.title?.trim() || annotationTitle?.trim() || null;
  const textContent = note.textContent?.trim() || null;

  // Skip empty notes with no useful content
  if (!title && !url && !textContent) {
    skipped++;
    continue;
  }

  const createdAt = note.createdTimestampUsec
    ? Math.floor(note.createdTimestampUsec / 1000)
    : now;
  const updatedAt = note.userEditedTimestampUsec
    ? Math.floor(note.userEditedTimestampUsec / 1000)
    : createdAt;

  const itemId = newId();

  items.push({
    id: itemId,
    title: title ? title.replace(/'/g, "''") : null,
    url: url ? url.replace(/'/g, "''") : null,
    textContent: textContent ? textContent.replace(/'/g, "''") : null,
    createdAt,
    updatedAt,
  });

  // Map labels
  for (const label of note.labels ?? []) {
    const name = label.name?.trim();
    if (!name) continue;
    if (!labelMap.has(name)) {
      labelMap.set(name, newId());
    }
    itemLabels.push({ itemId, labelId: labelMap.get(name) });
  }
}

console.log(`Parsed: ${items.length} items, ${labelMap.size} labels, ${skipped} skipped`);

// Build SQL
const lines = [];

lines.push("BEGIN TRANSACTION;");
lines.push("");

// Labels
for (const [name, id] of labelMap.entries()) {
  const safeName = name.replace(/'/g, "''");
  lines.push(
    `INSERT OR IGNORE INTO labels (id, name, created_at) VALUES ('${id}', '${safeName}', ${now});`
  );
}
lines.push("");

// Items (batch in chunks of 100)
for (const item of items) {
  const titleVal = item.title ? `'${item.title}'` : "NULL";
  const urlVal = item.url ? `'${item.url}'` : "NULL";
  const contentVal = item.textContent ? `'${item.textContent}'` : "NULL";
  lines.push(
    `INSERT OR IGNORE INTO items (id, title, url, text_content, is_archived, created_at, updated_at) ` +
      `VALUES ('${item.id}', ${titleVal}, ${urlVal}, ${contentVal}, 0, ${item.createdAt}, ${item.updatedAt});`
  );
}
lines.push("");

// Item labels
for (const il of itemLabels) {
  lines.push(
    `INSERT OR IGNORE INTO item_labels (item_id, label_id) VALUES ('${il.itemId}', '${il.labelId}');`
  );
}
lines.push("");
lines.push("COMMIT;");

const outPath = path.join("scripts", "seed.sql");
fs.writeFileSync(outPath, lines.join("\n"), "utf8");

console.log(`\nSQL seed written to ${outPath}`);
console.log(`  Items:      ${items.length}`);
console.log(`  Labels:     ${labelMap.size}`);
console.log(`  Item-Label: ${itemLabels.length}`);
console.log(`  Skipped:    ${skipped}`);
console.log("\nTo load into the app DB, see apple-setup.md for instructions.");
