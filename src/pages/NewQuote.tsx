import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, ChevronRight, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useServices, useQuotes, useProfile } from '@/hooks/useStore';
import { PAYMENT_METHODS, RECURRENCE_LABELS, type QuoteItem, type RecurrenceType } from '@/types';
import { toast } from 'sonner';

const steps = ['Dados do Cliente', 'Selecionar Serviços', 'Condições Finais'];

export default function NewQuote() {
  const navigate = useNavigate();
  const { services } = useServices();
  const { addQuote } = useQuotes();
  const { profile } = useProfile();
  const [step, setStep] = useState(0);

  const labels = profile.fieldLabels;

  // Step 1
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [clientAddress, setClientAddress] = useState('');
  const [deviceModel, setDeviceModel] = useState('');
  const [reportedProblem, setReportedProblem] = useState('');
  const [customFieldValues, setCustomFieldValues] = useState<Record<string, string>>({});

  // Step 2
  const [items, setItems] = useState<QuoteItem[]>([]);
  const [generalDiscount, setGeneralDiscount] = useState(0);
  const [serviceSearch, setServiceSearch] = useState('');

  // Step 3
  const [deadline, setDeadline] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Pix');
  const [warranty, setWarranty] = useState('');
  const [notes, setNotes] = useState('');

  const activeServices = services.filter(s => s.active);
  const filteredServices = activeServices.filter(s =>
    s.name.toLowerCase().includes(serviceSearch.toLowerCase()) && !items.some(i => i.serviceId === s.id)
  );

  const subtotal = items.reduce((sum, i) => sum + (i.price - i.discount), 0);
  const total = Math.max(0, subtotal - generalDiscount);

  const autoWarranty = useMemo(() => {
    if (items.length === 0) return '';
    const ws = items.map(i => services.find(s => s.id === i.serviceId)?.defaultWarranty || '').filter(Boolean);
    return [...new Set(ws)].join(' / ') || '90 dias';
  }, [items, services]);

  function addItem(serviceId: string) {
    const s = services.find(sv => sv.id === serviceId);
    if (!s) return;
    setItems([...items, { serviceId: s.id, serviceName: s.name, price: s.basePrice, discount: 0, recurrence: 'once' }]);
    if (!warranty) setWarranty(autoWarranty || s.defaultWarranty);
    if (!deadline && s.defaultDeadline) setDeadline(s.defaultDeadline);
  }

  function removeItem(idx: number) {
    setItems(items.filter((_, i) => i !== idx));
  }

  function updateItem(idx: number, data: Partial<QuoteItem>) {
    setItems(items.map((item, i) => i === idx ? { ...item, ...data } : item));
  }

  function validateStep(): boolean {
    if (step === 0) {
      if (!clientName.trim()) { toast.error('Nome do cliente é obrigatório'); return false; }
      if (!deviceModel.trim()) { toast.error(`${labels.deviceModel} é obrigatório`); return false; }
      if (!reportedProblem.trim()) { toast.error(`${labels.reportedProblem} é obrigatório`); return false; }
    }
    if (step === 1) {
      if (items.length === 0) { toast.error('Selecione pelo menos um serviço'); return false; }
    }
    return true;
  }

  function nextStep() {
    if (validateStep()) setStep(s => Math.min(s + 1, 2));
  }

  async function handleGenerate() {
    if (!validateStep()) return;
    const customFields = (profile.customFieldLabels || [])
      .map(label => ({ label, value: customFieldValues[label] || '' }))
      .filter(f => f.value.trim());
    const quote = await addQuote({
      clientName, clientPhone, clientAddress: clientAddress || undefined, deviceModel, reportedProblem,
      customFields: customFields.length > 0 ? customFields : undefined,
      items, generalDiscount, subtotal, total,
      deadline, paymentMethod, warranty: warranty || autoWarranty, notes,
    });
    if (!quote) { toast.error('Erro ao gerar orçamento'); return; }
    toast.success('Orçamento gerado!');
    navigate(`/quotes/${quote.id}`);
  }

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold">Novo Orçamento</h1>
        <p className="text-muted-foreground text-sm">Preencha as informações para gerar o orçamento</p>
      </div>

      {/* Step indicator */}
      <div className="flex items-center gap-2">
        {steps.map((s, i) => (
          <div key={i} className="flex items-center gap-2">
            <button
              onClick={() => i < step && setStep(i)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                i === step ? 'gradient-brand text-white' : i < step ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'
              }`}
            >
              {i < step ? <Check className="w-4 h-4" /> : <span>{i + 1}</span>}
              <span className="hidden sm:inline">{s}</span>
            </button>
            {i < 2 && <ChevronRight className="w-4 h-4 text-muted-foreground" />}
          </div>
        ))}
      </div>

      {/* Step 1 */}
      {step === 0 && (
        <Card>
          <CardContent className="pt-6 space-y-4">
            <div>
              <Label>Nome do cliente *</Label>
              <Input value={clientName} onChange={e => setClientName(e.target.value)} placeholder="Nome completo" />
            </div>
            <div>
              <Label>Telefone</Label>
              <Input value={clientPhone} onChange={e => setClientPhone(e.target.value)} placeholder="(99) 99999-9999" />
            </div>
            <div>
              <Label>Endereço</Label>
              <Input value={clientAddress} onChange={e => setClientAddress(e.target.value)} placeholder="Endereço do cliente (opcional)" />
            </div>
            <div>
              <Label>{labels.deviceModel} *</Label>
              <Input value={deviceModel} onChange={e => setDeviceModel(e.target.value)} placeholder={`Ex: ${labels.deviceModel}`} />
            </div>
            <div>
              <Label>{labels.reportedProblem} *</Label>
              <Textarea value={reportedProblem} onChange={e => setReportedProblem(e.target.value)} placeholder="Descreva a demanda do cliente" />
            </div>
            {(profile.customFieldLabels || []).map(label => (
              <div key={label}>
                <Label>{label}</Label>
                <Input
                  value={customFieldValues[label] || ''}
                  onChange={e => setCustomFieldValues({ ...customFieldValues, [label]: e.target.value })}
                  placeholder={label}
                />
              </div>
            ))}
            <Button onClick={nextStep} className="w-full gradient-brand text-white">
              Próximo <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Step 2 */}
      {step === 1 && (
        <div className="space-y-4">
          <Card>
            <CardContent className="pt-6">
              <Label className="mb-2 block">Buscar serviços</Label>
              <Input value={serviceSearch} onChange={e => setServiceSearch(e.target.value)} placeholder="Buscar por nome..." />
              <div className="mt-3 max-h-48 overflow-y-auto space-y-1">
                {filteredServices.length === 0 ? (
                  <p className="text-sm text-muted-foreground py-2">
                    {activeServices.length === 0 ? 'Cadastre serviços primeiro na aba Serviços' : 'Nenhum serviço encontrado'}
                  </p>
                ) : filteredServices.map(s => (
                  <button
                    key={s.id}
                    onClick={() => addItem(s.id)}
                    className="w-full text-left px-3 py-2 rounded-lg hover:bg-muted transition-colors flex items-center justify-between"
                  >
                    <div>
                      <span className="font-medium text-sm">{s.name}</span>
                      {s.category && <Badge variant="outline" className="ml-2 text-xs">{s.category}</Badge>}
                    </div>
                    <span className="text-sm text-muted-foreground">R$ {s.basePrice.toFixed(2).replace('.', ',')}</span>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          {items.length > 0 && (
            <Card>
              <CardContent className="pt-6 space-y-3">
                <Label>Serviços selecionados</Label>
                {items.map((item, idx) => (
                  <div key={idx} className="flex flex-col gap-2 p-3 rounded-lg bg-muted/50">
                    <div className="flex items-center justify-between">
                      <p className="font-medium text-sm truncate">{item.serviceName}</p>
                      <Button variant="ghost" size="icon" onClick={() => removeItem(idx)}>
                        <Trash2 className="w-4 h-4 text-destructive" />
                      </Button>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <div>
                        <Label className="text-xs text-muted-foreground">Preço</Label>
                        <Input type="number" min={0} step={0.01} value={item.price}
                          onChange={e => updateItem(idx, { price: Number(e.target.value) })}
                          className="w-24 h-8 text-sm" />
                      </div>
                      <div>
                        <Label className="text-xs text-muted-foreground">Desconto</Label>
                        <Input type="number" min={0} step={0.01} value={item.discount}
                          onChange={e => updateItem(idx, { discount: Number(e.target.value) })}
                          className="w-20 h-8 text-sm" />
                      </div>
                      <div>
                        <Label className="text-xs text-muted-foreground">Recorrência</Label>
                        <Select value={item.recurrence || 'once'} onValueChange={(v) => updateItem(idx, { recurrence: v as RecurrenceType })}>
                          <SelectTrigger className="w-28 h-8 text-sm">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {Object.entries(RECURRENCE_LABELS).map(([key, label]) => (
                              <SelectItem key={key} value={key}>{label}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>
                ))}

                <div className="border-t border-border pt-3 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span>R$ {subtotal.toFixed(2).replace('.', ',')}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <Label className="text-sm">Desconto geral (R$)</Label>
                    <Input type="number" min={0} step={0.01} value={generalDiscount || ''}
                      onChange={e => setGeneralDiscount(Number(e.target.value))}
                      className="w-28 h-8 text-sm" />
                  </div>
                  <div className="flex justify-between font-bold text-lg">
                    <span>Total</span>
                    <span className="gradient-brand-text">R$ {total.toFixed(2).replace('.', ',')}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          <div className="flex gap-3">
            <Button variant="outline" onClick={() => setStep(0)} className="flex-1">Voltar</Button>
            <Button onClick={nextStep} className="flex-1 gradient-brand text-white">
              Próximo <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
        </div>
      )}

      {/* Step 3 */}
      {step === 2 && (
        <Card>
          <CardContent className="pt-6 space-y-4">
            <div>
              <Label>Prazo de entrega</Label>
              <Input value={deadline} onChange={e => setDeadline(e.target.value)} placeholder="Ex: 2 horas / 1 dia útil" />
            </div>
            <div>
              <Label>Forma de pagamento</Label>
              <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {PAYMENT_METHODS.map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Garantia</Label>
              <Input value={warranty || autoWarranty} onChange={e => setWarranty(e.target.value)} />
            </div>
            <div>
              <Label>Observações finais</Label>
              <Textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder="Informações adicionais para o cliente" />
            </div>

            <div className="p-4 rounded-lg bg-muted/50 space-y-1">
              <p className="text-sm font-medium">Resumo</p>
              <p className="text-sm text-muted-foreground">Cliente: {clientName}</p>
              <p className="text-sm text-muted-foreground">{labels.deviceModel}: {deviceModel}</p>
              <p className="text-sm text-muted-foreground">{items.length} serviço(s)</p>
              <p className="text-lg font-bold gradient-brand-text">Total: R$ {total.toFixed(2).replace('.', ',')}</p>
            </div>

            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setStep(1)} className="flex-1">Voltar</Button>
              <Button onClick={handleGenerate} className="flex-1 gradient-brand text-white shadow-brand">
                Gerar Orçamento
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
