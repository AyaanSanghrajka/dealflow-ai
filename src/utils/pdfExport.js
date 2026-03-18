// PDF export using jsPDF — generates a clean institutional memo
import jsPDF from 'jspdf'

function addWrappedText(doc, text, x, y, maxWidth, lineHeight = 6) {
  const lines = doc.splitTextToSize(text, maxWidth)
  doc.text(lines, x, y)
  return y + lines.length * lineHeight
}

export async function exportToPDF(company, rationale) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
  const W = 210
  const H = 297
  const margin = 20
  const contentW = W - margin * 2
  let y = margin

  // Background
  doc.setFillColor(10, 14, 26)
  doc.rect(0, 0, W, H, 'F')

  // Header bar
  doc.setFillColor(15, 22, 41)
  doc.rect(0, 0, W, 48, 'F')
  doc.setDrawColor(0, 163, 255)
  doc.setLineWidth(0.3)
  doc.line(0, 48, W, 48)

  // Logo / firm label
  doc.setFillColor(0, 119, 204)
  doc.roundedRect(margin, 12, 8, 8, 1, 1, 'F')
  doc.setFontSize(7)
  doc.setTextColor(255, 255, 255)
  doc.setFont('helvetica', 'bold')
  doc.text('DF', margin + 1.8, 17.8)

  doc.setFontSize(14)
  doc.setTextColor(226, 232, 240)
  doc.text('DealFlow AI', margin + 11, 17.5)
  doc.setFontSize(7)
  doc.setTextColor(0, 163, 255)
  doc.setFont('helvetica', 'normal')
  doc.text('ACQUISITION ANALYSIS MEMO', margin + 11, 22.5)

  // Date
  const date = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
  doc.setFontSize(7)
  doc.setTextColor(74, 85, 104)
  doc.text(`Prepared: ${date}`, W - margin, 18, { align: 'right' })
  doc.text('CONFIDENTIAL — FOR INTERNAL USE ONLY', W - margin, 23, { align: 'right' })

  y = 56

  // Company name + ticker
  doc.setFontSize(22)
  doc.setFont('helvetica', 'bold')
  doc.setTextColor(226, 232, 240)
  doc.text(company.name, margin, y)

  doc.setFontSize(10)
  doc.setTextColor(0, 163, 255)
  doc.setFont('courier', 'bold')
  doc.text(`[${company.symbol}] · ${company.sector || ''} · ${company.exchange || 'NYSE'}`, margin, y + 6)
  y += 16

  // Divider
  doc.setDrawColor(30, 45, 74)
  doc.setLineWidth(0.3)
  doc.line(margin, y, W - margin, y)
  y += 8

  // Key Metrics grid (2 rows × 4 cols)
  const metrics = [
    { label: 'REVENUE (TTM)', value: `$${company.revenueM?.toFixed(0)}M` },
    { label: 'EBITDA (TTM)', value: `$${company.ebitdaM?.toFixed(0)}M` },
    { label: 'EBITDA MARGIN', value: `${company.ebitdaMargin?.toFixed(1)}%` },
    { label: 'REV. GROWTH', value: `${company.revenueGrowth > 0 ? '+' : ''}${company.revenueGrowth?.toFixed(1)}%` },
    { label: 'FREE CASH FLOW', value: `$${company.freeCashFlowM?.toFixed(0)}M` },
    { label: 'NET DEBT / EBITDA', value: `${company.leverage?.toFixed(1)}x` },
    { label: 'MARKET CAP', value: `$${(company.marketCapM / 1000)?.toFixed(1)}B` },
    { label: 'EV / EBITDA', value: `${company.evEbitda?.toFixed(1)}x` },
  ]

  const colW = contentW / 4
  const rowH = 16
  doc.setDrawColor(30, 45, 74)
  doc.setLineWidth(0.2)

  metrics.forEach((m, idx) => {
    const col = idx % 4
    const row = Math.floor(idx / 4)
    const mx = margin + col * colW
    const my = y + row * rowH

    // Card bg
    doc.setFillColor(17, 24, 39)
    doc.roundedRect(mx + 1, my, colW - 2, rowH - 1, 1, 1, 'F')

    // Label
    doc.setFontSize(6)
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(74, 85, 104)
    doc.text(m.label, mx + 4, my + 5)

    // Value
    doc.setFontSize(10)
    doc.setFont('courier', 'bold')
    doc.setTextColor(226, 232, 240)
    doc.text(m.value || '—', mx + 4, my + 12)
  })

  y += rowH * 2 + 8

  // Divider
  doc.setDrawColor(30, 45, 74)
  doc.line(margin, y, W - margin, y)
  y += 8

  // Rationale sections
  const sections = [
    { key: 'Investment Thesis', label: 'INVESTMENT THESIS', color: [0, 163, 255] },
    { key: 'Value Creation Levers', label: 'VALUE CREATION LEVERS', color: [16, 185, 129] },
    { key: 'Key Risks', label: 'KEY RISKS', color: [239, 68, 68] },
    { key: 'Valuation Snapshot', label: 'VALUATION SNAPSHOT', color: [245, 197, 24] },
  ]

  for (const s of sections) {
    if (y > H - 40) {
      doc.addPage()
      doc.setFillColor(10, 14, 26)
      doc.rect(0, 0, W, H, 'F')
      y = margin
    }

    // Section label
    doc.setFontSize(7)
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(...s.color)
    doc.text(s.label, margin, y)

    // Accent line
    doc.setDrawColor(...s.color)
    doc.setLineWidth(0.4)
    doc.line(margin, y + 1.5, margin + 30, y + 1.5)

    y += 6

    const content = rationale?.[s.key] || 'Analysis not available.'
    doc.setFontSize(8)
    doc.setFont('helvetica', 'normal')
    doc.setTextColor(148, 163, 184)
    y = addWrappedText(doc, content, margin, y, contentW, 5)
    y += 8
  }

  // Footer
  doc.setFillColor(15, 22, 41)
  doc.rect(0, H - 12, W, 12, 'F')
  doc.setDrawColor(30, 45, 74)
  doc.setLineWidth(0.2)
  doc.line(0, H - 12, W, H - 12)
  doc.setFontSize(6)
  doc.setTextColor(45, 63, 95)
  doc.setFont('helvetica', 'normal')
  doc.text('DealFlow AI • Powered by Financial Modeling Prep + Claude AI • For illustrative purposes only. Not investment advice.', margin, H - 4)
  doc.text(`${date}`, W - margin, H - 4, { align: 'right' })

  doc.save(`DealFlow_${company.symbol}_${new Date().toISOString().slice(0, 10)}.pdf`)
}
