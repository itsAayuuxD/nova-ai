import PDFDocument from 'pdfkit';

function cleanMd(line) {
  return String(line || '')
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/\*(.*?)\*/g, '$1')
    .replace(/`(.*?)`/g, '$1')
    .replace(/\$(.*?)\$/g, '$1')
    .replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, '($1)/($2)')
    .replace(/\\times/g, 'x')
    .replace(/\\cdot/g, '·')
    .trim();
}

export default function mountVexelPDF(app) {
  app.post('/api/pdf', (req, res) => {
    const title = String(req.body?.title || 'Vexel Notes').trim().slice(0, 80);
    const content = String(req.body?.content || '').trim().slice(0, 20000);
    if (!content) return res.status(400).json({ error: 'Empty content' });

    const safeFile = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'vexel-notes';
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${safeFile}.pdf"`);

    const doc = new PDFDocument({ margin: 48, size: 'A4' });
    doc.pipe(res);

    // Header banner
    doc.fillColor('#5b21b6').fontSize(18).font('Helvetica-Bold').text('Vexel by Aayuxd', { continued: true });
    doc.fillColor('#6b7280').fontSize(10).font('Helvetica').text('   ' + new Date().toLocaleDateString('en-IN'), { align: 'right' });
    doc.moveTo(48, doc.y + 4).lineTo(547, doc.y + 4).strokeColor('#7c3aed').lineWidth(1.5).stroke();
    doc.moveDown(1.2);

    // Title
    doc.fillColor('#111827').fontSize(15).font('Helvetica-Bold').text(title);
    doc.moveDown(0.6);

    const lines = content.split(/\r?\n/);
    for (const raw of lines) {
      const line = raw.trim();
      if (!line) { doc.moveDown(0.35); continue; }
      if (/^#{1,3}\s+/.test(line)) {
        doc.moveDown(0.4);
        doc.fillColor('#4c1d95').fontSize(12.5).font('Helvetica-Bold').text(cleanMd(line.replace(/^#{1,3}\s+/, '')));
        doc.moveDown(0.15);
      } else if (/^[-*•]\s+/.test(line)) {
        doc.fillColor('#1f2937').fontSize(10.5).font('Helvetica').text('• ' + cleanMd(line.replace(/^[-*•]\s+/, '')), { indent: 12, lineGap: 2 });
      } else if (/^\d+\.\s+/.test(line)) {
        doc.fillColor('#1f2937').fontSize(10.5).font('Helvetica').text(cleanMd(line), { indent: 8, lineGap: 2 });
      } else {
        doc.fillColor('#1f2937').fontSize(10.5).font('Helvetica').text(cleanMd(line), { lineGap: 2.5 });
      }
    }

    doc.end();
  });
}
