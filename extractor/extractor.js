// PDF Report Extractor — client-side batch extraction to Excel.
// Uses vendored PDF.js (text extraction) + SheetJS (xlsx export). No network, no upload.

import * as pdfjsLib from "./vendor/pdf.min.mjs";
import { parseReport, FIELDS } from "./parser.js";
pdfjsLib.GlobalWorkerOptions.workerSrc = "./vendor/pdf.worker.min.mjs";

// Columns: source file + the extracted fields (order defines table & Excel columns).
const COLUMNS = ["Source file", ...FIELDS];

// ---------------------------------------------------------------------------
// PDF text extraction
// ---------------------------------------------------------------------------
async function extractText(file) {
  const buf = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: buf }).promise;
  let out = "";
  for (let p = 1; p <= pdf.numPages; p++) {
    const page = await pdf.getPage(p);
    const content = await page.getTextContent();
    // Rebuild lines using item positions so "label: value" pairs stay together.
    let lastY = null, line = "";
    const lines = [];
    for (const item of content.items) {
      const y = item.transform[5];
      if (lastY !== null && Math.abs(y - lastY) > 2) { lines.push(line); line = ""; }
      line += item.str;
      if (item.hasEOL) { lines.push(line); line = ""; lastY = null; }
      else lastY = y;
    }
    if (line) lines.push(line);
    out += lines.join("\n") + "\n";
  }
  return out;
}

// ---------------------------------------------------------------------------
// State + UI
// ---------------------------------------------------------------------------
let queue = [];      // File[]
let records = [];    // { "Source file": ..., ...FIELDS }

const $ = (id) => document.getElementById(id);
const dropzone = $("dropzone");
const fileInput = $("fileInput");

function refreshControls() {
  $("fileCount").textContent = queue.length;
  $("controls").classList.toggle("hidden", queue.length === 0);
}

function addFiles(files) {
  const pdfs = [...files].filter((f) => f.type === "application/pdf" || f.name.toLowerCase().endsWith(".pdf"));
  const seen = new Set(queue.map((f) => f.name + f.size));
  for (const f of pdfs) {
    const key = f.name + f.size;
    if (!seen.has(key)) { queue.push(f); seen.add(key); }
  }
  refreshControls();
}

// --- drag & drop / picker ---
$("browseBtn").addEventListener("click", (e) => { e.stopPropagation(); fileInput.click(); });
dropzone.addEventListener("click", () => fileInput.click());
dropzone.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") fileInput.click(); });
fileInput.addEventListener("change", () => { addFiles(fileInput.files); fileInput.value = ""; });
["dragenter", "dragover"].forEach((ev) =>
  dropzone.addEventListener(ev, (e) => { e.preventDefault(); dropzone.classList.add("drag"); }));
["dragleave", "drop"].forEach((ev) =>
  dropzone.addEventListener(ev, (e) => { e.preventDefault(); dropzone.classList.remove("drag"); }));
dropzone.addEventListener("drop", (e) => { if (e.dataTransfer?.files) addFiles(e.dataTransfer.files); });

$("clearBtn").addEventListener("click", () => {
  queue = []; records = [];
  refreshControls();
  $("results").classList.add("hidden");
});

// --- process ---
$("processBtn").addEventListener("click", async () => {
  if (!queue.length) return;
  $("processBtn").disabled = true;
  const progress = $("progress"), fill = $("barFill"), text = $("progressText");
  progress.classList.remove("hidden");
  records = [];
  const warnings = [];

  for (let i = 0; i < queue.length; i++) {
    const file = queue[i];
    text.textContent = `Processing ${file.name} (${i + 1}/${queue.length})…`;
    fill.style.width = `${Math.round((i / queue.length) * 100)}%`;
    try {
      const raw = await extractText(file);
      const parsed = parseReport(raw);
      if (!raw.trim()) warnings.push(`${file.name}: no text found (may be a scanned image — needs OCR).`);
      for (const rec of parsed) {
        const missing = FIELDS.filter((f) => !rec[f]);
        if (missing.length >= FIELDS.length) warnings.push(`${file.name}: no recognizable fields — unexpected layout.`);
        records.push({ "Source file": file.name, ...Object.fromEntries(FIELDS.map((f) => [f, rec[f] || ""])) });
      }
    } catch (err) {
      warnings.push(`${file.name}: failed to read (${err.message}).`);
    }
  }

  fill.style.width = "100%";
  progress.classList.add("hidden");
  $("processBtn").disabled = false;
  renderResults(warnings);
});

function renderResults(warnings) {
  const thead = document.querySelector("#dataTable thead");
  const tbody = document.querySelector("#dataTable tbody");
  thead.innerHTML = "<tr>" + COLUMNS.map((c) => `<th>${c}</th>`).join("") + "</tr>";
  tbody.innerHTML = records.map((rec, ri) => "<tr>" + COLUMNS.map((c) => {
    const val = rec[c] ?? "";
    if (c === "Source file") return `<td class="src">${escapeHtml(val)}</td>`;
    return `<td contenteditable data-row="${ri}" data-col="${escapeHtml(c)}" class="${val ? "" : "empty"}">${escapeHtml(val)}</td>`;
  }).join("") + "</tr>").join("");

  // sync edits back into records
  tbody.querySelectorAll("td[contenteditable]").forEach((td) => {
    td.addEventListener("input", () => {
      records[+td.dataset.row][td.dataset.col] = td.textContent.trim();
    });
  });

  $("patientCount").textContent = records.length;
  $("sourceCount").textContent = new Set(records.map((r) => r["Source file"])).size;

  const warnBox = $("warnings");
  if (warnings.length) {
    warnBox.innerHTML = `<strong>${warnings.length} note(s):</strong><ul>${warnings.map((w) => `<li>${escapeHtml(w)}</li>`).join("")}</ul>`;
    warnBox.classList.remove("hidden");
  } else warnBox.classList.add("hidden");

  $("results").classList.remove("hidden");
  $("results").scrollIntoView({ behavior: "smooth", block: "start" });
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

// --- exports ---
function timestamp() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}`;
}

$("xlsxBtn").addEventListener("click", () => {
  const ws = XLSX.utils.json_to_sheet(records, { header: COLUMNS });
  ws["!cols"] = COLUMNS.map((c) => ({ wch: Math.max(c.length, ...records.map((r) => String(r[c] || "").length)) + 2 }));
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Patients");
  XLSX.writeFile(wb, `patient-data-${timestamp()}.xlsx`);
});

$("csvBtn").addEventListener("click", () => {
  const ws = XLSX.utils.json_to_sheet(records, { header: COLUMNS });
  const csv = XLSX.utils.sheet_to_csv(ws);
  const blob = new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = `patient-data-${timestamp()}.csv`; a.click();
  URL.revokeObjectURL(url);
});
