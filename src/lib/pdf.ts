import jsPDF from 'jspdf';
import type { Quote, StoreProfile } from '@/types';
import { RECURRENCE_LABELS, type RecurrenceType } from '@/types';

function fmt(v: number) {
  return v.toFixed(2).replace('.', ',');
}

export function generatePDF(quote: Quote, profile: StoreProfile) {
  const doc = new jsPDF();
  const w = doc.internal.pageSize.getWidth();
  const h = doc.internal.pageSize.getHeight();
  const margin = 18;
  const contentW = w - margin * 2;
  let y = 0;

  // ── Refined neutral palette ──
  const charcoal = { r: 38, g: 38, b: 42 };
  const slate = { r: 88, g: 91, b: 100 };
  const warmGray = { r: 140, g: 140, b: 148 };
  const lightGray = { r: 242, g: 242, b: 245 };
  const divider = { r: 215, g: 215, b: 220 };
  const accentGold = { r: 168, g: 138, b: 72 };

  const labels = profile.fieldLabels || { deviceModel: 'Modelo / Referência', reportedProblem: 'Descrição da demanda' };

  // ── Subtle page border ──
  doc.setDrawColor(divider.r, divider.g, divider.b);
  doc.setLineWidth(0.5);
  doc.rect(margin, margin, contentW, h - margin * 2, 'S');

  // ── Watermark ──
  doc.setTextColor(245, 245, 248);
  doc.setFontSize(55);
  doc.setFont('helvetica', 'bold');
  doc.text(quote.code, w / 2, h / 2 + 10, { align: 'center', angle: 30 });

  y = margin + 12;

  // ── Header ──
  // Thin gold accent line at top
  doc.setFillColor(accentGold.r, accentGold.g, accentGold.b);
  doc.rect(margin, margin, contentW, 1.5, 'F');

  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(charcoal.r, charcoal.g, charcoal.b);
  doc.text(profile.storeName || 'Empresa', margin + 4, y);

  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(warmGray.r, warmGray.g, warmGray.b);
  const infoParts: string[] = [];
  if (profile.city) infoParts.push(profile.city);
  if (profile.whatsapp) infoParts.push(`WhatsApp: ${profile.whatsapp}`);
  if (infoParts.length) {
    doc.text(infoParts.join('  ·  '), margin + 4, y + 5);
  }

  // Right: code + date
  const rightX = w - margin - 4;
  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(charcoal.r, charcoal.g, charcoal.b);
  doc.text(quote.code, rightX, y - 2, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(warmGray.r, warmGray.g, warmGray.b);
  doc.text(new Date(quote.createdAt).toLocaleDateString('pt-BR'), rightX, y + 3, { align: 'right' });

  y += 12;

  // ── Divider ──
  doc.setDrawColor(divider.r, divider.g, divider.b);
  doc.setLineWidth(0.3);
  doc.line(margin, y, w - margin, y);
  y += 6;

  // ── Section title: ORÇAMENTO ──
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(charcoal.r, charcoal.g, charcoal.b);
  doc.text('ORÇAMENTO', margin + 4, y + 1);
  // Gold underline
  doc.setDrawColor(accentGold.r, accentGold.g, accentGold.b);
  doc.setLineWidth(0.8);
  doc.line(margin + 4, y + 2.5, margin + 42, y + 2.5);
  y += 10;

  // ── Client info grid ──
  const allFields: { label: string; value: string }[] = [
    { label: 'Cliente', value: quote.clientName },
    { label: 'Telefone', value: quote.clientPhone || '—' },
    { label: labels.deviceModel, value: quote.deviceModel },
    { label: labels.reportedProblem, value: quote.reportedProblem },
  ];
  if (quote.clientAddress) {
    allFields.push({ label: 'Endereço', value: quote.clientAddress });
  }
  if (quote.customFields) {
    quote.customFields.forEach(f => allFields.push({ label: f.label, value: f.value }));
  }

  const gridCols = 2;
  const cellW = contentW / gridCols;
  const cellH = 13;

  allFields.forEach((field, i) => {
    const col = i % gridCols;
    const row = Math.floor(i / gridCols);
    const cx = margin + col * cellW;
    const cy = y + row * cellH;

    // Alternate subtle bg
    if (i % 2 === 0) {
      doc.setFillColor(lightGray.r, lightGray.g, lightGray.b);
      doc.rect(cx + 1, cy - 1, cellW - 2, cellH - 1, 'F');
    }

    // Label
    doc.setFontSize(6.5);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(warmGray.r, warmGray.g, warmGray.b);
    doc.text(field.label.toUpperCase(), cx + 3, cy + 3.5);

    // Value
    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(charcoal.r, charcoal.g, charcoal.b);
    const maxValW = cellW - 8;
    const valText = doc.splitTextToSize(field.value || '—', maxValW);
    doc.text(valText[0] || '—', cx + 3, cy + 9);
  });

  const gridRows = Math.ceil(allFields.length / gridCols);
  y += gridRows * cellH + 6;

  // ── Services table ──
  // Check if there are recurring items
  const hasRecurrence = quote.items.some(i => i.recurrence && i.recurrence !== 'once');

  // Header bar
  doc.setFillColor(charcoal.r, charcoal.g, charcoal.b);
  doc.rect(margin, y, contentW, 7, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(7);
  doc.setFont('helvetica', 'bold');
  doc.text('#', margin + 4, y + 5);
  doc.text('SERVIÇO', margin + 12, y + 5);
  if (hasRecurrence) {
    doc.text('RECORRÊNCIA', margin + contentW * 0.55, y + 5);
  }
  doc.text('VALOR', rightX, y + 5, { align: 'right' });
  y += 9;

  // Rows
  doc.setFontSize(8.5);
  quote.items.forEach((item, i) => {
    if (i % 2 === 0) {
      doc.setFillColor(lightGray.r, lightGray.g, lightGray.b);
      doc.rect(margin, y - 3, contentW, 7.5, 'F');
    }
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(warmGray.r, warmGray.g, warmGray.b);
    doc.text(String(i + 1), margin + 4, y + 1);
    doc.setTextColor(charcoal.r, charcoal.g, charcoal.b);
    doc.text(item.serviceName, margin + 12, y + 1);

    if (hasRecurrence) {
      const recLabel = RECURRENCE_LABELS[item.recurrence || 'once'];
      doc.setFontSize(7.5);
      doc.setTextColor(warmGray.r, warmGray.g, warmGray.b);
      doc.text(recLabel, margin + contentW * 0.55, y + 1);
      doc.setFontSize(8.5);
    }

    const val = fmt(item.price - item.discount);
    doc.setTextColor(charcoal.r, charcoal.g, charcoal.b);
    doc.text(`R$ ${val}`, rightX, y + 1, { align: 'right' });
    y += 7.5;
  });

  y += 4;

  // ── Totals ──
  const totalsX = rightX - 70;
  doc.setDrawColor(divider.r, divider.g, divider.b);
  doc.setLineWidth(0.3);
  doc.line(totalsX, y, rightX, y);
  y += 5;

  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(warmGray.r, warmGray.g, warmGray.b);
  doc.text('Subtotal', totalsX, y);
  doc.setTextColor(charcoal.r, charcoal.g, charcoal.b);
  doc.text(`R$ ${fmt(quote.subtotal)}`, rightX, y, { align: 'right' });
  y += 5;

  if (quote.generalDiscount > 0) {
    doc.setTextColor(180, 60, 60);
    doc.text('Desconto', totalsX, y);
    doc.text(`- R$ ${fmt(quote.generalDiscount)}`, rightX, y, { align: 'right' });
    y += 5;
  }

  // Total box with gold accent
  doc.setFillColor(charcoal.r, charcoal.g, charcoal.b);
  doc.rect(totalsX - 2, y - 3, rightX - totalsX + 6, 10, 'F');
  // Gold left edge
  doc.setFillColor(accentGold.r, accentGold.g, accentGold.b);
  doc.rect(totalsX - 2, y - 3, 2, 10, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('TOTAL', totalsX + 4, y + 4);
  doc.text(`R$ ${fmt(quote.total)}`, rightX, y + 4, { align: 'right' });

  // If has recurring, show monthly note below total
  if (hasRecurrence) {
    y += 12;
    const recurringItems = quote.items.filter(i => i.recurrence && i.recurrence !== 'once');
    const recurringTotal = recurringItems.reduce((s, i) => s + (i.price - i.discount), 0);
    doc.setFontSize(7.5);
    doc.setFont('helvetica', 'italic');
    doc.setTextColor(warmGray.r, warmGray.g, warmGray.b);
    doc.text(`* Inclui R$ ${fmt(recurringTotal)} em serviços recorrentes`, totalsX, y);
  }

  y += 14;

  // ── Conditions ──
  const cardW = (contentW - 8) / 3;
  const condItems = [
    { label: 'PRAZO', value: quote.deadline || '—' },
    { label: 'GARANTIA', value: quote.warranty || '—' },
    { label: 'PAGAMENTO', value: quote.paymentMethod || '—' },
  ];

  condItems.forEach((cond, i) => {
    const cx = margin + i * (cardW + 4);
    // Light card
    doc.setFillColor(lightGray.r, lightGray.g, lightGray.b);
    doc.rect(cx, y, cardW, 16, 'F');
    // Gold top line
    doc.setFillColor(accentGold.r, accentGold.g, accentGold.b);
    doc.rect(cx, y, cardW, 1.2, 'F');

    doc.setFontSize(6.5);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(warmGray.r, warmGray.g, warmGray.b);
    doc.text(cond.label, cx + 4, y + 6);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(charcoal.r, charcoal.g, charcoal.b);
    const condVal = doc.splitTextToSize(cond.value, cardW - 8);
    doc.text(condVal[0] || '—', cx + 4, y + 12);
  });

  y += 22;

  // ── Notes ──
  if (quote.notes) {
    const noteLines = doc.splitTextToSize(quote.notes, contentW - 12);
    const noteBoxH = Math.max(12, noteLines.length * 4.2 + 8);

    doc.setFillColor(lightGray.r, lightGray.g, lightGray.b);
    doc.rect(margin, y, contentW, noteBoxH, 'F');
    // Gold left accent
    doc.setFillColor(accentGold.r, accentGold.g, accentGold.b);
    doc.rect(margin, y, 1.5, noteBoxH, 'F');

    doc.setFontSize(6.5);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(warmGray.r, warmGray.g, warmGray.b);
    doc.text('OBSERVAÇÕES', margin + 6, y + 4.5);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(charcoal.r, charcoal.g, charcoal.b);
    doc.text(noteLines, margin + 6, y + 9);
    y += noteBoxH + 4;
  }

  // ── Footer ──
  const footerY = h - margin - 6;
  // Thin divider
  doc.setDrawColor(divider.r, divider.g, divider.b);
  doc.setLineWidth(0.3);
  doc.line(margin, footerY - 3, w - margin, footerY - 3);
  // Gold accent below
  doc.setFillColor(accentGold.r, accentGold.g, accentGold.b);
  doc.rect(margin, h - margin - 1.5, contentW, 1.5, 'F');

  doc.setFontSize(6.5);
  doc.setTextColor(warmGray.r, warmGray.g, warmGray.b);
  doc.setFont('helvetica', 'normal');
  const footerText = `${profile.storeName}  ·  ${quote.code}  ·  ${new Date(quote.createdAt).toLocaleDateString('pt-BR')}`;
  doc.text(footerText, w / 2, footerY, { align: 'center' });

  doc.save(`orcamento-${quote.code}.pdf`);
}
