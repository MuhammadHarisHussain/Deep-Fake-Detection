function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function row(label, value) {
  return `<div class="row"><span>${esc(label)}</span><strong>${esc(value)}</strong></div>`;
}

export function downloadAIReport({
  pageTitle = 'Deepfake Analysis Report',
  branding = 'Deepfake AI Detection',
  timestamp = new Date().toLocaleString(),
  imageDataUrl,
  resultLabel = 'N/A',
  confidence = 'N/A',
  probabilityRows = [],
  featureRows = [],
  heatmapDataUrl,
  explanation = 'AI-generated report based on current analysis output.',
  filename = 'deepfake-analysis-report.html',
}) {
  const probabilityHtml = probabilityRows.length
    ? probabilityRows.map((p) => row(p.label, p.value)).join('')
    : '<div class="muted">Probability snapshot not available.</div>';

  const featureHtml = featureRows.length
    ? featureRows.map((f) => row(f.label, f.value)).join('')
    : '<div class="muted">Facial feature analysis not available.</div>';

  const html = `<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <title>${esc(pageTitle)}</title>
    <style>
      body { margin:0; font-family: Inter, Segoe UI, Arial, sans-serif; background:#0b0f1a; color:#e5e7eb; padding:20px; }
      .container { max-width:980px; margin:0 auto; }
      .header { background:linear-gradient(135deg,#131a2a,#161024); border:1px solid #2c3650; border-radius:14px; padding:18px; margin-bottom:14px; }
      .title { font-size:22px; font-weight:700; margin:0 0 6px 0; color:#fff; }
      .subtitle { color:#98a2b3; font-size:13px; }
      .grid { display:grid; grid-template-columns: 1.2fr 1fr; gap:12px; }
      .card { background:linear-gradient(180deg,#111827,#0f172a); border:1px solid #273449; border-radius:12px; padding:14px; margin-bottom:12px; }
      .card h3 { margin:0 0 10px 0; font-size:14px; color:#c7d2fe; letter-spacing:0.02em; }
      .img { width:100%; border-radius:10px; border:1px solid #2e3b53; object-fit:cover; max-height:300px; background:#0b1220; }
      .row { display:flex; justify-content:space-between; gap:10px; border-bottom:1px solid #1f2937; padding:8px 0; font-size:13px; }
      .row span { color:#93a3b8; }
      .row strong { color:#f3f4f6; text-align:right; }
      .muted { color:#718198; font-size:13px; }
      .badge { display:inline-block; padding:4px 10px; border-radius:999px; background:#312e81; color:#c7d2fe; font-size:12px; margin-bottom:8px; }
      .footer { color:#64748b; font-size:12px; margin-top:6px; }
    </style>
  </head>
  <body>
    <div class="container">
      <div class="header">
        <div class="badge">${esc(branding)}</div>
        <h1 class="title">${esc(pageTitle)}</h1>
        <div class="subtitle">Generated: ${esc(timestamp)}</div>
      </div>
      <div class="grid">
        <div>
          <div class="card">
            <h3>Analyzed Image</h3>
            ${
              imageDataUrl
                ? `<img class="img" src="${imageDataUrl}" alt="Analyzed media" />`
                : '<div class="muted">Image preview unavailable.</div>'
            }
          </div>
          <div class="card">
            <h3>AI Explanation</h3>
            <div class="muted">${esc(explanation)}</div>
          </div>
        </div>
        <div>
          <div class="card">
            <h3>Result Summary</h3>
            ${row('Result Label', resultLabel)}
            ${row('Confidence', confidence)}
            ${row('Timestamp', timestamp)}
          </div>
          <div class="card">
            <h3>Probability Snapshot</h3>
            ${probabilityHtml}
          </div>
          <div class="card">
            <h3>Facial Feature Analysis</h3>
            ${featureHtml}
          </div>
        </div>
      </div>
      <div class="card">
        <h3>Heatmap</h3>
        ${
          heatmapDataUrl
            ? `<img class="img" src="${heatmapDataUrl}" alt="Heatmap" />`
            : '<div class="muted">Heatmap not available.</div>'
        }
      </div>
      <div class="footer">This report reflects frontend analysis results exactly as displayed.</div>
    </div>
  </body>
</html>`;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
