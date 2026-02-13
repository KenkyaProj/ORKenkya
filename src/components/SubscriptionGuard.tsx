import { ReactNode } from 'react';
import { useLocation, Navigate } from 'react-router-dom';
import { useSubscription } from '@/hooks/useSubscription';
import { Button } from '@/components/ui/button';
import { Crown, AlertTriangle } from 'lucide-react';
import { Link } from 'react-router-dom';

interface Props {
  children: ReactNode;
}

export function SubscriptionGuard({ children }: Props) {
  const { hasAccess, loading, subscribed, trial_active, trial_days_left, startCheckout } = useSubscription();
  const location = useLocation();

  // Always allow /plans and /admin
  const freePaths = ['/plans', '/admin'];
  const isFree = freePaths.some(p => location.pathname.startsWith(p));

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  // If no access and not on a free path, show paywall
  if (!hasAccess && !isFree) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-center space-y-4 max-w-md mx-auto">
        <div className="p-4 rounded-full bg-destructive/10">
          <AlertTriangle className="w-10 h-10 text-destructive" />
        </div>
        <h2 className="text-xl font-bold">Seu período de teste expirou</h2>
        <p className="text-sm text-muted-foreground">
          Para continuar criando orçamentos profissionais, assine o plano OR Kenkya Pro.
        </p>
        <div className="flex gap-3">
          <Button asChild variant="outline">
            <Link to="/plans">Ver plano</Link>
          </Button>
          <Button onClick={() => startCheckout()}>
            <Crown className="w-4 h-4 mr-2" />
            Assinar agora — R$ 29,90/mês
          </Button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

export function TrialBanner() {
  const { trial_active, subscribed, trial_days_left } = useSubscription();

  if (subscribed || !trial_active || trial_days_left > 3) return null;

  return (
    <div className="bg-chart-4/10 border-b border-chart-4/20 px-4 py-2 text-center text-sm">
      <span className="text-chart-4 font-medium">
        Seu teste expira em {trial_days_left} {trial_days_left === 1 ? 'dia' : 'dias'}
      </span>
      {' · '}
      <Link to="/plans" className="text-primary underline underline-offset-2 font-medium">
        Ver plano
      </Link>
    </div>
  );
}
