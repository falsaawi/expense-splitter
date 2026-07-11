# PDF Report Extractor

A self-contained web app that batch-extracts patient data from CENTOGENE-style
lab report PDFs and exports it to **Excel** (`.xlsx`) or **CSV**.

Everything runs **client-side in the browser** — PDFs are never uploaded to any
server, which matters for patient data.

## Fields extracted

`Patient name` · `Your ref` · `DOB` · `Sex` · `Patient no` · `Sample type` ·
`Order received` · `Order no`

Reports that contain **two patients** (e.g. couple/proband reports where values
are slash-joined: `1150124 / 1150130`) are automatically split into **two rows**.

## Usage

Open `index.html` (locally or once deployed) and:

1. Drag & drop one or many PDFs onto the upload area (or click *browse*).
2. Click **Extract data**.
3. Review the table — click any cell to correct a value.
4. Click **Export to Excel** (or **Export CSV**).

Locally, serve the folder (module scripts need HTTP, not `file://`):

```bash
python3 -m http.server 8000
# then open http://localhost:8000/extractor/
```

## How it works

- `vendor/pdf.min.mjs` + `vendor/pdf.worker.min.mjs` — [PDF.js](https://mozilla.github.io/pdf.js/), text extraction.
- `vendor/xlsx.full.min.js` — [SheetJS](https://sheetjs.com/), Excel/CSV export.
- `parser.js` — field parser (framework-free, unit-testable). Handles two report
  layouts, whitespace/kerning artifacts from PDF extraction, and the two-patient
  split. Numeric/date fields are format-normalized so stray column text doesn't
  leak in.
- `extractor.js` — UI glue (drag-drop, progress, table, export).

## Extending to new report formats

`parser.js` is the only file to touch. Add labels to the `LABELS` list and, if a
field needs shape-based cleanup, add a normalizer in `NORMALIZERS`. The parser is
tolerant of extra spaces inside labels and captures each value up to the next
known label, so most template variations work without code changes.

## Limitations

- Works on **text-based** PDFs. Scanned/image-only PDFs produce empty rows (the
  app flags them) — they would need an OCR step.
