import { PortfolioData } from '../types/portfolio.ts';

/**
 * Generates a valid, clean, multi-section PDF 1.4 CV directly from Cherif Balde's
 * live portfolio data without requiring heavy external PDF dependencies.
 */

function toWinAnsiHex(text: string): string {
  // Normalize common Unicode characters not in Windows-1252
  const normalized = text
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u2026/g, '...')
    .replace(/\u00AB/g, '"')
    .replace(/\u00BB/g, '"')
    .replace(/\u0153/g, 'oe')
    .replace(/\u0152/g, 'OE');

  let hex = '<';
  for (let i = 0; i < normalized.length; i++) {
    const code = normalized.charCodeAt(i);
    if (code >= 32 && code <= 255) {
      hex += code.toString(16).padStart(2, '0');
    } else {
      hex += '20';
    }
  }
  hex += '>';
  return hex;
}

function wrapLine(text: string, maxChars: number): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    if (!current) {
      current = word;
    } else if (current.length + 1 + word.length <= maxChars) {
      current += ' ' + word;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines.length ? lines : [''];
}

interface DrawLine {
  text: string;
  size: number;
  bold?: boolean;
  color: [number, number, number];
  indent?: number;
  gapAfter?: number;
}

export function generatePortfolioCvPdf(data: PortfolioData): Buffer {
  const commands: string[] = [];
  const pageHeight = 842; // A4 pt
  const pageWidth = 595;
  const marginX = 48;
  const maxWidthChars = 84;

  const pages: string[][] = [[]];
  let currentPageIdx = 0;
  let cursorY = pageHeight - 54;

  const ensureSpace = (needed: number) => {
    if (cursorY - needed < 52) {
      pages.push([]);
      currentPageIdx += 1;
      cursorY = pageHeight - 54;
    }
  };

  const pushText = (line: DrawLine) => {
    const lineHeight = line.size + 4.5;
    const wrapped = wrapLine(line.text, Math.floor(maxWidthChars * (10 / Math.max(line.size, 9))));
    for (const seg of wrapped) {
      ensureSpace(lineHeight);
      const [r, g, b] = line.color;
      const font = line.bold ? '/F2' : '/F1';
      const x = marginX + (line.indent || 0);
      pages[currentPageIdx].push(
        `BT ${font} ${line.size} Tf ${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)} rg 1 0 0 1 ${x} ${cursorY.toFixed(1)} Tm ${toWinAnsiHex(seg)} Tj ET`
      );
      cursorY -= lineHeight;
    }
    if (line.gapAfter) {
      cursorY -= line.gapAfter;
    }
  };

  const pushRule = () => {
    ensureSpace(14);
    pages[currentPageIdx].push(
      `0.784 0.643 0.365 RG 0.8 w ${marginX} ${(cursorY + 4).toFixed(1)} m ${pageWidth - marginX} ${(cursorY + 4).toFixed(1)} l S`
    );
    cursorY -= 12;
  };

  const pushSectionTitle = (title: string) => {
    cursorY -= 6;
    ensureSpace(28);
    pushText({
      text: title.toUpperCase(),
      size: 11,
      bold: true,
      color: [0.62, 0.48, 0.21],
      gapAfter: 2,
    });
    pushRule();
  };

  // Header
  pushText({
    text: data.profile.name,
    size: 22,
    bold: true,
    color: [0.043, 0.043, 0.051],
    gapAfter: 2,
  });
  pushText({
    text: data.profile.titleFr,
    size: 13,
    bold: false,
    color: [0.62, 0.48, 0.21],
    gapAfter: 4,
  });
  const contactLine = [
    data.contact.location,
    data.contact.email,
    data.contact.phone,
    data.contact.website,
  ]
    .filter(Boolean)
    .join('  |  ');
  pushText({
    text: contactLine,
    size: 9.5,
    color: [0.32, 0.32, 0.36],
    gapAfter: 6,
  });
  pushText({
    text: data.profile.taglineFr,
    size: 10,
    bold: false,
    color: [0.18, 0.18, 0.22],
    gapAfter: 10,
  });

  // Profil
  pushSectionTitle('Profil professionnel');
  pushText({
    text: data.profile.aboutParagraphsFr.slice(0, 3).join(' '),
    size: 9.5,
    color: [0.16, 0.16, 0.19],
    gapAfter: 8,
  });

  // Formations
  pushSectionTitle('Parcours académique');
  for (const edu of data.education) {
    const statusLabel =
      edu.status === 'validated'
        ? 'Validé'
        : edu.status === 'in_progress'
          ? 'En cours'
          : 'Envisagé';
    pushText({
      text: `${edu.period} — ${edu.degree} (${statusLabel})`,
      size: 10,
      bold: true,
      color: [0.043, 0.043, 0.051],
    });
    pushText({
      text: `${edu.institution} · ${edu.location}`,
      size: 9,
      color: [0.35, 0.35, 0.4],
      indent: 8,
      gapAfter: 4,
    });
  }

  // Expériences
  pushSectionTitle('Expériences professionnelles');
  for (const exp of data.experiences) {
    pushText({
      text: `${exp.role} — ${exp.company} (${exp.location})`,
      size: 10,
      bold: true,
      color: [0.043, 0.043, 0.051],
      gapAfter: 2,
    });
    for (const mission of exp.missions) {
      pushText({
        text: `- ${mission}`,
        size: 9.5,
        color: [0.2, 0.2, 0.24],
        indent: 8,
      });
    }
    if (exp.highlights.length > 0) {
      pushText({
        text: `Atouts clés : ${exp.highlights.join(', ')}.`,
        size: 9,
        color: [0.35, 0.35, 0.4],
        indent: 8,
        gapAfter: 6,
      });
    }
  }

  // Compétences
  pushSectionTitle('Compétences');
  const webSkills = data.skills.filter((s) => s.category === 'web').map((s) => s.name);
  const mmSkills = data.skills.filter((s) => s.category === 'multimedia').map((s) => s.name);
  const toolSkills = data.skills.filter((s) => s.category === 'tools').map((s) => s.name);

  if (webSkills.length) {
    pushText({
      text: `Développement web : ${webSkills.join(' · ')}`,
      size: 9.5,
      color: [0.16, 0.16, 0.19],
      gapAfter: 3,
    });
  }
  if (mmSkills.length) {
    pushText({
      text: `Multimédia : ${mmSkills.join(' · ')}`,
      size: 9.5,
      color: [0.16, 0.16, 0.19],
      gapAfter: 3,
    });
  }
  if (toolSkills.length) {
    pushText({
      text: `Outils : ${toolSkills.join(' · ')}`,
      size: 9.5,
      color: [0.16, 0.16, 0.19],
      gapAfter: 6,
    });
  }

  // Projets
  pushSectionTitle('Projets & Concepts');
  for (const proj of data.projects) {
    pushText({
      text: `${proj.title} — ${proj.description}`,
      size: 9.5,
      color: [0.16, 0.16, 0.19],
      gapAfter: 3,
    });
  }

  // Langues & Objectifs
  pushSectionTitle('Langues');
  pushText({
    text: data.languages.map((l) => `${l.name} (${l.proficiency})`).join('  ·  '),
    size: 9.5,
    color: [0.16, 0.16, 0.19],
    gapAfter: 6,
  });

  // Build PDF binary objects
  const objects: string[] = [];
  // 1: Catalog
  // 2: Pages
  // 3: Font F1 Helvetica
  // 4: Font F2 Helvetica-Bold
  const pageCount = pages.length;
  const pageObjIds: number[] = [];
  const contentObjIds: number[] = [];
  let nextId = 5;
  for (let i = 0; i < pageCount; i++) {
    pageObjIds.push(nextId++);
    contentObjIds.push(nextId++);
  }

  objects.push(`1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n`);
  objects.push(
    `2 0 obj\n<< /Type /Pages /Kids [${pageObjIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageCount} >>\nendobj\n`
  );
  objects.push(
    `3 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>\nendobj\n`
  );
  objects.push(
    `4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>\nendobj\n`
  );

  for (let i = 0; i < pageCount; i++) {
    const pageId = pageObjIds[i];
    const contentId = contentObjIds[i];
    const streamData = pages[i].join('\n');
    const streamLen = Buffer.byteLength(streamData, 'latin1');

    objects.push(
      `${pageId} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentId} 0 R >>\nendobj\n`
    );
    objects.push(
      `${contentId} 0 obj\n<< /Length ${streamLen} >>\nstream\n${streamData}\nendstream\nendobj\n`
    );
  }

  // Assemble PDF with accurate byte offsets
  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, 'latin1'));
    pdf += obj;
  }
  const xrefOffset = Buffer.byteLength(pdf, 'latin1');
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${offsets[i].toString().padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;

  void commands;
  return Buffer.from(pdf, 'latin1');
}
