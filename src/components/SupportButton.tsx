import { useSubscription } from '@/hooks/useSubscription';
import { useProfile } from '@/hooks/useStore';
import { useRoles } from '@/hooks/useRoles';
import WhatsAppIcon from '@/components/WhatsAppIcon';
import { MessageCircle } from 'lucide-react';
import { useState } from 'react';

const SUPPORT_NUMBER = '5516991962010';

export default function SupportButton() {
  const { subscribed } = useSubscription();
  const { isAdmin } = useRoles();
  const { profile } = useProfile();
  const [open, setOpen] = useState(false);

  const isPro = subscribed || isAdmin;
  const name = profile.storeName || 'cliente';

  const message = isPro
    ? `Olá! Sou ${name}, assinante Pro do OR Kenkya. Preciso de suporte.`
    : `Olá! Sou ${name}, estou no período de teste do OR Kenkya. Preciso de ajuda.`;

  const url = `https://wa.me/${SUPPORT_NUMBER}?text=${encodeURIComponent(message)}`;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-2">
      {open && (
        <div className="bg-card border border-border rounded-xl shadow-lg p-4 w-72 animate-in slide-in-from-bottom-2 fade-in duration-200">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-semibold">Suporte OR Kenkya</h3>
            <button onClick={() => setOpen(false)} className="text-muted-foreground hover:text-foreground text-lg leading-none">&times;</button>
          </div>

          {isPro ? (
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                <span className="text-xs text-primary font-medium">Atendimento prioritário</span>
              </div>
              <p className="text-xs text-muted-foreground">
                Como assinante Pro, você tem atendimento em poucos minutos.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-chart-4" />
                <span className="text-xs text-chart-4 font-medium">Suporte básico</span>
              </div>
              <p className="text-xs text-muted-foreground">
                Respostas em até 24h. Assine o Pro para atendimento prioritário em minutos.
              </p>
            </div>
          )}

          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 flex items-center justify-center gap-2 w-full rounded-lg bg-[hsl(142,70%,45%)] hover:bg-[hsl(142,70%,40%)] text-white py-2.5 text-sm font-medium transition-colors"
          >
            <WhatsAppIcon className="w-4 h-4" />
            Abrir WhatsApp
          </a>
        </div>
      )}

      <button
        onClick={() => setOpen(!open)}
        className="w-14 h-14 rounded-full bg-[hsl(142,70%,45%)] hover:bg-[hsl(142,70%,40%)] text-white shadow-lg flex items-center justify-center transition-all hover:scale-105"
        aria-label="Suporte via WhatsApp"
      >
        {open ? (
          <MessageCircle className="w-6 h-6" />
        ) : (
          <WhatsAppIcon className="w-7 h-7" />
        )}
      </button>
    </div>
  );
}
