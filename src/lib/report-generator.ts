import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { ProcessedData } from './types';

const formatDate = (date: Date) => date.toLocaleDateString('en-IN');

export const generatePdf = (data: ProcessedData) => {
  const doc = new jsPDF();
  const { formData, scoreResult } = data; 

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

const generateDocxHtml = (data: ProcessedData): string => {
  const { formData, scoreResult } = data;

  const positivesList = scoreResult.positives.map(p => `<li>${p}</li>`).join('');
  const concernsList = scoreResult.concerns.length > 0
    ? scoreResult.concerns.map(c => `<li>${c}</li>`).join('')
    : '<li>No major concerns found. Well done!</li>';
  
  const breakdownRows = scoreResult.breakdown.map(cat => `
    <tr>
      <td style="border: 1px solid #dddddd; text-align: left; padding: 8px;">${cat.name}</td>
      <td style="border: 1px solid #dddddd; text-align: left; padding: 8px;">${cat.points} / ${cat.maxPoints}</td>
      <td style="border: 1px solid #dddddd; text-align: left; padding: 8px;">${cat.reason}</td>
    </tr>
  `).join('');

  // This specific HTML structure with XML namespaces is required for Word to correctly interpret the file.
  return `
    <html xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
      <head>
        <meta charset="utf-8">
        <title>StepIn Thin-file Report</title>
        <!--[if gte mso 9]>
        <xml>
          <w:WordDocument>
            <w:View>Print</w:View>
            <w:Zoom>100</w:Zoom>
          </w:WordDocument>
        </xml>
        <![endif]-->
        <style>
          body { font-family: sans-serif; }
          table { border-collapse: collapse; width: 100%; }
          th, td { border: 1px solid #dddddd; text-align: left; padding: 8px; }
          th { background-color: #f2f2f2; }
        </style>
      </head>
      <body>
        <h1>StepIn Thin-file Report</h1>
        <p><b>For:</b> ${formData.firstName} ${formData.lastName}</p>
        <p><b>Date:</b> ${new Date().toLocaleDateString('en-IN')}</p>
        <br/>
        <div style="text-align: center;">
          <h2>Your Thin-file Score</h2>
          <h3 style="font-size: 2em; margin: 0;">${scoreResult.totalScore} / 100</h3>
          <h4 style="font-size: 1.5em; margin-top: 5px;">${scoreResult.classification}</h4>
        </div>
        <br/>
        <h2>Summary</h2>
        <h3>Positives</h3>
        <ul>${positivesList}</ul>
        <h3>Concerns</h3>
        <ul>${concernsList}</ul>
        <br style="page-break-before: always" />
        <h2>Score Breakdown</h2>
        <table>
          <thead>
            <tr>
              <th>Category</th>
              <th>Points</th>
              <th>Reason</th>
            </tr>
          </thead>
          <tbody>
            ${breakdownRows}
          </tbody>
        </table>
      </body>
    </html>
  `;
};

export const generateDocx = (data: ProcessedData) => {
    const htmlString = generateDocxHtml(data);
    const blob = new Blob([htmlString], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
    
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `StepIn_Report_${data.formData.firstName}.docx`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
};
