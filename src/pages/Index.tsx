import { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FilePlus, FileText, DollarSign, Eye, Copy, Search, TrendingUp, Zap, ArrowRight, Calendar, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useQuotes, useServices } from '@/hooks/useStore';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

const statusMap: Record<string, { label: string; class: string }> = {
  sent: { label: 'Enviado', class: 'bg-primary/10 text-primary border-primary/20' },
  approved: { label: 'Aprovado', class: 'bg-chart-4/10 text-chart-4 border-chart-4/20' },
  paid: { label: 'Pago', class: 'bg-chart-4/10 text-chart-4 border-chart-4/20' },
  rejected: { label: 'Recusado', class: 'bg-destructive/10 text-destructive border-destructive/20' },
};

export default function Dashboard() {
  const { quotes, duplicateQuote, loading: quotesLoading } = useQuotes();
  const { services, loading: servicesLoading } = useServices();
  const navigate = useNavigate();
  const [globalSearch, setGlobalSearch] = useState('');

  const loading = quotesLoading || servicesLoading;

  const now = new Date();
  const monthQuotes = quotes.filter(q => {
    const d = new Date(q.createdAt);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });

  const totalValue = monthQuotes.reduce((sum, q) => sum + q.total, 0);
  const approvedCount = monthQuotes.filter(q => q.status === 'approved' || q.status === 'paid').length;
  const conversionRate = monthQuotes.length > 0 ? Math.round((approvedCount / monthQuotes.length) * 100) : 0;

  // Chart data: quotes per day in the last 7 days
  const chartData = useMemo(() => {
    const days = 7;
    const result = [];
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
      const count = quotes.filter(q => {
        const qd = new Date(q.createdAt);
        return qd.getDate() === d.getDate() && qd.getMonth() === d.getMonth() && qd.getFullYear() === d.getFullYear();
      }).length;
      result.push({ name: dateStr, total: count });
    }
    return result;
  }, [quotes]);

  const searchResults = globalSearch.trim()
    ? quotes.filter(q => q.code.toLowerCase().includes(globalSearch.toLowerCase()) || q.clientName.toLowerCase().includes(globalSearch.toLowerCase()))
    : null;

  const recent = quotes.slice(0, 5);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="animate-fade-in">
          <h1 className="text-3xl font-extrabold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground text-sm flex items-center gap-1.5 mt-1">
            <Calendar className="w-3.5 h-3.5" /> {new Date().toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}
          </p>
        </div>
        <Link to="/quotes/new">
          <Button className="gradient-brand shadow-brand text-white gap-2 h-11 px-5">
            <FilePlus className="w-5 h-5" />
            <span className="hidden sm:inline">Novo Orçamento</span>
            <span className="sm:hidden">Novo</span>
          </Button>
        </Link>
      </div>

      {/* Global search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Buscar por nº ou nome do cliente..."
          value={globalSearch}
          onChange={e => setGlobalSearch(e.target.value)}
          className="pl-11 h-11 bg-card border-none shadow-sm focus-visible:ring-primary/20"
        />
      </div>

      {searchResults ? (
        <Card className="animate-in fade-in slide-in-from-bottom-2 duration-300">
          <CardHeader><CardTitle className="text-lg">Resultados ({searchResults.length})</CardTitle></CardHeader>
          <CardContent>
            {searchResults.length === 0 ? (
              <p className="text-muted-foreground text-sm text-center py-4">Nenhum orçamento encontrado.</p>
            ) : (
              <div className="space-y-2">
                {searchResults.map(q => {
                  const st = statusMap[q.status] || statusMap.sent;
                  return (
                    <button key={q.id} onClick={() => navigate(`/quotes/${q.id}`)}
                      className="w-full flex items-center justify-between p-4 rounded-xl hover:bg-muted/50 transition-all text-left group border border-transparent hover:border-border">
                      <div>
                        <span className="font-mono text-xs text-muted-foreground">{q.code}</span>
                        <div className="font-semibold text-base">{q.clientName}</div>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="font-bold text-lg">R$ {q.total.toFixed(2).replace('.', ',')}</span>
                        <Badge variant="outline" className={`${st.class} font-semibold py-1`}>{st.label}</Badge>
                        <ArrowRight className="w-5 h-5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Orçamentos (mês)', value: monthQuotes.length, icon: FileText, color: 'text-blue-500', bg: 'bg-blue-500/10' },
              { label: 'Valor Orçado', value: `R$ ${totalValue.toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`, icon: DollarSign, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
              { label: 'Taxa de Conversão', value: `${conversionRate}%`, icon: TrendingUp, color: 'text-amber-500', bg: 'bg-amber-500/10' },
              { label: 'Serviços Ativos', value: services.filter(s => s.active).length, icon: Zap, color: 'text-purple-500', bg: 'bg-purple-500/10' },
            ].map((stat, i) => (
              <Card key={i} className="overflow-hidden border-none shadow-sm hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground mb-1">{stat.label}</p>
                      <h3 className="text-2xl font-bold">{stat.value}</h3>
                    </div>
                    <div className={`p-3 rounded-2xl ${stat.bg} ${stat.color}`}>
                      <stat.icon className="w-6 h-6" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Chart Area */}
            <Card className="lg:col-span-2 border-none shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg font-bold flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-primary" />
                  Volume de Orçamentos
                  <Badge variant="secondary" className="font-normal text-[10px] ml-2 tracking-wider uppercase">Últimos 7 dias</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[240px] w-full pt-4">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData}>
                      <defs>
                        <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.1} />
                          <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} dy={10} />
                      <YAxis hide domain={[0, 'auto']} />
                      <Tooltip
                        contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}
                        labelStyle={{ fontWeight: 'bold', marginBottom: '4px' }}
                      />
                      <Area type="monotone" dataKey="total" stroke="hsl(var(--primary))" strokeWidth={3} fillOpacity={1} fill="url(#colorTotal)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Quick Access / Recent activity sidebar style */}
            <Card className="border-none shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg font-bold">Resumo Recente</CardTitle>
              </CardHeader>
              <CardContent className="px-0">
                {recent.length === 0 ? (
                  <div className="text-center py-8 px-6 space-y-3">
                    <div className="w-12 h-12 rounded-full bg-muted mx-auto flex items-center justify-center">
                      <FilePlus className="w-6 h-6 text-muted-foreground" />
                    </div>
                    <p className="text-sm text-muted-foreground">Nada por aqui ainda.</p>
                  </div>
                ) : (
                  <div className="divide-y divide-border/50">
                    {recent.map((q) => {
                      const st = statusMap[q.status] || statusMap.sent;
                      return (
                        <div key={q.id} onClick={() => navigate(`/quotes/${q.id}`)}
                          className="px-6 py-4 hover:bg-muted/30 transition-colors cursor-pointer flex items-center justify-between group">
                          <div className="min-w-0 flex-1">
                            <p className="font-semibold text-sm truncate">{q.clientName}</p>
                            <p className="text-xs text-muted-foreground font-mono mt-0.5">{q.code}</p>
                          </div>
                          <div className="text-right ml-4">
                            <p className="font-bold text-sm">R$ {q.total.toFixed(0)}</p>
                            <span className={`text-[10px] font-bold uppercase tracking-wider ${st.class.split(' ')[1]}`}>
                              {st.label}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
                <div className="px-6 pt-4 mt-2">
                  <Link to="/quotes">
                    <Button variant="outline" className="w-full text-xs font-semibold h-9 rounded-xl">
                      Ver tudo <ArrowRight className="w-3 h-3 ml-2" />
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>

          {quotes.length === 0 && (
            <Card className="border-dashed border-2 bg-muted/5">
              <CardContent className="py-12 text-center space-y-6">
                <div className="w-20 h-20 rounded-3xl gradient-brand-subtle mx-auto flex items-center justify-center animate-pulse">
                  <FilePlus className="w-10 h-10 text-primary" />
                </div>
                <div className="max-w-xs mx-auto">
                  <h3 className="text-xl font-bold">Pronto para começar?</h3>
                  <p className="text-sm text-muted-foreground mt-2">
                    Transforme suas demandas em orçamentos profissionais em segundos.
                  </p>
                </div>
                <Link to="/quotes/new">
                  <Button className="gradient-brand text-white shadow-brand h-12 px-8 rounded-2xl gap-2 text-base">
                    <Plus className="w-5 h-5" /> Criar Primeiro Orçamento
                  </Button>
                </Link>
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
