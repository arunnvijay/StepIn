import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Packer, Document, Paragraph, TextRun, HeadingLevel, Table, TableRow, TableCell, WidthType, BorderStyle } from 'docx';
import { saveAs } from 'file-saver';
import type { ProcessedData } from './types';

const formatDate = (date: Date) => date.toLocaleDateString('en-IN');

export const generatePdf = (data: ProcessedData) => {
  const doc = new jsPDF();
  const { formData, scoreResult, docCounts } = data; // Recommendations are fetched async, so not included here.

  // Header
  doc.setFontSize(22);
  doc.text('StepIn Thin-file Report', 14, 20);
  doc.setFontSize(12);
  doc.text(`For: ${formData.firstName} ${formData.lastName}`, 14, 28);
  doc.text(`Date: ${new Date().toLocaleDateString('en-IN')}`, 14, 34);

  // Score
  doc.setFontSize(18);
  doc.text('Your Thin-file Score', 105, 50, { align: 'center' });
  doc.setFontSize(40);
  doc.text(`${scoreResult.totalScore}`, 105, 65, { align: 'center' });
  doc.setFontSize(16);
  doc.text(scoreResult.classification, 105, 75, { align: 'center' });
  
  let currentY = 90;

  // Positives & Concerns
  doc.setFontSize(16);
  doc.text('Summary', 14, currentY);
  currentY += 8;
  doc.setFontSize(12);
  doc.text('Positives:', 14, currentY);
  scoreResult.positives.forEach((p, i) => {
    doc.text(`- ${p}`, 18, currentY + 6 * (i + 1));
  });
  currentY += 6 * (scoreResult.positives.length + 1);
  
  doc.text('Concerns:', 105, currentY - 6 * (scoreResult.positives.length + 1));
  if (scoreResult.concerns.length > 0) {
    scoreResult.concerns.forEach((c, i) => {
      doc.text(`- ${c}`, 109, currentY - 6 * (scoreResult.positives.length - (i)));
    });
  } else {
    doc.text('- No major concerns found.', 109, currentY - 6 * scoreResult.positives.length);
  }

  currentY += 10;
  
  // Score Breakdown
  doc.addPage();
  currentY = 20;
  doc.setFontSize(16);
  doc.text('Score Breakdown', 14, currentY);
  currentY += 10;

  autoTable(doc, {
    startY: currentY,
    head: [['Category', 'Points', 'Reason']],
    body: scoreResult.breakdown.map(cat => [cat.name, `${cat.points} / ${cat.maxPoints}`, cat.reason]),
    theme: 'striped',
    headStyles: { fillColor: [45, 65, 52] },
  });

  doc.save(`StepIn_Report_${formData.firstName}.pdf`);
};


export const generateDocx = async (data: ProcessedData) => {
  const { formData, scoreResult } = data;

  const doc = new Document({
    sections: [{
      children: [
        new Paragraph({
          text: 'StepIn Thin-file Report',
          heading: HeadingLevel.TITLE,
        }),
        new Paragraph({
          children: [
            new TextRun({ text: `For: ${formData.firstName} ${formData.lastName}`, break: 1 }),
            new TextRun({ text: `Date: ${new Date().toLocaleDateString('en-IN')}`, break: 1 }),
          ],
        }),

        new Paragraph({
          children: [new TextRun({ text: '' })], // Spacer
        }),
        
        new Paragraph({
          text: 'Your Thin-file Score',
          heading: HeadingLevel.HEADING_1,
          alignment: 'center' as any,
        }),
        new Paragraph({
          text: `${scoreResult.totalScore} / 100`,
          heading: HeadingLevel.HEADING_2,
           alignment: 'center' as any,
        }),
        new Paragraph({
          text: scoreResult.classification,
          heading: HeadingLevel.HEADING_3,
          alignment: 'center' as any,
        }),
        
        new Paragraph({
          children: [new TextRun({ text: '' })], // Spacer
        }),

        new Paragraph({ text: 'Summary', heading: HeadingLevel.HEADING_1 }),
        new Paragraph({ text: 'Positives', heading: HeadingLevel.HEADING_2 }),
        ...scoreResult.positives.map(p => new Paragraph({ text: p, bullet: { level: 0 } })),
        
        new Paragraph({ text: 'Concerns', heading: HeadingLevel.HEADING_2 }),
        ...(scoreResult.concerns.length > 0 
            ? scoreResult.concerns.map(c => new Paragraph({ text: c, bullet: { level: 0 } }))
            : [new Paragraph({ text: 'No major concerns found. Well done!', bullet: { level: 0 } } )]),

        new Paragraph({ text: 'Score Breakdown', heading: HeadingLevel.HEADING_1, pageBreakBefore: true }),
        new Table({
          width: {
              size: 100,
              type: WidthType.PERCENTAGE,
          },
          rows: [
            new TableRow({
              children: [
                new TableCell({ children: [new Paragraph('Category')] }),
                new TableCell({ children: [new Paragraph('Points')] }),
                new TableCell({ children: [new Paragraph('Reason')] }),
              ],
            }),
            ...scoreResult.breakdown.map(cat => new TableRow({
              children: [
                new TableCell({ children: [new Paragraph(cat.name)] }),
                new TableCell({ children: [new Paragraph(`${cat.points} / ${cat.maxPoints}`)] }),
                new TableCell({ children: [new Paragraph(cat.reason)] }),
              ]
            }))
          ],
        }),
      ],
    }],
  });

  const blob = await Packer.toBlob(doc);
  saveAs(blob, `StepIn_Report_${formData.firstName}.docx`);
};
