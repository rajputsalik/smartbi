/**
 * Export dashboard summary to PDF using jsPDF
 */
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';

export function downloadReportPDF({ summary, insights, forecast, topProducts, topRegion }) {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  let y = 20;

  doc.setFontSize(18);
  doc.text('Smart Business Intelligence Dashboard - Report', pageWidth / 2, y, { align: 'center' });
  y += 12;

  doc.setFontSize(12);
  doc.text(`Generated: ${new Date().toLocaleString()}`, pageWidth / 2, y, { align: 'center' });
  y += 15;

  if (summary) {
    doc.setFontSize(14);
    doc.text('KPI Summary', 14, y);
    y += 8;
    doc.setFontSize(10);
    doc.text(`Total Sales: $${Number(summary.totalSales || 0).toLocaleString()}`, 14, y);
    y += 6;
    doc.text(`Total Profit: $${Number(summary.totalProfit ?? 0).toLocaleString()}`, 14, y);
    y += 6;
    doc.text(`Growth: ${summary.growthPercent ?? 0}%`, 14, y);
    y += 6;
    doc.text(`Top Region: ${summary.topRegion || '—'}`, 14, y);
    y += 6;
    doc.text(`Top Product: ${summary.topProduct || '—'}`, 14, y);
    y += 12;
  }

  if (forecast?.nextMonthValue != null) {
    doc.setFontSize(14);
    doc.text('Forecast', 14, y);
    y += 8;
    doc.setFontSize(10);
    doc.text(`Next Month Predicted Sales: $${Number(forecast.nextMonthValue).toLocaleString()}`, 14, y);
    y += 12;
  }

  if (insights?.length) {
    doc.setFontSize(14);
    doc.text('Key Insights', 14, y);
    y += 8;
    doc.setFontSize(10);
    insights.slice(0, 6).forEach((insight) => {
      if (y > 270) { doc.addPage(); y = 20; }
      const line = `• ${insight.title}: ${insight.description}`;
      const lines = doc.splitTextToSize(line, pageWidth - 28);
      doc.text(lines, 14, y);
      y += lines.length * 5 + 2;
    });
    y += 8;
  }

  if (topProducts?.length) {
    if (y > 250) { doc.addPage(); y = 20; }
    doc.setFontSize(14);
    doc.text('Top Products', 14, y);
    y += 8;
    doc.autoTable({
      startY: y,
      head: [['Category', 'Sales']],
      body: topProducts.map((p) => [p.category, `$${Number(p.sales).toLocaleString()}`]),
      theme: 'grid',
      headStyles: { fillColor: [59, 130, 246] },
    });
    y = doc.lastAutoTable.finalY + 12;
  }

  doc.save('Smart-BI-Dashboard-Report.pdf');
}
