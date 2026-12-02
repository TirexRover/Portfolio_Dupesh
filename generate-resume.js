import fs from 'node:fs';
import { jsPDF } from 'jspdf';

const source = fs.readFileSync('resume.txt', 'utf8');
const lines = source.split(/\r?\n/);
const doc = new jsPDF({ format: 'a4', unit: 'pt' });
const pageWidth = doc.internal.pageSize.getWidth();
const pageHeight = doc.internal.pageSize.getHeight();
const left = 46;
const right = pageWidth - left;
const contentWidth = right - left;
const bottom = pageHeight - 42;
const accent = [18, 110, 108];
const ink = [31, 41, 47];
const muted = [91, 105, 111];
let y = 44;

doc.setTextColor(...ink);
doc.setFont('helvetica', 'bold');
doc.setFontSize(25);
doc.text(lines[0], left, y);
y += 17;
doc.setTextColor(...accent);
doc.setFont('helvetica', 'bold');
doc.setFontSize(10);
doc.text(lines[1], left, y);
y += 17;
doc.setTextColor(...muted);
doc.setFont('helvetica', 'normal');
doc.setFontSize(8.5);
doc.text(lines[2], left, y);
y += 12;
doc.text(lines[3], left, y);
y += 15;
doc.setDrawColor(...accent);
doc.setLineWidth(1.2);
doc.line(left, y, right, y);
y += 18;

const sectionTitles = new Set([
  'PROFESSIONAL SUMMARY',
  'TECHNICAL SKILLS',
  'PROFESSIONAL EXPERIENCE',
  'INDEPENDENT PROJECTS',
  'EDUCATION'
]);

function ensureSpace(height) {
  if (y + height > bottom) {
    doc.addPage();
    y = 44;
  }
}

function section(title) {
  ensureSpace(28);
  y += 5;
  doc.setTextColor(...accent);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.text(title, left, y);
  y += 4;
  doc.setDrawColor(205, 220, 219);
  doc.setLineWidth(0.6);
  doc.line(left, y, right, y);
  y += 13;
}

function paragraph(text, options = {}) {
  const { bold = false, size = 9, color = ink, indent = 0, gap = 4 } = options;
  doc.setFont('helvetica', bold ? 'bold' : 'normal');
  doc.setFontSize(size);
  doc.setTextColor(...color);
  const wrapped = doc.splitTextToSize(text, contentWidth - indent);
  const lineHeight = size + 3;
  ensureSpace(wrapped.length * lineHeight + gap);
  doc.text(wrapped, left + indent, y);
  y += wrapped.length * lineHeight + gap;
}

let activeSection = '';
for (const rawLine of lines.slice(5)) {
  const line = rawLine.trim();
  if (!line) continue;

  if (sectionTitles.has(line)) {
    activeSection = line;
    if (line === 'INDEPENDENT PROJECTS') {
      doc.addPage();
      y = 44;
    }
    section(line);
    continue;
  }

  if (line.startsWith('- ')) {
    const text = line.slice(2);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    const wrapped = doc.splitTextToSize(text, contentWidth - 14);
    const lineHeight = 12;
    ensureSpace(wrapped.length * lineHeight + 4);
    doc.setFillColor(...accent);
    doc.circle(left + 2, y - 3, 1.5, 'F');
    doc.setTextColor(...ink);
    doc.text(wrapped, left + 11, y);
    y += wrapped.length * lineHeight + 4;
    continue;
  }

  if (activeSection === 'TECHNICAL SKILLS') {
    paragraph(line, { size: 8.6, gap: 3 });
  } else if (activeSection === 'PROFESSIONAL SUMMARY') {
    paragraph(line, { size: 9.3, gap: 5 });
  } else if (activeSection === 'EDUCATION') {
    paragraph(line, { bold: line.includes('|'), size: 9, gap: 4 });
  } else {
    paragraph(line, { bold: line.includes('|'), size: line.includes('|') ? 9.2 : 8.5, color: line.includes('|') ? ink : muted, gap: line.includes('|') ? 3 : 7 });
  }
}

const pdf = Buffer.from(doc.output('arraybuffer'));
fs.writeFileSync('resume.pdf', pdf);
fs.writeFileSync('public/resume.pdf', pdf);
console.log(`Generated resume.pdf (${doc.getNumberOfPages()} pages) in the repository root and public/.`);