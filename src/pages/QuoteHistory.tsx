import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Eye, Copy, Trash2, Archive, History } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { useQuotes } from '@/hooks/useStore';
import { toast } from 'sonner';

const statusMap: Record<string, { label: string; class: string }> = {
  sent: { label: 'Enviado', class: 'bg-primary/10 text-primary border-primary/20' },
  approved: { label: 'Aprovado', class: 'bg-amber-100 text-amber-700 border-amber-200' },
  paid: { label: 'Pago', class: 'bg-green-100 text-green-700 border-green-200' },
  rejected: { label: 'Recusado', class: 'bg-destructive/10 text-destructive border-destructive/20' },
};

const archivedStatuses = ['rejected', 'paid'];

export default function QuoteHistory() {
  const { quotes, loading, duplicateQuote, deleteQuote } = useQuotes();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState('active');

  const filtered = quotes.filter(q =>
    q.clientName.toLowerCase().includes(search.toLowerCase()) ||
    q.deviceModel.toLowerCase().includes(search.toLowerCase()) ||
    q.code.toLowerCase().includes(search.toLowerCase())
  );

  const activeQuotes = filtered.filter(q => !archivedStatuses.includes(q.status));
  const archivedQuotes = filtered.filter(q => archivedStatuses.includes(q.status));

  const displayQuotes = tab === 'active' ? activeQuotes : archivedQuotes;

  if (loading && quotes.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-up">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Histórico</h1>
          <p className="text-muted-foreground">Gerencie seus orçamentos e acompanhe o status</p>
        </div>
        <div className="flex items-center gap-3">
          <Button onClick={() => navigate('/quotes/new')} className="gradient-brand text-white gap-2 shadow-brand h-11 rounded-xl px-6">
            Novo Orçamento
          </Button>
        </div>
      </div>

      <div className="glass-card p-4 rounded-2xl flex flex-col sm:flex-row items-center gap-4">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Buscar por cliente, modelo ou código..." value={search} onChange={e => setSearch(e.target.value)}
            className="pl-10 h-11 bg-background/50 border-none rounded-xl" />
        </div>
        <Tabs value={tab} onValueChange={setTab} className="w-full sm:w-auto">
          <TabsList className="bg-muted/50 p-1 rounded-xl h-11 w-full justify-start">
            <TabsTrigger value="active" className="rounded-lg px-6">Ativos ({activeQuotes.length})</TabsTrigger>
            <TabsTrigger value="archived" className="rounded-lg px-6 gap-2">
              <Archive className="w-4 h-4" /> Arquivados ({archivedQuotes.length})
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {displayQuotes.length === 0 ? (
        <Card className="border-dashed border-2 bg-muted/20">
          <CardContent className="py-20 text-center">
            <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center mx-auto mb-6">
              <History className="w-10 h-10 text-muted-foreground" />
            </div>
            <p className="text-muted-foreground font-medium text-lg">
              {quotes.length === 0 ? 'Você ainda não gerou nenhum orçamento.' : 'Nenhum orçamento encontrado nesta aba.'}
            </p>
            {quotes.length === 0 && (
              <Button onClick={() => navigate('/quotes/new')} variant="link" className="text-primary mt-2 text-base">Crie seu primeiro agora</Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {displayQuotes.map(q => {
            const st = statusMap[q.status] || statusMap.sent;
            return (
              <Card key={q.id} className="premium-card group border-none">
                <CardContent className="p-0 overflow-hidden">
                  <div className="flex flex-col sm:flex-row sm:items-center">
                    {/* Status indicator on the left */}
                    <div className={`w-1.5 self-stretch ${st.class.split(' ')[1].replace('text-', 'bg-')}`} />

                    <div className="flex-1 p-5 grid grid-cols-1 sm:grid-cols-4 md:grid-cols-6 gap-4 items-center">
                      {/* Code and Date */}
                      <div className="flex flex-col">
                        <span className="text-[10px] uppercase font-bold text-muted-foreground mb-1">Código / Data</span>
                        <div className="flex items-center gap-2">
                          <code className="bg-muted px-1.5 py-0.5 rounded text-[11px] font-mono">{q.code}</code>
                          <span className="text-xs text-muted-foreground font-medium">{new Date(q.createdAt).toLocaleDateString('pt-BR')}</span>
                        </div>
                      </div>

                      {/* Client */}
                      <div className="sm:col-span-1 md:col-span-2 flex flex-col">
                        <span className="text-[10px] uppercase font-bold text-muted-foreground mb-1">Cliente</span>
                        <p className="font-bold text-base tracking-tight truncate">{q.clientName}</p>
                        <p className="text-xs text-muted-foreground font-medium truncate">{q.deviceModel}</p>
                      </div>

                      {/* Value */}
                      <div className="flex flex-col">
                        <span className="text-[10px] uppercase font-bold text-muted-foreground mb-1">Valor Total</span>
                        <p className="font-bold text-base text-foreground">
                          <span className="text-[10px] text-muted-foreground mr-1">R$</span>
                          {q.total.toFixed(2).replace('.', ',')}
                        </p>
                      </div>

                      {/* Status */}
                      <div className="flex flex-col">
                        <span className="text-[10px] uppercase font-bold text-muted-foreground mb-1">Status</span>
                        <Badge variant="outline" className={`${st.class} rounded-lg px-2.5 py-0.5 font-bold uppercase text-[9px] tracking-wider border-none`}>
                          {st.label}
                        </Badge>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center justify-end gap-2 md:col-start-6">
                        <Button variant="outline" size="icon" onClick={() => navigate(`/quotes/${q.id}`)}
                          className="rounded-xl h-10 w-10 hover:bg-primary/5 hover:text-primary hover:border-primary/30 active:scale-95 transition-all">
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button variant="outline" size="icon" onClick={async () => {
                          try {
                            const d = await duplicateQuote(q.id);
                            if (d) navigate(`/quotes/${d.id}`);
                          } catch (e) { }
                        }}
                          className="rounded-xl h-10 w-10 hover:bg-amber-500/5 hover:text-amber-600 hover:border-amber-500/30 active:scale-95 transition-all">
                          <Copy className="w-4 h-4" />
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="outline" size="icon" className="rounded-xl h-10 w-10 hover:bg-destructive/5 hover:text-destructive hover:border-destructive/30 active:scale-95 transition-all">
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent className="rounded-3xl p-8">
                            <AlertDialogHeader>
                              <AlertDialogTitle className="text-xl font-bold">Excluir orçamento?</AlertDialogTitle>
                              <AlertDialogDescription>
                                O orçamento <strong className="text-foreground">{q.code}</strong> para <strong className="text-foreground">{q.clientName}</strong> será removido permanentemente.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter className="mt-4">
                              <AlertDialogCancel className="rounded-xl border-none bg-muted hover:bg-muted/80">Cancelar</AlertDialogCancel>
                              <AlertDialogAction onClick={() => deleteQuote(q.id)} className="rounded-xl bg-destructive text-destructive-foreground hover:bg-destructive/90">
                                Confirmar Exclusão
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
