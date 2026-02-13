import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useRoles, AppRole } from '@/hooks/useRoles';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Shield, ShieldCheck, UserCog, Search, Plus, Trash2, Clock, Mail, Phone, Users, AlertTriangle, CheckCircle, LogIn, MessageCircle, MoreVertical, Crown, CalendarPlus, ScrollText } from 'lucide-react';
import { toast } from 'sonner';
import { Navigate } from 'react-router-dom';

interface AdminUser {
  id: string;
  email: string;
  full_name: string;
  phone: string;
  whatsapp: string;
  store_name: string;
  city: string;
  created_at: string;
  last_sign_in_at: string | null;
  roles: AppRole[];
  trial_ends_at: string;
  trial_active: boolean;
  trial_days_left: number;
  subscription_status: string | null;
  subscription_end: string | null;
}

interface AuditLog {
  id: string;
  admin_email: string;
  action: string;
  target_email: string | null;
  details: any;
  created_at: string;
}

const ROLE_LABELS: Record<AppRole, string> = {
  admin_master: 'Admin Master',
  admin: 'Admin',
  suporte: 'Suporte',
  cliente: 'Cliente',
};

const ROLE_COLORS: Record<AppRole, string> = {
  admin_master: 'bg-destructive/10 text-destructive border-destructive/20',
  admin: 'bg-primary/10 text-primary border-primary/20',
  suporte: 'bg-accent/10 text-accent border-accent/20',
  cliente: 'bg-muted text-muted-foreground border-border',
};

const ACTION_LABELS: Record<string, string> = {
  extend_trial: 'Extensão de trial',
  impersonate: 'Impersonação',
  add_role: 'Papel adicionado',
  remove_role: 'Papel removido',
};

function formatDate(d: string | null) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

function formatDateTime(d: string | null) {
  if (!d) return 'Nunca';
  return new Date(d).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

function getSubscriptionLabel(user: AdminUser) {
  const isAdmin = user.roles.includes('admin_master') || user.roles.includes('admin');
  if (isAdmin) return { label: 'Admin', color: 'bg-primary/10 text-primary border-primary/20', icon: ShieldCheck };
  if (user.subscription_status === 'active') return { label: 'Assinante', color: 'bg-primary/10 text-primary border-primary/20', icon: Crown };
  if (user.subscription_status === 'trialing') return { label: 'Trial Stripe', color: 'bg-chart-4/10 text-chart-4 border-chart-4/20', icon: Clock };
  if (user.trial_active) return { label: `Trial (${user.trial_days_left}d)`, color: 'bg-chart-4/10 text-chart-4 border-chart-4/20', icon: Clock };
  return { label: 'Expirado', color: 'bg-destructive/10 text-destructive border-destructive/20', icon: AlertTriangle };
}

function getWhatsAppFollowUpUrl(user: AdminUser, type: 'welcome' | 'expiring' | 'expired') {
  const phone = (user.whatsapp || user.phone || '').replace(/\D/g, '');
  if (!phone) return null;

  const name = user.full_name || 'cliente';
  const messages: Record<string, string> = {
    welcome: `Olá ${name}! 👋 Bem-vindo(a) ao OR Kenkya! Vi que você acabou de criar sua conta. Precisa de alguma ajuda para configurar seus serviços e orçamentos?`,
    expiring: `Olá ${name}! Seu período de teste no OR Kenkya está terminando em breve. Que tal assinar o plano Pro por apenas R$ 29,90/mês e continuar usando sem interrupções?`,
    expired: `Olá ${name}! Vi que seu período de teste no OR Kenkya expirou. Posso te ajudar com alguma dúvida? O plano Pro é R$ 29,90/mês com orçamentos ilimitados!`,
  };

  return `https://wa.me/55${phone}?text=${encodeURIComponent(messages[type])}`;
}

export default function Admin() {
  const { isAdminMaster, loading: rolesLoading } = useRoles();
  const { user } = useAuth();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [addingRole, setAddingRole] = useState<string | null>(null);
  const [filterTab, setFilterTab] = useState('all');
  const [impersonating, setImpersonating] = useState<string | null>(null);
  const [mainTab, setMainTab] = useState<'users' | 'logs'>('users');
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [logsLoading, setLogsLoading] = useState(false);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('list-users');
      if (error) throw error;
      setUsers(data as AdminUser[]);
    } catch (e) {
      toast.error('Erro ao carregar usuários');
      console.error(e);
    }
    setLoading(false);
  }, []);

  const fetchLogs = useCallback(async () => {
    setLogsLoading(true);
    try {
      const { data, error } = await supabase
        .from('admin_audit_logs')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(100);
      if (error) throw error;
      setAuditLogs((data || []) as AuditLog[]);
    } catch (e) {
      console.error(e);
    }
    setLogsLoading(false);
  }, []);

  useEffect(() => {
    if (isAdminMaster) {
      fetchUsers();
      fetchLogs();
    }
  }, [isAdminMaster, fetchUsers, fetchLogs]);

  if (rolesLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  if (!isAdminMaster) return <Navigate to="/" replace />;

  async function logAction(action: string, targetUserId?: string, targetEmail?: string, details?: any) {
    if (!user?.email) return;
    try {
      await supabase.from('admin_audit_logs').insert({
        admin_user_id: user.id,
        admin_email: user.email,
        action,
        target_user_id: targetUserId || null,
        target_email: targetEmail || null,
        details: details || {},
      } as any);
      fetchLogs();
    } catch (e) {
      console.error('Failed to log action:', e);
    }
  }

  async function addRole(userId: string, role: AppRole) {
    const targetUser = users.find(u => u.id === userId);
    const { error } = await supabase.from('user_roles').insert({ user_id: userId, role });
    if (error) {
      if (error.code === '23505') toast.error('Usuário já possui esse papel');
      else toast.error(error.message);
      return;
    }
    toast.success(`Papel ${ROLE_LABELS[role]} adicionado`);
    setAddingRole(null);
    await logAction('add_role', userId, targetUser?.email, { role });
    fetchUsers();
  }

  async function removeRole(userId: string, role: AppRole) {
    if (role === 'admin_master') {
      toast.error('Não é possível remover o papel Admin Master');
      return;
    }
    const targetUser = users.find(u => u.id === userId);
    const { error } = await supabase.from('user_roles').delete().eq('user_id', userId).eq('role', role);
    if (error) { toast.error(error.message); return; }
    toast.success(`Papel ${ROLE_LABELS[role]} removido`);
    await logAction('remove_role', userId, targetUser?.email, { role });
    fetchUsers();
  }

  async function impersonateUser(userId: string) {
    setImpersonating(userId);
    const targetUser = users.find(u => u.id === userId);
    try {
      const { data, error } = await supabase.functions.invoke('impersonate-user', {
        body: { target_user_id: userId },
      });
      if (error) throw error;
      if (data?.url) {
        window.open(data.url, '_blank');
        toast.success('Link de acesso aberto em nova aba');
        await logAction('impersonate', userId, targetUser?.email);
      }
    } catch (e) {
      toast.error('Erro ao gerar link de impersonação');
      console.error(e);
    }
    setImpersonating(null);
  }

  async function extendTrial(userId: string, days: number) {
    const targetUser = users.find(u => u.id === userId);
    if (!targetUser) return;

    const currentEnd = new Date(targetUser.trial_ends_at);
    const base = currentEnd > new Date() ? currentEnd : new Date();
    const newEnd = new Date(base.getTime() + days * 24 * 60 * 60 * 1000);

    const { error } = await supabase
      .from('profiles')
      .update({ trial_ends_at: newEnd.toISOString() } as any)
      .eq('id', userId);

    if (error) {
      toast.error('Erro ao estender trial');
      console.error(error);
      return;
    }
    toast.success(`Trial estendido em ${days} dias`);
    await logAction('extend_trial', userId, targetUser?.email, { days, new_end: newEnd.toISOString() });
    fetchUsers();
  }

  const filtered = users.filter(u => {
    const matchesSearch =
      u.full_name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase()) ||
      u.phone.includes(search) ||
      u.store_name.toLowerCase().includes(search.toLowerCase());

    if (filterTab === 'trial') return matchesSearch && u.trial_active && !u.subscription_status;
    if (filterTab === 'subscribed') return matchesSearch && (u.subscription_status === 'active' || u.subscription_status === 'trialing');
    if (filterTab === 'expired') return matchesSearch && !u.trial_active && !u.subscription_status;
    return matchesSearch;
  });

  const stats = {
    total: users.length,
    trial: users.filter(u => u.trial_active && !u.subscription_status).length,
    subscribed: users.filter(u => u.subscription_status === 'active' || u.subscription_status === 'trialing').length,
    expired: users.filter(u => !u.trial_active && !u.subscription_status).length,
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <ShieldCheck className="w-7 h-7 text-primary" />
        <div>
          <h1 className="text-2xl font-bold">Painel Administrativo</h1>
          <p className="text-sm text-muted-foreground">Gerencie usuários, permissões e assinaturas</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10"><Users className="w-5 h-5 text-primary" /></div>
            <div>
              <p className="text-2xl font-bold">{stats.total}</p>
              <p className="text-xs text-muted-foreground">Total</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-chart-4/10"><Clock className="w-5 h-5 text-chart-4" /></div>
            <div>
              <p className="text-2xl font-bold">{stats.trial}</p>
              <p className="text-xs text-muted-foreground">Em trial</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10"><Crown className="w-5 h-5 text-primary" /></div>
            <div>
              <p className="text-2xl font-bold">{stats.subscribed}</p>
              <p className="text-xs text-muted-foreground">Assinantes</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-destructive/10"><AlertTriangle className="w-5 h-5 text-destructive" /></div>
            <div>
              <p className="text-2xl font-bold">{stats.expired}</p>
              <p className="text-xs text-muted-foreground">Expirados</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main tabs: Users vs Logs */}
      <Tabs value={mainTab} onValueChange={v => setMainTab(v as 'users' | 'logs')}>
        <TabsList>
          <TabsTrigger value="users" className="gap-1.5"><UserCog className="w-4 h-4" /> Usuários</TabsTrigger>
          <TabsTrigger value="logs" className="gap-1.5"><ScrollText className="w-4 h-4" /> Log de Ações</TabsTrigger>
        </TabsList>
      </Tabs>

      {mainTab === 'users' && (
        <Card>
          <CardHeader>
            <div className="flex flex-col gap-3">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <CardTitle className="flex items-center gap-2">
                  <UserCog className="w-5 h-5" />
                  Usuários ({filtered.length})
                </CardTitle>
                <div className="relative max-w-xs w-full">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Buscar nome, email, telefone..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    className="pl-9"
                  />
                </div>
              </div>
              <Tabs value={filterTab} onValueChange={setFilterTab}>
                <TabsList>
                  <TabsTrigger value="all">Todos</TabsTrigger>
                  <TabsTrigger value="trial">Trial ({stats.trial})</TabsTrigger>
                  <TabsTrigger value="subscribed">Assinantes ({stats.subscribed})</TabsTrigger>
                  <TabsTrigger value="expired">Expirados ({stats.expired})</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
              </div>
            ) : filtered.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">Nenhum usuário encontrado</p>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Usuário</TableHead>
                      <TableHead>Contato</TableHead>
                      <TableHead>Loja</TableHead>
                      <TableHead>Assinatura</TableHead>
                      <TableHead>Papéis</TableHead>
                      <TableHead className="text-right">Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filtered.map(user => {
                      const sub = getSubscriptionLabel(user);
                      const SubIcon = sub.icon;
                      return (
                        <TableRow key={user.id}>
                          <TableCell>
                            <div>
                              <p className="font-medium">{user.full_name || user.store_name || user.email}</p>
                              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                <Mail className="w-3 h-3" />
                                {user.email}
                              </div>
                              <p className="text-xs text-muted-foreground">
                                Cadastro: {formatDate(user.created_at)} · Último: {formatDateTime(user.last_sign_in_at)}
                              </p>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1 text-sm">
                              <Phone className="w-3 h-3 text-muted-foreground" />
                              {user.phone || '—'}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div>
                              <p className="text-sm font-medium">{user.store_name || '—'}</p>
                              <p className="text-xs text-muted-foreground">{user.city || '—'}</p>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className={`gap-1 ${sub.color}`}>
                              <SubIcon className="w-3 h-3" />
                              {sub.label}
                            </Badge>
                            {user.subscription_end && (
                              <p className="text-xs text-muted-foreground mt-1">
                                Até {formatDate(user.subscription_end)}
                              </p>
                            )}
                            {!user.subscription_status && (
                              <p className="text-xs text-muted-foreground mt-1">
                                Trial até {formatDate(user.trial_ends_at)}
                              </p>
                            )}
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-wrap gap-1.5">
                              {user.roles.map(role => (
                                <Badge key={role} variant="outline" className={`gap-1 ${ROLE_COLORS[role]}`}>
                                  <Shield className="w-3 h-3" />
                                  {ROLE_LABELS[role]}
                                  {role !== 'admin_master' && (
                                    <AlertDialog>
                                      <AlertDialogTrigger asChild>
                                        <button className="ml-1 hover:text-destructive">
                                          <Trash2 className="w-3 h-3" />
                                        </button>
                                      </AlertDialogTrigger>
                                      <AlertDialogContent>
                                        <AlertDialogHeader>
                                          <AlertDialogTitle>Remover papel?</AlertDialogTitle>
                                          <AlertDialogDescription>
                                            O papel <strong>{ROLE_LABELS[role]}</strong> será removido de <strong>{user.full_name || user.email}</strong>. Deseja continuar?
                                          </AlertDialogDescription>
                                        </AlertDialogHeader>
                                        <AlertDialogFooter>
                                          <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                          <AlertDialogAction onClick={() => removeRole(user.id, role)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                                            Remover
                                          </AlertDialogAction>
                                        </AlertDialogFooter>
                                      </AlertDialogContent>
                                    </AlertDialog>
                                  )}
                                </Badge>
                              ))}
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center gap-1 justify-end">
                              {addingRole === user.id ? (
                                <div className="flex items-center gap-2">
                                  <Select onValueChange={(v) => addRole(user.id, v as AppRole)}>
                                    <SelectTrigger className="w-28">
                                      <SelectValue placeholder="Papel..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                      {(['admin', 'suporte', 'cliente'] as AppRole[])
                                        .filter(r => !user.roles.includes(r))
                                        .map(r => (
                                          <SelectItem key={r} value={r}>{ROLE_LABELS[r]}</SelectItem>
                                        ))}
                                    </SelectContent>
                                  </Select>
                                  <Button size="sm" variant="ghost" onClick={() => setAddingRole(null)}>✕</Button>
                                </div>
                              ) : (
                                <DropdownMenu>
                                  <DropdownMenuTrigger asChild>
                                    <Button size="sm" variant="outline">
                                      <MoreVertical className="w-4 h-4" />
                                    </Button>
                                  </DropdownMenuTrigger>
                                  <DropdownMenuContent align="end">
                                    <DropdownMenuItem onClick={() => setAddingRole(user.id)}>
                                      <Plus className="w-4 h-4 mr-2" />
                                      Adicionar papel
                                    </DropdownMenuItem>
                                    <DropdownMenuItem
                                      onClick={() => impersonateUser(user.id)}
                                      disabled={impersonating === user.id}
                                    >
                                      <LogIn className="w-4 h-4 mr-2" />
                                      Entrar como usuário
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => extendTrial(user.id, 7)}>
                                      <CalendarPlus className="w-4 h-4 mr-2" />
                                      +7 dias de trial
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => extendTrial(user.id, 15)}>
                                      <CalendarPlus className="w-4 h-4 mr-2" />
                                      +15 dias de trial
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => extendTrial(user.id, 30)}>
                                      <CalendarPlus className="w-4 h-4 mr-2" />
                                      +30 dias de trial
                                    </DropdownMenuItem>
                                    {(() => {
                                      const welcomeUrl = getWhatsAppFollowUpUrl(user, 'welcome');
                                      const expiringUrl = getWhatsAppFollowUpUrl(user, 'expiring');
                                      const expiredUrl = getWhatsAppFollowUpUrl(user, 'expired');
                                      if (!welcomeUrl) return (
                                        <DropdownMenuItem disabled>
                                          <MessageCircle className="w-4 h-4 mr-2" />
                                          Sem WhatsApp
                                        </DropdownMenuItem>
                                      );
                                      return (
                                        <>
                                          <DropdownMenuItem onClick={() => window.open(welcomeUrl, '_blank')}>
                                            <MessageCircle className="w-4 h-4 mr-2" />
                                            WhatsApp: Boas-vindas
                                          </DropdownMenuItem>
                                          <DropdownMenuItem onClick={() => window.open(expiringUrl!, '_blank')}>
                                            <MessageCircle className="w-4 h-4 mr-2" />
                                            WhatsApp: Trial expirando
                                          </DropdownMenuItem>
                                          <DropdownMenuItem onClick={() => window.open(expiredUrl!, '_blank')}>
                                            <MessageCircle className="w-4 h-4 mr-2" />
                                            WhatsApp: Trial expirado
                                          </DropdownMenuItem>
                                        </>
                                      );
                                    })()}
                                  </DropdownMenuContent>
                                </DropdownMenu>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {mainTab === 'logs' && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ScrollText className="w-5 h-5" />
              Histórico de Ações
            </CardTitle>
          </CardHeader>
          <CardContent>
            {logsLoading ? (
              <div className="flex justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
              </div>
            ) : auditLogs.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">Nenhuma ação registrada</p>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Data/Hora</TableHead>
                      <TableHead>Admin</TableHead>
                      <TableHead>Ação</TableHead>
                      <TableHead>Usuário Alvo</TableHead>
                      <TableHead>Detalhes</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {auditLogs.map(log => (
                      <TableRow key={log.id}>
                        <TableCell className="text-sm whitespace-nowrap">{formatDateTime(log.created_at)}</TableCell>
                        <TableCell className="text-sm">{log.admin_email}</TableCell>
                        <TableCell>
                          <Badge variant="outline">{ACTION_LABELS[log.action] || log.action}</Badge>
                        </TableCell>
                        <TableCell className="text-sm">{log.target_email || '—'}</TableCell>
                        <TableCell className="text-xs text-muted-foreground max-w-[200px] truncate">
                          {log.details && Object.keys(log.details).length > 0
                            ? Object.entries(log.details).map(([k, v]) => `${k}: ${v}`).join(', ')
                            : '—'}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
