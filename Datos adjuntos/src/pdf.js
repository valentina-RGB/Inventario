// jsPDF se carga solo al exportar (la app abre más rápido)

// size: '58' | '80' (tiquete térmico, blanco y negro) | 'letter' (hoja carta)
export async function buildPdf({ title, rows, size, label }) {
  const { jsPDF } = await import('jspdf')
  const today = new Date().toLocaleDateString('es-CO', { day: 'numeric', month: 'short', year: 'numeric' })
  let doc

  if (size === 'letter') {
    doc = new jsPDF({ unit: 'mm', format: 'letter' })
    const W = doc.internal.pageSize.getWidth()
    const H = doc.internal.pageSize.getHeight()
    let y = 24
    doc.setFont('helvetica', 'bold').setFontSize(22).setTextColor(45, 36, 48).text(title, 16, y)
    doc.setFont('helvetica', 'normal').setFontSize(11).setTextColor(138, 125, 134).text(today, 16, y + 7)
    doc.setDrawColor(232, 87, 139).setLineWidth(1).line(16, y + 12, W - 16, y + 12)
    y += 24
    doc.setFontSize(12).setTextColor(45, 36, 48).setFont('helvetica', 'bold')
    doc.text('Producto', 26, y)
    doc.text(label, W - 18, y, { align: 'right' })
    y += 11
    doc.setFont('helvetica', 'normal').setLineWidth(0.4).setDrawColor(150, 130, 140)
    for (const r of rows) {
      if (y > H - 18) { doc.addPage(); y = 20 }
      if (r.s && r.s !== 'ok') {
        doc.setFillColor(...(r.s === 'out' ? [253, 236, 234] : [255, 244, 227]))
        doc.roundedRect(14, y - 6, W - 28, 9, 2, 2, 'F')
      }
      doc.rect(17, y - 4.5, 5, 5)
      doc.text(r.t.slice(0, 70), 26, y)
      doc.text(r.r, W - 18, y, { align: 'right' })
      y += 11
    }
    if (!rows.length) doc.text('No hay productos.', 16, y)
    return doc
  }

  // Tiquete: 58 mm (área útil ~48 mm) u 80 mm (~72 mm). El largo depende de la lista.
  const W = size === '80' ? 80 : 58
  const M = size === '80' ? 4 : 5
  const fs = size === '80' ? 12 : 11
  const lh = fs * 0.42
  const bx = size === '80' ? 4 : 3.6
  const nameW = W - 2 * M - bx - 2.5 - 12

  const meas = new jsPDF({ unit: 'mm', format: [W, 200] }).setFont('helvetica', 'bold').setFontSize(fs)
  const lines = rows.map((r) => meas.splitTextToSize(r.t, nameW))
  const H = Math.max(60, 22 + lines.reduce((a, l) => a + l.length * lh + 3.2, 0) + 16)

  doc = new jsPDF({ unit: 'mm', format: [W, H] })
  doc.setTextColor(0).setDrawColor(0)
  const dashed = (y) => { doc.setLineWidth(0.3).setLineDashPattern([1, 1], 0).line(M, y, W - M, y).setLineDashPattern([], 0) }

  let y = M + 5
  doc.setFont('helvetica', 'bold').setFontSize(fs + 3).text(title.toUpperCase(), W / 2, y, { align: 'center' })
  y += 5
  doc.setFont('helvetica', 'normal').setFontSize(fs - 2).text(today, W / 2, y, { align: 'center' })
  y += 3.5
  dashed(y)
  y += 5.5
  doc.setFont('helvetica', 'bold').setFontSize(fs).setLineWidth(0.35)
  rows.forEach((r, k) => {
    const L = lines[k]
    doc.rect(M, y - bx + 0.6, bx, bx)
    doc.text(L, M + bx + 2.5, y)
    if (r.r) doc.text(r.r, W - M, y, { align: 'right' })
    y += L.length * lh + 3.2
  })
  if (!rows.length) {
    doc.setFont('helvetica', 'normal').text('No hay productos.', W / 2, y, { align: 'center' })
    y += lh + 3
  }
  dashed(y - 1)
  doc.setFont('helvetica', 'normal').setFontSize(fs - 2)
    .text(`${rows.length} producto${rows.length === 1 ? '' : 's'}`, W / 2, y + 4, { align: 'center' })
  return doc
}

// En Android abre "Compartir" (ahí eliges RawBT o la app de tu impresora); si no, descarga.
export async function sharePdf(doc, filename) {
  const blob = doc.output('blob')
  const file = new File([blob], filename, { type: 'application/pdf' })
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: filename })
      return 'shared'
    } catch (e) {
      if (e?.name === 'AbortError') return 'cancel'
    }
  }
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(a.href), 4000)
  return 'downloaded'
}
