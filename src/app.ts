import dotenv from 'dotenv';
dotenv.config();

import express, { Request, Response, NextFunction } from 'express';
import routes from './routes';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(express.json());
app.use('/api', routes);

app.get('/', (_req: Request, res: Response) => {
  res.send(`<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Procesador Excel</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #f5f5f5; color: #333; padding: 24px; }
  .container { max-width: 1200px; margin: 0 auto; }
  h1 { margin-bottom: 8px; font-size: 24px; }
  p.sub { color: #666; margin-bottom: 20px; }
  .upload-box { background: #fff; border: 2px dashed #ccc; border-radius: 8px; padding: 32px; text-align: center; margin-bottom: 20px; transition: border-color .2s; }
  .upload-box.dragover { border-color: #4a90d9; background: #f0f6ff; }
  .upload-box input { display: none; }
  .upload-btn { display: inline-block; background: #4a90d9; color: #fff; padding: 10px 24px; border-radius: 6px; cursor: pointer; font-size: 14px; }
  .upload-btn:hover { background: #357abd; }
  .upload-box p { margin-top: 12px; font-size: 13px; color: #888; }
  #status { margin: 12px 0; font-size: 14px; }
  #status.error { color: #d32f2f; }
  #status.loading { color: #4a90d9; }
  .summary { background: #fff; border-radius: 8px; padding: 16px 20px; margin-bottom: 16px; box-shadow: 0 1px 3px rgba(0,0,0,.08); display: flex; gap: 24px; flex-wrap: wrap; }
  .summary-item { font-size: 14px; }
  .summary-item strong { display: block; font-size: 24px; color: #4a90d9; }
  .table-wrap { background: #fff; border-radius: 8px; overflow-x: auto; box-shadow: 0 1px 3px rgba(0,0,0,.08); }
  table { width: 100%; border-collapse: collapse; font-size: 13px; }
  th { background: #f8f9fa; text-align: left; padding: 10px 12px; border-bottom: 2px solid #dee2e6; font-weight: 600; white-space: nowrap; }
  td { padding: 8px 12px; border-bottom: 1px solid #eee; white-space: nowrap; }
  tr:hover td { background: #f8f9fa; }
  .fade-in { animation: fadeIn .3s ease; }
  @keyframes fadeIn { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: translateY(0); } }
  .pagination { padding: 12px; text-align: center; font-size: 13px; color: #666; border-top: 1px solid #eee; }
</style>
</head>
<body>
<div class="container">
  <h1>Procesador de Excel</h1>
  <p class="sub">Subí un archivo Excel para transformar sus columnas en registros individuales.</p>

  <div class="upload-box" id="dropZone">
    <label class="upload-btn" for="fileInput">Seleccionar archivo</label>
    <input type="file" id="fileInput" accept=".xlsx,.xls">
    <p>o arrastrá y soltá un archivo .xlsx o .xls aquí</p>
  </div>

  <div id="status"></div>
  <div id="results" style="display:none">
    <div class="summary" id="summary"></div>
    <div class="table-wrap" id="tableWrap"></div>
  </div>
</div>

<script>
const dropZone = document.getElementById('dropZone');
const fileInput = document.getElementById('fileInput');
const statusEl = document.getElementById('status');
const resultsEl = document.getElementById('results');
const summaryEl = document.getElementById('summary');
const tableWrap = document.getElementById('tableWrap');

function setStatus(msg, type) {
  statusEl.textContent = msg;
  statusEl.className = type || '';
}

function uploadFile(file) {
  if (!file) return;
  const ext = file.name.split('.').pop().toLowerCase();
  if (!['xlsx', 'xls'].includes(ext)) {
    setStatus('Solo se permiten archivos .xlsx o .xls', 'error');
    return;
  }
  setStatus('Subiendo y procesando archivo...', 'loading');
  const form = new FormData();
  form.append('file', file);
  fetch('/api/excel/process', { method: 'POST', body: form })
    .then(async r => {
      if (!r.ok) { const e = await r.json(); throw new Error(e.error || e.details || 'Error del servidor'); }
      return r.json();
    })
    .then(json => {
      setStatus('');
      resultsEl.style.display = 'block';
      const records = json.data || [];
      const total = json.total || records.length;
      const first100 = records.slice(0, 100);

      summaryEl.innerHTML = \`
        <div class="summary-item"><strong>\${total.toLocaleString()}</strong> Total registros</div>
        <div class="summary-item"><strong>\${records.length > 0 ? records[0].fecha_inicio : '-'}</strong> Fecha inicio</div>
        <div class="summary-item"><strong>\${records.length > 0 ? records[records.length-1].fecha_inicio : '-'}</strong> Fecha fin</div>
      \`;

      if (first100.length === 0) {
        tableWrap.innerHTML = '<p style="padding:20px;text-align:center;color:#888">No se generaron registros.</p>';
        return;
      }

      const cols = ['fecha_inicio', 'fecha_fin', 'block_name', 'data_type', 'value'];
      const headers = cols.map(c => '<th>' + c + '</th>').join('');
      const rows = first100.map(r => '<tr>' + cols.map(c => '<td>' + (r[c] ?? '') + '</td>').join('') + '</tr>').join('');
      const extra = total > 100 ? \`<div class="pagination">Mostrando 100 de \${total.toLocaleString()} registros</div>\` : '';
      tableWrap.innerHTML = \`<table><thead><tr>\${headers}</tr></thead><tbody>\${rows}</tbody></table>\${extra}\`;
    })
    .catch(err => {
      setStatus('Error: ' + err.message, 'error');
    });
}

fileInput.addEventListener('change', () => uploadFile(fileInput.files[0]));

dropZone.addEventListener('dragover', e => { e.preventDefault(); dropZone.classList.add('dragover'); });
dropZone.addEventListener('dragleave', () => dropZone.classList.remove('dragover'));
dropZone.addEventListener('drop', e => {
  e.preventDefault();
  dropZone.classList.remove('dragover');
  const files = e.dataTransfer.files;
  if (files.length) uploadFile(files[0]);
});
</script>
</body>
</html>`);
});

app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error('[ERROR]', err.message);

  if (err.message.includes('Solo se permiten')) {
    res.status(400).json({ error: err.message });
    return;
  }
  if (err.message.includes('No se envió')) {
    res.status(400).json({ error: err.message });
    return;
  }

  res.status(500).json({
    error: 'Error interno del servidor',
    details: err.message,
  });
});

app.listen(PORT, () => {
  console.log(`[INFO] Servidor corriendo en http://localhost:${PORT}`);
});

export default app;
