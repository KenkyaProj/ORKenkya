import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Copy, Download, Trash2, Wrench, Clock, ShieldCheck, CreditCard, FileText, Share2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { useQuotes, useProfile } from '@/hooks/useStore';
import { RECURRENCE_LABELS } from '@/types';
import { generateWhatsAppMessage, generateFollowUps } from '@/lib/whatsapp';
import { generatePDF } from '@/lib/pdf';
import { toast } from 'sonner';
import WhatsAppIcon from '@/components/WhatsAppIcon';

const statusMap: Record<string, { label: string; class: string }> = {
  sent: { label: 'Enviado', class: 'bg-primary/10 text-primary border-primary/20' },
  approved: { label: 'Aprovado', class: 'bg-amber-100 text-amber-700 border-amber-200' },
  paid: { label: 'Pago', class: 'bg-green-100 text-green-700 border-green-200' },
  rejected: { label: 'Recusado', class: 'bg-destructive/10 text-destructive border-destructive/20' },
};

export default function QuoteView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { quotes, updateQuote, deleteQuote } = useQuotes();
  const { profile } = useProfile();

  const quote = quotes.find(q => q.id === id);
  if (!quote) return (
    <div className="flex flex-col items-center justify-center py-20 animate-fade-in">
      <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
        <ArrowLeft className="w-8 h-8 text-muted-foreground" />
      </div>
      <p className="text-muted-foreground font-medium">Orçamento não encontrado</p>
      <Button variant="link" onClick={() => navigate('/quotes')} className="mt-2 text-primary">Voltar ao histórico</Button>
    </div>
  );

  const labels = profile.fieldLabels;
  const whatsappMsg = generateWhatsAppMessage(quote, profile);
  const followUps = generateFollowUps(quote.clientName);

  function copyText(text: string) {
    navigator.clipboard.writeText(text);
  }

  function openWhatsApp(text: string) {
    const phone = quote.clientPhone?.replace(/\D/g, '');
    const url = phone
      ? `https://wa.me/55${phone}?text=${encodeURIComponent(text)}`
      : `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  }

  const st = statusMap[quote.status] || statusMap.sent;

  return (
    <div className="space-y-8 max-w-4xl mx-auto animate-fade-up pb-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="rounded-xl hover:bg-muted h-12 w-12 shrink-0">
            <ArrowLeft className="w-6 h-6" />
          </Button>
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-3xl font-bold tracking-tight">Orçamento</h1>
              <code className="bg-primary/5 text-primary px-3 py-1 rounded-xl text-sm font-mono font-bold border border-primary/10">{quote.code}</code>
            </div>
            <p className="text-sm text-muted-foreground font-medium">{new Date(quote.createdAt).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })}</p>
          </div>
        </div>

        <Select value={quote.status} onValueChange={v => updateQuote(quote.id, { status: v as any })}>
          <SelectTrigger className="w-full sm:w-44 h-12 rounded-xl bg-background border-muted shadow-sm px-4">
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${st.class.split(' ')[1].replace('text-', 'bg-')}`} />
              <span className="font-bold text-xs uppercase tracking-wider">{st.label}</span>
            </div>
          </SelectTrigger>
          <SelectContent className="rounded-xl">
            {Object.entries(statusMap).map(([key, value]) => (
              <SelectItem key={key} value={key} className="rounded-lg">
                <div className="flex items-center gap-2">
                  <div className={`w-1.5 h-1.5 rounded-full ${value.class.split(' ')[1].replace('text-', 'bg-')}`} />
                  <span className="font-medium">{value.label}</span>
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Main Info Column */}
        <div className="lg:col-span-2 space-y-8">
          <Card className="premium-card overflow-hidden border-none shadow-premium">
            <div className="gradient-brand h-1.5 w-full" />
            <CardContent className="p-8">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-lg font-bold tracking-tight">Informações Detalhadas</h2>
                <Badge variant="secondary" className="bg-muted text-muted-foreground px-3 py-1 rounded-lg text-[10px] font-bold uppercase">Consumidor</Badge>
              </div>

              <div className="grid sm:grid-cols-2 gap-x-12 gap-y-6 text-sm mb-10">
                <div className="space-y-1">
                  <span className="text-[10px] uppercase font-bold text-muted-foreground">Cliente</span>
                  <p className="font-bold text-base text-foreground">{quote.clientName}</p>
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] uppercase font-bold text-muted-foreground">WhatsApp / Telefone</span>
                  <p className="font-bold text-base text-foreground">{quote.clientPhone || '—'}</p>
                </div>
                {quote.clientAddress && (
                  <div className="sm:col-span-2 space-y-1">
                    <span className="text-[10px] uppercase font-bold text-muted-foreground">Endereço de Entrega</span>
                    <p className="text-foreground font-medium">{quote.clientAddress}</p>
                  </div>
                )}
                <div className="space-y-1">
                  <span className="text-[10px] uppercase font-bold text-muted-foreground">{labels.deviceModel}</span>
                  <p className="text-foreground font-medium">{quote.deviceModel}</p>
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] uppercase font-bold text-muted-foreground">{labels.reportedProblem}</span>
                  <p className="text-foreground font-medium">{quote.reportedProblem}</p>
                </div>
                {(quote.customFields || []).map((f, i) => (
                  <div key={i} className="space-y-1">
                    <span className="text-[10px] uppercase font-bold text-muted-foreground">{f.label}</span>
                    <p className="text-foreground font-medium">{f.value}</p>
                  </div>
                ))}
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-2 mb-2">
                  <Wrench className="w-4 h-4 text-primary" />
                  <span className="text-[10px] uppercase font-bold text-muted-foreground">Itens e Serviços</span>
                </div>
                <div className="rounded-2xl border border-muted/50 overflow-hidden">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-muted/30">
                        <th className="text-left p-4 font-bold text-xs uppercase tracking-wider text-muted-foreground">Serviço</th>
                        <th className="text-left p-4 font-bold text-xs uppercase tracking-wider text-muted-foreground">Recorrência</th>
                        <th className="text-right p-4 font-bold text-xs uppercase tracking-wider text-muted-foreground">Valor</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-muted/30">
                      {quote.items.map((item, i) => (
                        <tr key={i} className="group hover:bg-primary/5 transition-colors">
                          <td className="p-4 font-medium text-foreground">{item.serviceName}</td>
                          <td className="p-4">
                            <Badge variant="outline" className="text-[9px] font-bold uppercase tracking-tight py-0 bg-background/50">
                              {RECURRENCE_LABELS[item.recurrence || 'once']}
                            </Badge>
                          </td>
                          <td className="p-4 text-right font-bold text-foreground">R$ {(item.price - item.discount).toFixed(2).replace('.', ',')}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="flex flex-col items-end pt-4 space-y-2">
                  <div className="flex justify-between w-full max-w-[200px] text-xs font-medium text-muted-foreground">
                    <span>Subtotal:</span>
                    <span>R$ {quote.subtotal.toFixed(2).replace('.', ',')}</span>
                  </div>
                  {quote.generalDiscount > 0 && (
                    <div className="flex justify-between w-full max-w-[200px] text-xs font-bold text-destructive">
                      <span>Desconto Total:</span>
                      <span>- R$ {quote.generalDiscount.toFixed(2).replace('.', ',')}</span>
                    </div>
                  )}
                  <div className="flex justify-between w-full max-w-[240px] pt-4 border-t border-muted">
                    <span className="text-lg font-bold text-foreground">Valor Total</span>
                    <span className="text-2xl font-black gradient-brand-text">R$ {quote.total.toFixed(2).replace('.', ',')}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid sm:grid-cols-3 gap-4">
            <div className="p-5 rounded-2xl bg-muted/20 border border-muted/30 flex flex-col gap-1">
              <span className="text-[10px] uppercase font-bold text-muted-foreground">Prazo de Entrega</span>
              <span className="font-bold text-foreground flex items-center gap-2"><Clock className="w-4 h-4 text-primary" /> {quote.deadline}</span>
            </div>
            <div className="p-5 rounded-2xl bg-muted/20 border border-muted/30 flex flex-col gap-1">
              <span className="text-[10px] uppercase font-bold text-muted-foreground">Garantia Oferecida</span>
              <span className="font-bold text-foreground flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-primary" /> {quote.warranty}</span>
            </div>
            <div className="p-5 rounded-2xl bg-muted/20 border border-muted/30 flex flex-col gap-1">
              <span className="text-[10px] uppercase font-bold text-muted-foreground">Forma de Pagamento</span>
              <span className="font-bold text-foreground flex items-center gap-2"><CreditCard className="w-4 h-4 text-primary" /> {quote.paymentMethod}</span>
            </div>
          </div>

          {quote.notes && (
            <div className="p-6 rounded-2xl bg-primary/5 border border-primary/10">
              <div className="flex items-center gap-2 mb-2">
                <FileText className="w-4 h-4 text-primary" />
                <span className="text-[10px] uppercase font-bold text-primary">Observações Importantes</span>
              </div>
              <p className="text-sm text-foreground/80 leading-relaxed italic">"{quote.notes}"</p>
            </div>
          )}
        </div>

        {/* Sidebar Column */}
        <div className="space-y-6">
          <Card className="premium-card sticky top-24 border-none shadow-premium bg-background/50 backdrop-blur-sm">
            <CardHeader className="pb-4">
              <CardTitle className="text-base font-bold flex items-center gap-2">
                <Share2 className="w-4 h-4 text-primary" /> Ações Rápidas
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button onClick={() => openWhatsApp(whatsappMsg)} className="w-full h-12 gradient-brand text-white gap-3 shadow-brand font-bold rounded-xl hover:scale-[1.02] active:scale-95 transition-all">
                <WhatsAppIcon className="w-5 h-5" /> Enviar Orçamento
              </Button>
              <Button variant="outline" onClick={() => copyText(whatsappMsg)} className="w-full h-12 gap-3 font-bold rounded-xl border-muted hover:bg-muted/50 hover:border-primary/20 transition-all">
                <Copy className="w-4 h-4" /> Copiar Link/Texto
              </Button>
              <Button variant="outline" onClick={() => generatePDF(quote, profile)} className="w-full h-12 gap-3 font-bold rounded-xl border-muted hover:bg-muted/50 hover:border-primary/20 transition-all">
                <Download className="w-4 h-4" /> Exportar em PDF
              </Button>

              <div className="h-px bg-muted my-6" />

              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="ghost" className="w-full h-11 gap-3 rounded-xl text-destructive hover:bg-destructive/5 hover:text-destructive font-medium">
                    <Trash2 className="w-4 h-4" /> Excluir Registro
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent className="rounded-3xl p-8">
                  <AlertDialogHeader>
                    <AlertDialogTitle className="text-xl font-bold">Excluir orçamento?</AlertDialogTitle>
                    <AlertDialogDescription>
                      O orçamento <strong className="text-foreground">{quote.code}</strong> para <strong className="text-foreground">{quote.clientName}</strong> será removido permanentely.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter className="mt-4">
                    <AlertDialogCancel className="rounded-xl border-none bg-muted hover:bg-muted/80">Cancelar</AlertDialogCancel>
                    <AlertDialogAction onClick={() => { deleteQuote(quote.id); navigate('/quotes'); }} className="rounded-xl bg-destructive text-destructive-foreground hover:bg-destructive/90">
                      Confirmar Exclusão
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </CardContent>
          </Card>

          <div className="glass-card p-6 rounded-2xl">
            <h3 className="text-sm font-bold mb-4 flex items-center gap-2 text-muted-foreground uppercase tracking-widest text-[10px]">Preview da Mensagem</h3>
            <div className="bg-muted/50 p-4 rounded-xl text-[13px] font-sans text-muted-foreground line-clamp-6 relative overflow-hidden">
              <div className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-muted/50 to-transparent flex items-end justify-center pb-2">
                <span className="text-[10px] font-bold text-primary">Continuar no PDF ou WhatsApp</span>
              </div>
              {whatsappMsg}
            </div>
          </div>
        </div>
      </div>

      {/* WhatsApp message preview */}
      <Card>
        <CardHeader><CardTitle className="text-lg">Mensagem WhatsApp</CardTitle></CardHeader>
        <CardContent>
          <pre className="whitespace-pre-wrap text-sm bg-muted/50 p-4 rounded-lg font-sans">{whatsappMsg}</pre>
        </CardContent>
      </Card>

      {/* Follow-ups */}
      <Card>
        <CardHeader><CardTitle className="text-lg">Follow-up</CardTitle></CardHeader>
        <CardContent>
          <Tabs defaultValue="0">
            <TabsList>
              {followUps.map((f, i) => <TabsTrigger key={i} value={String(i)}>{f.title}</TabsTrigger>)}
            </TabsList>
            {followUps.map((f, i) => (
              <TabsContent key={i} value={String(i)}>
                <pre className="whitespace-pre-wrap text-sm bg-muted/50 p-4 rounded-lg font-sans">{f.message}</pre>
                <div className="flex gap-2 mt-3">
                  <Button size="sm" variant="outline" onClick={() => copyText(f.message)} className="gap-1">
                    <Copy className="w-3 h-3" /> Copiar
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => openWhatsApp(f.message)} className="gap-1">
                    <WhatsAppIcon className="w-3 h-3" /> Enviar
                  </Button>
                </div>
              </TabsContent>
            ))}
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
