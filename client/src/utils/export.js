// Exportação leve sem dependências pesadas: CSV, Excel (via HTML table), PDF (via print).

const downloadBlob = (content, filename, type) => {
  const blob = new Blob([content], { type })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}

const escapeCsv = (val) => {
  const s = val == null ? '' : String(val)
  if (/[",;\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`
  return s
}

export const exportCSV = (rows, columns, filename = 'export.csv') => {
  const header = columns.map((c) => c.label).join(';')
  const body = rows
    .map((r) => columns.map((c) => escapeCsv(typeof c.value === 'function' ? c.value(r) : r[c.key])).join(';'))
    .join('\n')
  // BOM para Excel reconhecer UTF-8
  downloadBlob('﻿' + header + '\n' + body, filename, 'text/csv;charset=utf-8')
}

export const exportExcel = (rows, columns, filename = 'export.xls') => {
  const header = columns.map((c) => `<th style="background:#059669;color:#fff;padding:8px;text-align:left;font-family:Inter,Arial;">${c.label}</th>`).join('')
  const body = rows
    .map(
      (r) =>
        `<tr>${columns
          .map((c) => `<td style="border:1px solid #e2e8f0;padding:6px;font-family:Inter,Arial;">${typeof c.value === 'function' ? c.value(r) ?? '' : r[c.key] ?? ''}</td>`)
          .join('')}</tr>`,
    )
    .join('')
  const html = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel"><head><meta charset="utf-8"></head><body><table cellspacing="0" style="border-collapse:collapse;font-size:12px;"><thead><tr>${header}</tr></thead><tbody>${body}</tbody></table></body></html>`
  downloadBlob(html, filename, 'application/vnd.ms-excel')
}

export const exportPDF = ({ title, subtitle, columns, rows, meta }) => {
  const win = window.open('', '_blank', 'width=900,height=650')
  if (!win) return
  const header = columns.map((c) => `<th style="padding:10px 8px;text-align:left;border-bottom:2px solid #059669;color:#0f172a;font-size:12px;">${c.label}</th>`).join('')
  const body = rows
    .map(
      (r) =>
        `<tr>${columns
          .map((c) => `<td style="padding:8px;border-bottom:1px solid #e2e8f0;font-size:12px;color:#334155;">${typeof c.value === 'function' ? c.value(r) ?? '' : r[c.key] ?? ''}</td>`)
          .join('')}</tr>`,
    )
    .join('')
  win.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>${title}</title>
  <style>
    *{font-family:Inter,Arial,sans-serif}
    body{padding:32px;color:#0f172a}
    .brand{display:flex;align-items:center;gap:10px;margin-bottom:4px}
    .logo{width:34px;height:34px;border-radius:9px;background:#059669;color:#fff;font-weight:800;display:flex;align-items:center;justify-content:center}
    h1{font-size:20px;margin:0}
    .sub{color:#64748b;font-size:13px;margin-bottom:24px}
    table{width:100%;border-collapse:collapse;margin-top:8px}
    .meta{display:flex;gap:32px;margin-top:24px;color:#64748b;font-size:12px}
    .meta b{color:#0f172a}
    @media print{.no-print{display:none}}
  </style></head><body>
  <div class="brand"><div class="logo">K</div><div><h1>${title}</h1><div class="sub">${subtitle || ''}</div></div></div>
  <table><thead><tr>${header}</tr></thead><tbody>${body}</tbody></table>
  <div class="meta">
    <span><b>Registros:</b> ${rows.length}</span>
    <span><b>Emitido em:</b> ${new Date().toLocaleString('pt-BR')}</span>
    ${meta ? `<span><b>${meta}</b></span>` : ''}
  </div>
  <script>window.onload=function(){setTimeout(function(){window.print()},300)}</script>
  </body></html>`)
  win.document.close()
}