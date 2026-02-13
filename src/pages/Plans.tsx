import { useSubscription } from '@/hooks/useSubscription';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Check, Crown, Clock, AlertTriangle, Loader2, Sparkles, Shield, Zap, FileText, MessageSquare } from 'lucide-react';
import { toast } from 'sonner';

const BENEFITS = [
  { icon: FileText, text: 'Orçamentos ilimitados' },
  { icon: Zap, text: 'Geração de PDF profissional' },
  { icon: MessageSquare, text: 'Envio via WhatsApp integrado' },
  { icon: Sparkles, text: 'Catálogo de serviços personalizado' },
  { icon: Shield, text: 'Campos personalizáveis por nicho' },
  { icon: Crown, text: 'Categorias ilimitadas' },
  { icon: FileText, text: 'Histórico completo de orçamentos' },
  { icon: Zap, text: 'Suporte prioritário' },
];

export default function Plans() {
  const {
    subscribed,
    trial_active,
    trial_days_left,
    subscription_end,
    loading,
    startCheckout,
    openPortal,
  } = useSubscription();

  const handleCheckout = async () => {
    try {
      await startCheckout();
    } catch {
      toast.error('Erro ao iniciar checkout');
    }
  };

  const handlePortal = async () => {
    try {
      await openPortal();
    } catch {
      toast.error('Erro ao abrir portal de assinatura');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const expired = !trial_active && !subscribed;

  return (
    <div className="max-w-lg mx-auto space-y-6">
      <div className="animate-fade-up">
        <h1 className="text-2xl font-bold">Seu Plano</h1>
        <p className="text-sm text-muted-foreground">Gerencie sua assinatura do OR Kenkya</p>
      </div>

      {/* Status banner */}
      {subscribed && (
        <div className="flex items-center gap-3 p-4 rounded-xl bg-primary/10 border border-primary/20 animate-fade-up" style={{ animationDelay: '50ms' }}>
          <div className="p-2 rounded-lg bg-primary/20">
            <Crown className="w-5 h-5 text-primary" />
          </div>
          <div>
            <p className="text-sm font-semibold text-primary">Assinatura ativa ✨</p>
            {subscription_end && (
              <p className="text-xs text-muted-foreground">
                Próxima renovação: {new Date(subscription_end).toLocaleDateString('pt-BR')}
              </p>
            )}
          </div>
        </div>
      )}
      {trial_active && !subscribed && (
        <div className="flex items-center gap-3 p-4 rounded-xl bg-chart-4/10 border border-chart-4/20 animate-fade-up" style={{ animationDelay: '50ms' }}>
          <div className="p-2 rounded-lg bg-chart-4/20">
            <Clock className="w-5 h-5 text-chart-4" />
          </div>
          <div>
            <p className="text-sm font-semibold text-chart-4">
              Período de teste — {trial_days_left} {trial_days_left === 1 ? 'dia restante' : 'dias restantes'}
            </p>
            <p className="text-xs text-muted-foreground">Aproveite todos os recursos gratuitamente</p>
          </div>
        </div>
      )}
      {expired && (
        <div className="flex items-center gap-3 p-4 rounded-xl bg-destructive/10 border border-destructive/20 animate-fade-up" style={{ animationDelay: '50ms' }}>
          <div className="p-2 rounded-lg bg-destructive/20">
            <AlertTriangle className="w-5 h-5 text-destructive" />
          </div>
          <p className="text-sm font-semibold text-destructive">
            Seu período de teste expirou. Assine para continuar.
          </p>
        </div>
      )}

      {/* Plan card */}
      <Card className="relative overflow-hidden animate-fade-up" style={{ animationDelay: '100ms' }}>
        <div className="absolute top-0 left-0 right-0 h-1 gradient-brand" />
        {subscribed && (
          <Badge className="absolute top-4 right-4 bg-primary text-primary-foreground gap-1">
            <Crown className="w-3 h-3" /> Seu plano
          </Badge>
        )}
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-xl">
            <Crown className="w-6 h-6 text-primary" />
            OR Kenkya Pro
          </CardTitle>
          <div className="flex items-baseline gap-1 mt-3">
            <span className="text-4xl font-bold gradient-brand-text">R$ 29,90</span>
            <span className="text-sm text-muted-foreground">/mês</span>
          </div>
        </CardHeader>
        <CardContent className="space-y-5">
          <ul className="space-y-3">
            {BENEFITS.map((b, i) => (
              <li key={i} className="flex items-center gap-3 text-sm animate-fade-up" style={{ animationDelay: `${150 + i * 30}ms` }}>
                <div className="w-7 h-7 rounded-lg gradient-brand-subtle flex items-center justify-center flex-shrink-0">
                  <b.icon className="w-3.5 h-3.5 text-primary" />
                </div>
                {b.text}
              </li>
            ))}
          </ul>

          {subscribed ? (
            <Button variant="outline" className="w-full" onClick={handlePortal}>
              Gerenciar assinatura
            </Button>
          ) : (
            <Button className="w-full gradient-brand text-white shadow-brand text-base py-5" onClick={handleCheckout}>
              <Crown className="w-4 h-4 mr-2" />
              Assinar agora
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
