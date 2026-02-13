import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import {
  Wrench, FileText, Settings, Sparkles, ChevronRight, Check,
  Rocket, Smartphone, Wind, Car, Hammer, LayoutGrid, Clock, Shield
} from 'lucide-react';
import { useProfile, useServices } from '@/hooks/useStore';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface OnboardingProps {
  onComplete: () => void;
}

const NICHES = [
  {
    id: 'cellphone',
    name: 'Assistência de Celular',
    icon: Smartphone,
    labels: { deviceModel: 'Modelo do Aparelho', reportedProblem: 'Defeito Relatado' },
    defaultService: 'Troca de Tela'
  },
  {
    id: 'ac',
    name: 'Ar Condicionado',
    icon: Wind,
    labels: { deviceModel: 'Equipamento / Capacidade', reportedProblem: 'Serviço Solicitado' },
    defaultService: 'Limpeza e Higienização'
  },
  {
    id: 'car',
    name: 'Mecânica / Estética',
    icon: Car,
    labels: { deviceModel: 'Veículo / Placa', reportedProblem: 'Defeito / Demanda' },
    defaultService: 'Troca de Óleo'
  },
  {
    id: 'general',
    name: 'Serviços Gerais',
    icon: Hammer,
    labels: { deviceModel: 'Item / Referência', reportedProblem: 'Descrição do Serviço' },
    defaultService: 'Mão de Obra Geral'
  },
];

const STEPS = [
  { title: 'Bem-vindo!', subtitle: 'Sua jornada para orçamentos profissionais começa aqui.' },
  { title: 'Sua Empresa', subtitle: 'Como seus clientes vão te identificar?' },
  { title: 'Seu Nicho', subtitle: 'Vamos configurar o sistema para o seu negócio.' },
  { title: 'Primeiro Serviço', subtitle: 'O que você mais vende hoje?' },
  { title: 'Tudo Pronto!', subtitle: 'Você está a um passo de vender mais.' },
];

export default function Onboarding({ onComplete }: OnboardingProps) {
  const { profile, updateProfile } = useProfile();
  const { addService } = useServices();
  const { user } = useAuth();

  const [step, setStep] = useState(0);
  const [storeName, setStoreName] = useState(profile?.storeName || '');
  const [whatsapp, setWhatsapp] = useState(profile?.whatsapp || '');
  const [selectedNiche, setSelectedNiche] = useState<string | null>(null);
  const [firstService, setFirstService] = useState({ name: '', price: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const progress = Math.round(((step) / (STEPS.length - 1)) * 100);

  const handleNext = useCallback(async () => {
    if (step === 1) {
      if (!storeName.trim()) { toast.error('Dê um nome para sua empresa'); return; }
      await updateProfile({ storeName, whatsapp });
    }

    if (step === 2) {
      if (!selectedNiche) { toast.error('Selecione um nicho para continuar'); return; }
      const niche = NICHES.find(n => n.id === selectedNiche);
      if (niche) {
        await updateProfile({ fieldLabels: niche.labels });
        setFirstService(prev => ({ ...prev, name: niche.defaultService }));
      }
    }

    if (step === 3) {
      if (firstService.name.trim() && firstService.price) {
        setIsSubmitting(true);
        try {
          await addService({
            name: firstService.name,
            basePrice: Number(firstService.price),
            active: true,
            category: 'Geral',
            defaultWarranty: '90 dias'
          });
        } catch (e) {
          console.error(e);
        } finally {
          setIsSubmitting(false);
        }
      }
    }

    if (step === STEPS.length - 1) {
      if (user) {
        await supabase.from('profiles').update({ onboarding_completed: true } as any).eq('id', user.id);
      }
      onComplete();
      return;
    }

    setStep(s => s + 1);
  }, [step, storeName, whatsapp, selectedNiche, firstService, updateProfile, addService, user, onComplete]);

  return (
    <div className="fixed inset-0 z-[100] bg-background/95 backdrop-blur-xl flex items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-xl py-10">
        <div className="text-center mb-8 animate-fade-in">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-[10px] font-bold uppercase tracking-widest mb-4">
            <Sparkles className="w-3 h-3" /> Setup Inicial Kenkya Pro
          </div>
          <h1 className="text-4xl font-black tracking-tight mb-2">{STEPS[step].title}</h1>
          <p className="text-muted-foreground">{STEPS[step].subtitle}</p>
        </div>

        <div className="relative mb-12 max-w-sm mx-auto">
          <Progress value={progress} className="h-1.5 bg-muted" />
          <div className="absolute top-1/2 left-0 w-full -translate-y-1/2 flex justify-between px-0">
            {STEPS.map((_, i) => (
              <div
                key={i}
                className={`w-3 h-3 rounded-full border-2 transition-all ${i <= step ? 'bg-primary border-primary scale-125' : 'bg-background border-muted'
                  }`}
              />
            ))}
          </div>
        </div>

        <Card className="premium-card border-none shadow-2xl animate-scale-in">
          <CardContent className="p-8">
            {/* Step 0: Welcome */}
            {step === 0 && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[
                    { icon: FileText, title: 'PDFs Profissionais', desc: 'Sua marca em destaque' },
                    { icon: Smartphone, title: 'Disparo no Whats', desc: 'Envio em um toque' },
                    { icon: Clock, title: 'Status em Tempo Real', desc: 'Saiba quem já pagou' },
                    { icon: Shield, title: 'Gestão Segura', desc: 'Seus dados protegidos' },
                  ].map((f, i) => (
                    <div key={i} className="flex flex-col gap-2 p-4 rounded-2xl bg-muted/30 border border-muted/50 hover:bg-muted/50 transition-colors">
                      <f.icon className="w-6 h-6 text-primary" />
                      <h3 className="font-bold text-sm tracking-tight">{f.title}</h3>
                      <p className="text-xs text-muted-foreground leading-relaxed">{f.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Step 1: Corporate Info */}
            {step === 1 && (
              <div className="space-y-6">
                <div className="space-y-2">
                  <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Nome da sua Loja / Marca</Label>
                  <Input
                    value={storeName}
                    onChange={e => setStoreName(e.target.value)}
                    placeholder="Ex: Tech Central Assistência"
                    className="h-14 rounded-xl text-lg font-medium px-5 bg-muted/20 border-muted"
                  />
                  <p className="text-[10px] text-muted-foreground italic">Esse nome aparecerá no cabeçalho de todos os orçamentos.</p>
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Seu WhatsApp de Atendimento</Label>
                  <Input
                    value={whatsapp}
                    onChange={e => setWhatsapp(e.target.value)}
                    placeholder="(99) 99999-9999"
                    className="h-14 rounded-xl text-lg font-medium px-5 bg-muted/20 border-muted"
                  />
                </div>
              </div>
            )}

            {/* Step 2: Niche Presets */}
            {step === 2 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {NICHES.map(n => (
                  <button
                    key={n.id}
                    onClick={() => setSelectedNiche(n.id)}
                    className={`flex flex-col items-center gap-4 p-6 rounded-2xl border-2 transition-all ${selectedNiche === n.id
                        ? 'bg-primary/5 border-primary shadow-[0_0_20px_-5px_rgba(var(--primary),0.3)]'
                        : 'bg-muted/20 border-transparent hover:border-muted'
                      }`}
                  >
                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-colors ${selectedNiche === n.id ? 'bg-primary text-white' : 'bg-muted text-muted-foreground'
                      }`}>
                      <n.icon className="w-8 h-8" />
                    </div>
                    <div className="text-center">
                      <p className="font-bold text-sm">{n.name}</p>
                      <p className="text-[10px] text-muted-foreground mt-1">Preset de campos sugerido</p>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {/* Step 3: First Service creation */}
            {step === 3 && (
              <div className="space-y-6">
                <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 text-xs flex gap-3 italic">
                  <Sparkles className="w-5 h-5 shrink-0" />
                  Para vender frio, seu orçamento precisa de serviços claros. Vamos cadastrar o primeiro!
                </div>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Nome do Serviço Habitual</Label>
                    <Input
                      value={firstService.name}
                      onChange={e => setFirstService({ ...firstService, name: e.target.value })}
                      placeholder="Ex: Reparo de Placa"
                      className="h-12 rounded-xl"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Preço Sugerido (R$)</Label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-muted-foreground">R$</span>
                      <Input
                        type="number"
                        value={firstService.price}
                        onChange={e => setFirstService({ ...firstService, price: e.target.value })}
                        placeholder="199,00"
                        className="h-12 rounded-xl pl-12"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Step 4: Final Success */}
            {step === 4 && (
              <div className="text-center space-y-6 py-4">
                <div className="relative mx-auto w-24 h-24">
                  <div className="absolute inset-0 bg-primary/20 rounded-full animate-ping" />
                  <div className="relative w-24 h-24 rounded-full gradient-brand flex items-center justify-center">
                    <Rocket className="w-12 h-12 text-white animate-bounce" />
                  </div>
                </div>
                <div className="space-y-2">
                  <p className="text-2xl font-black text-foreground">Motor aquecido!</p>
                  <p className="text-sm text-muted-foreground px-10">
                    Sua configuração foi otimizada para o plano de **Venda Fria**. Agora vá ao Dashboard e gere seu primeiro orçamento.
                  </p>
                </div>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3 mt-10">
              {step > 0 && step < STEPS.length - 1 && (
                <Button
                  variant="ghost"
                  onClick={() => setStep(s => s - 1)}
                  className="rounded-xl h-14 font-bold text-muted-foreground hover:bg-muted/50 transition-all flex-1"
                >
                  Voltar
                </Button>
              )}
              <Button
                onClick={handleNext}
                disabled={isSubmitting}
                className={`h-14 gradient-brand text-white shadow-brand font-black rounded-xl text-lg hover:scale-[1.02] active:scale-95 transition-all ${step === 0 || step === STEPS.length - 1 ? 'w-full' : 'flex-1'}`}
              >
                {step === 0 ? 'Abrir minha Conta' : step === STEPS.length - 1 ? 'Entrar no Sistema' : 'Continuar'}
                <ChevronRight className="w-5 h-5 ml-2" />
              </Button>
            </div>

            {step < STEPS.length - 1 && (
              <button
                onClick={onComplete}
                className="w-full text-center text-xs text-muted-foreground mt-6 hover:text-primary transition-colors font-medium underline underline-offset-4"
              >
                Configurar manualmente depois
              </button>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
