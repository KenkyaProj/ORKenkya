import type { Quote, StoreProfile } from '@/types';
import { RECURRENCE_LABELS } from '@/types';

export function generateWhatsAppMessage(quote: Quote, profile: StoreProfile): string {
  const lines: string[] = [];

  lines.push(`Olá, ${quote.clientName}! 👋`);
  lines.push('');
  lines.push(`Segue o orçamento para o seu *${quote.deviceModel}*:`);
  lines.push(`📋 ${profile.fieldLabels?.reportedProblem || 'Problema relatado'}: ${quote.reportedProblem}`);
  if (quote.clientAddress) {
    lines.push(`📍 Endereço: ${quote.clientAddress}`);
  }
  if (quote.customFields && quote.customFields.length > 0) {
    quote.customFields.forEach(f => {
      lines.push(`▪️ ${f.label}: ${f.value}`);
    });
  }
  lines.push('');
  lines.push('*Serviços:*');

  quote.items.forEach((item, i) => {
    const price = item.price - item.discount;
    const recLabel = item.recurrence && item.recurrence !== 'once' ? ` (${RECURRENCE_LABELS[item.recurrence]})` : '';
    lines.push(`${i + 1}. ${item.serviceName}${recLabel} — R$ ${price.toFixed(2).replace('.', ',')}`);
  });

  lines.push('');
  if (quote.generalDiscount > 0) {
    lines.push(`Subtotal: R$ ${quote.subtotal.toFixed(2).replace('.', ',')}`);
    lines.push(`Desconto: R$ ${quote.generalDiscount.toFixed(2).replace('.', ',')}`);
  }
  lines.push(`💰 *Total: R$ ${quote.total.toFixed(2).replace('.', ',')}*`);
  lines.push('');
  lines.push(`⏱ Prazo: ${quote.deadline}`);
  lines.push(`🛡 Garantia: ${quote.warranty}`);
  lines.push(`💳 Pagamento: ${quote.paymentMethod}`);

  if (quote.notes) {
    lines.push('');
    lines.push(`📝 ${quote.notes}`);
  }

  lines.push('');
  lines.push('Aguardo sua aprovação para dar andamento! 🚀');
  lines.push('');
  lines.push(`${profile.storeName}`);
  if (profile.city) lines.push(`📍 ${profile.city}`);

  return lines.join('\n');
}

export function generateFollowUps(clientName: string): { title: string; message: string }[] {
  return [
    {
      title: 'Leve',
      message: `Olá, ${clientName}! 😊\n\nPassando para saber se conseguiu analisar o orçamento que enviei. Fico à disposição caso tenha alguma dúvida!\n\nAbraço! 🙏`,
    },
    {
      title: 'Direta',
      message: `Olá, ${clientName}!\n\nGostaria de confirmar: posso dar andamento no serviço do seu aparelho?\n\nAguardo seu retorno para agendar. 👍`,
    },
    {
      title: 'Reativação',
      message: `Olá, ${clientName}! Tudo bem?\n\nHá alguns dias enviei um orçamento para o seu aparelho. O orçamento ainda está válido e posso iniciar assim que confirmar.\n\nCaso tenha desistido, sem problemas! Só me avisa para eu encerrar por aqui. 😉`,
    },
  ];
}
