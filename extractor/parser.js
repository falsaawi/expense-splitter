// Field parser for CENTOGENE-style lab reports.
// Framework-free (no DOM) so it can be unit-tested under Node and imported by the browser app.
//
// Handles:
//   • Inline layout   — "Patient no.: X, First Name: Y, Last Name: Z"
//   • Two-column labeled layout — two fields per visual line, values slash-joined for 2 patients
//   • PDF.js kerning artifacts — e.g. "Sample" extracted as "Sam ple"

export const FIELDS = [
  "Patient name", "Your ref", "DOB", "Sex",
  "Patient no", "Sample type", "Order received", "Order no",
];

// Labels used both to locate a field and as boundaries where a value ends.
const LABELS = [
  "Patient name", "Patient no", "First Name", "Last Name", "Your ref", "Sex",
  "DOB", "Sample collection date", "Sample collection", "Sample type",
  "Order received", "Order no", "Test", "Report type", "Report date",
  "Clinical information", "Whole Exome", "Date",
];

const SPLIT = /\s+\/\s+/; // separates two patients ("A / B"); leaves "R6508/16" intact

export const clean = (s) =>
  (s || "").replace(/\s+/g, " ").replace(/^[\s.,;:]+|[\s.,;:]+$/g, "").trim();

// Build a whitespace-tolerant pattern for a label, so "Sample type" still matches "Sam ple  type".
function lab(text) {
  return text
    .split("")
    .map((ch) => (ch === " " ? "\\s+" : ch.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")))
    .join("\\s*");
}

const BOUND = "(?:" + LABELS.map(lab).join("|") + ")";
// A value ends at end-of-string or just before the next label (optionally after a comma).
const STOP = "(?=(?:\\s*,?\\s*" + BOUND + "[^:\\n]{0,25}:)|\\s*$)";

// Extract a single field's raw value by its label.
function field(flat, label) {
  const re = new RegExp(lab(label) + "[^:]{0,25}:\\s*([\\s\\S]+?)" + STOP, "i");
  const m = flat.match(re);
  return m ? clean(m[1]) : "";
}

const splitPatients = (value) => (value ? value.split(SPLIT).map(clean) : []);

// --- format-aware cleanup, tolerant of left-column text bleeding into a value ---
const firstDate = (s) => {
  const m = (s || "").match(/\d{1,2}[.\s]\s*[A-Za-z]{3,}\.?\s*\d{4}|\d{1,2}\.\d{1,2}\.\d{4}/);
  return m ? clean(m[0]) : clean(s);
};
const digits = (s) => {
  const m = (s || "").match(/\d+/);
  return m ? m[0] : clean(s);
};
const sampleOnly = (s) => clean((s || "").replace(/\s*\/\s*\d.*$/, "")); // drop trailing "/ collection date"
const firstWord = (s) => clean((s || "").split(/[\s,]+/)[0] || "");

const NORMALIZERS = {
  "Patient no": digits,
  "Order no": digits,
  "DOB": firstDate,
  "Order received": firstDate,
  "Sample type": sampleOnly,
  "Sex": firstWord,
};
const norm = (fieldName, value) =>
  NORMALIZERS[fieldName] ? NORMALIZERS[fieldName](value) : clean(value);

export function parseReport(rawText) {
  const flat = (rawText || "").replace(/\s+/g, " ");

  // Layout A — inline "First Name:"/"Last Name:" present.
  if (/First\s*Name\s*:/i.test(flat) && /Last\s*Name\s*:/i.test(flat)) {
    const firstName = field(flat, "First Name");
    const lastName = field(flat, "Last Name");
    return [{
      "Patient name": clean(`${firstName} ${lastName}`),
      "Your ref": norm("Your ref", field(flat, "Your ref")),
      "DOB": norm("DOB", field(flat, "DOB")),
      "Sex": norm("Sex", field(flat, "Sex")),
      "Patient no": norm("Patient no", field(flat, "Patient no")),
      "Sample type": norm("Sample type", field(flat, "Sample type")),
      "Order received": norm("Order received", field(flat, "Order received")),
      "Order no": norm("Order no", field(flat, "Order no")),
    }];
  }

  // Layout B — labeled block; values may be slash-joined for two patients.
  const perPatient = {
    "Patient name": splitPatients(field(flat, "Patient name")),
    "Your ref": splitPatients(field(flat, "Your ref")),
    "DOB": splitPatients(field(flat, "DOB")),
    "Sex": splitPatients(field(flat, "Sex")),
    "Patient no": splitPatients(field(flat, "Patient no")),
    "Order no": splitPatients(field(flat, "Order no")),
  };
  const shared = {
    "Sample type": norm("Sample type", field(flat, "Sample type")),
    "Order received": norm("Order received", field(flat, "Order received")),
  };

  const n = Math.max(1, ...Object.values(perPatient).map((v) => v.length));
  const rows = [];
  for (let i = 0; i < n; i++) {
    const row = {};
    for (const [f, vals] of Object.entries(perPatient)) {
      const raw = vals[i] ?? (vals.length === 1 ? vals[0] : "");
      row[f] = norm(f, raw);
    }
    row["Sample type"] = shared["Sample type"];
    row["Order received"] = shared["Order received"];
    rows.push(row);
  }

  const hasAny = rows.some((r) => FIELDS.some((f) => r[f]));
  return hasAny ? rows : [Object.fromEntries(FIELDS.map((f) => [f, ""]))];
}
