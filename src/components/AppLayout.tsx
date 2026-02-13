import { ReactNode, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Wrench, FilePlus, History, Settings, Menu, X, Plus, Sun, Moon, LogOut, ShieldCheck, Crown, HelpCircle, RotateCcw } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useRoles } from '@/hooks/useRoles';
import { Button } from '@/components/ui/button';
import { TrialBanner } from '@/components/SubscriptionGuard';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { useProfile } from '@/hooks/useStore';
import { useDarkMode } from '@/hooks/useDarkMode';
import logo from '@/assets/logo.png';
import SupportButton from '@/components/SupportButton';

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/services', icon: Wrench, label: 'Serviços' },
  { to: '/quotes/new', icon: FilePlus, label: 'Novo Orçamento' },
  { to: '/quotes', icon: History, label: 'Histórico' },
  { to: '/plans', icon: Crown, label: 'Planos' },
  { to: '/faq', icon: HelpCircle, label: 'FAQ' },
];

interface AppLayoutProps {
  children: ReactNode;
  onRedoOnboarding?: () => void;
}

export default function AppLayout({ children, onRedoOnboarding }: AppLayoutProps) {
  const location = useLocation();
  const { profile, updateProfile } = useProfile();
  const { user, signOut } = useAuth();
  const { isAdminMaster } = useRoles();
  const { dark, toggle: toggleDark } = useDarkMode();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [newCategory, setNewCategory] = useState('');
  const [newCustomField, setNewCustomField] = useState('');

  function addCategory() {
    const cat = newCategory.trim();
    if (!cat) return;
    if (profile.categories.includes(cat)) return;
    updateProfile({ categories: [...profile.categories, cat] });
    setNewCategory('');
  }

  function removeCategory(cat: string) {
    updateProfile({ categories: profile.categories.filter(c => c !== cat) });
  }

  function addCustomField() {
    const label = newCustomField.trim();
    if (!label) return;
    const current = profile.customFieldLabels || [];
    if (current.includes(label)) return;
    updateProfile({ customFieldLabels: [...current, label] });
    setNewCustomField('');
  }

  function removeCustomField(label: string) {
    updateProfile({ customFieldLabels: (profile.customFieldLabels || []).filter(l => l !== label) });
  }

  const sidebar = (
    <div className="flex flex-col h-full bg-sidebar text-sidebar-foreground">
      <div className="p-6 flex items-center gap-4">
        <div className="w-10 h-10 rounded-xl bg-sidebar-primary flex items-center justify-center p-2 shadow-lg shadow-sidebar-primary/20">
          <img src={logo} alt="OR Kenkya" className="w-full h-full object-contain brightness-0 invert" />
        </div>
        <div>
          <h1 className="text-lg font-bold text-sidebar-primary-foreground tracking-tight">OR Kenkya</h1>
          <p className="text-[10px] uppercase tracking-widest text-sidebar-foreground/40 font-bold">Pro Edition</p>
        </div>
      </div>

      <nav className="flex-1 px-4 mt-4 space-y-1.5 overflow-y-auto">
        {navItems.map(item => {
          const active = location.pathname === item.to || (item.to !== '/' && location.pathname.startsWith(item.to));
          return (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-300 ${active
                  ? 'bg-sidebar-accent text-sidebar-primary shadow-sidebar-accent/50'
                  : 'text-sidebar-foreground/60 hover:bg-sidebar-accent/30 hover:text-sidebar-foreground'
                }`}
            >
              <item.icon className={`w-5 h-5 transition-transform duration-300 ${active ? 'scale-110' : ''}`} />
              {item.label}
              {active && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-sidebar-primary animate-pulse-subtle" />}
            </Link>
          );
        })}
        {isAdminMaster && (
          <Link
            to="/admin"
            onClick={() => setMobileOpen(false)}
            className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-300 ${location.pathname === '/admin'
                ? 'bg-sidebar-accent text-sidebar-primary'
                : 'text-sidebar-foreground/60 hover:bg-sidebar-accent/30 hover:text-sidebar-foreground'
              }`}
          >
            <ShieldCheck className="w-5 h-5" />
            Admin
            {location.pathname === '/admin' && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-sidebar-primary animate-pulse-subtle" />}
          </Link>
        )}
      </nav>

      <div className="p-4 mt-auto border-t border-sidebar-border bg-sidebar-background/50 space-y-2">
        {/* User Info */}
        <div className="flex items-center gap-3 px-3 py-3 mb-2 rounded-xl bg-sidebar-accent/20 border border-sidebar-border/30">
          <div className="w-8 h-8 rounded-lg gradient-brand flex items-center justify-center text-[10px] font-bold text-white uppercase">
            {user?.email?.slice(0, 2) || 'UK'}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold truncate text-sidebar-primary-foreground">{profile.storeName}</p>
            <p className="text-[10px] truncate text-sidebar-foreground/40">{user?.email}</p>
          </div>
        </div>

        <button
          onClick={toggleDark}
          className="flex items-center justify-between w-full px-3 py-2 rounded-lg text-xs text-sidebar-foreground/60 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground transition-all"
        >
          <span className="flex items-center gap-3">
            {dark ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            {dark ? 'Escuro' : 'Claro'}
          </span>
          <Switch checked={dark} onCheckedChange={toggleDark} className="pointer-events-none scale-75" />
        </button>

        <Dialog open={settingsOpen} onOpenChange={setSettingsOpen}>
          <DialogTrigger asChild>
            <button className="flex items-center gap-3 px-3 py-2 rounded-lg text-xs w-full text-sidebar-foreground/60 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground transition-all">
              <Settings className="w-4 h-4" />
              Configurações
            </button>
          </DialogTrigger>
          <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto rounded-3xl p-6">
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold tracking-tight">Configurações</DialogTitle>
            </DialogHeader>
            <Tabs defaultValue="store">
              <TabsList className="w-full bg-muted/50 p-1 rounded-xl h-11 mb-6">
                <TabsTrigger value="store" className="flex-1 rounded-lg">Dados da Loja</TabsTrigger>
                <TabsTrigger value="fields" className="flex-1 rounded-lg">Campos</TabsTrigger>
                <TabsTrigger value="categories" className="flex-1 rounded-lg">Categorias</TabsTrigger>
              </TabsList>

              <TabsContent value="store" className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
                <div className="p-4 rounded-2xl border border-border bg-muted/10 space-y-4">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground ml-1">Nome da empresa</Label>
                      <Input value={profile.storeName} onChange={e => updateProfile({ storeName: e.target.value })}
                        className="rounded-xl h-11 bg-card border-none shadow-sm" placeholder="Sua marca aqui" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground ml-1">Cidade</Label>
                        <Input value={profile.city} onChange={e => updateProfile({ city: e.target.value })}
                          className="rounded-xl h-11 bg-card border-none shadow-sm" placeholder="Ex: São Paulo" />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground ml-1">WhatsApp</Label>
                        <Input value={profile.whatsapp} onChange={e => updateProfile({ whatsapp: e.target.value })}
                          className="rounded-xl h-11 bg-card border-none shadow-sm" placeholder="(11) 99999-9999" />
                      </div>
                    </div>
                  </div>
                </div>

                {onRedoOnboarding && (
                  <button
                    onClick={() => { setSettingsOpen(false); onRedoOnboarding(); }}
                    className="flex items-center gap-2 px-4 py-3 rounded-xl text-xs w-full text-muted-foreground hover:bg-muted/50 hover:text-foreground transition-all border border-transparent hover:border-border"
                  >
                    <RotateCcw className="w-4 h-4" />
                    Refazer fluxo de configuração inicial
                  </button>
                )}
              </TabsContent>

              <TabsContent value="fields" className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
                <div className="p-4 rounded-2xl border border-border bg-muted/10 space-y-4">
                  <p className="text-xs font-medium text-muted-foreground">Personalize os nomes dos campos para seu nicho</p>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground ml-1">Campo "Modelo / Referência"</Label>
                      <Input value={profile.fieldLabels.deviceModel}
                        className="rounded-xl h-11 bg-card border-none shadow-sm"
                        onChange={e => updateProfile({ fieldLabels: { ...profile.fieldLabels, deviceModel: e.target.value } })}
                        placeholder="Ex: Veículo, Obra, Equipamento" />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground ml-1">Campo "Descrição da demanda"</Label>
                      <Input value={profile.fieldLabels.reportedProblem}
                        className="rounded-xl h-11 bg-card border-none shadow-sm"
                        onChange={e => updateProfile({ fieldLabels: { ...profile.fieldLabels, reportedProblem: e.target.value } })}
                        placeholder="Ex: Problema, Detalhes técnicos" />
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-2xl border border-border bg-muted/10">
                  <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground ml-1 mb-4">Campos extras personalizados</p>
                  <div className="flex flex-wrap gap-2 mb-4">
                    {(profile.customFieldLabels || []).map(label => (
                      <Badge key={label} variant="secondary" className="pl-3 pr-1 py-1.5 rounded-lg text-xs gap-2">
                        {label}
                        <button onClick={() => removeCustomField(label)} className="hover:text-destructive text-muted-foreground transition-colors p-0.5">
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <Input value={newCustomField} onChange={e => setNewCustomField(e.target.value)}
                      placeholder="Novo campo (ex: Cor, Placa)..." onKeyDown={e => e.key === 'Enter' && addCustomField()}
                      className="rounded-xl h-10 text-xs bg-card border-none shadow-sm" />
                    <Button size="icon" variant="outline" onClick={addCustomField} className="rounded-xl shrink-0"><Plus className="w-4 h-4" /></Button>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="categories" className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
                <div className="p-4 rounded-2xl border border-border bg-muted/10">
                  <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground ml-1 mb-4">Categorias de serviços</p>
                  <div className="flex flex-wrap gap-2 mb-4">
                    {profile.categories.map(cat => (
                      <Badge key={cat} variant="secondary" className="pl-3 pr-1 py-1.5 rounded-lg text-xs gap-2">
                        {cat}
                        <button onClick={() => removeCategory(cat)} className="hover:text-destructive text-muted-foreground transition-colors p-0.5">
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <Input value={newCategory} onChange={e => setNewCategory(e.target.value)}
                      placeholder="Ex: Preventiva, Diagnóstico..." onKeyDown={e => e.key === 'Enter' && addCategory()}
                      className="rounded-xl h-10 text-xs bg-card border-none shadow-sm" />
                    <Button size="icon" variant="outline" onClick={addCategory} className="rounded-xl shrink-0"><Plus className="w-4 h-4" /></Button>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
            <Button onClick={() => setSettingsOpen(false)} className="w-full mt-6 h-12 rounded-2xl gradient-brand text-white shadow-brand font-bold">
              Salvar Alterações
            </Button>
          </DialogContent>
        </Dialog>

        <button
          onClick={signOut}
          className="flex items-center gap-3 px-3 py-2 rounded-lg text-xs w-full text-destructive/50 hover:bg-destructive/10 hover:text-destructive transition-all"
        >
          <LogOut className="w-4 h-4" />
          Sair da conta
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <aside className="hidden md:flex w-72 flex-shrink-0 border-r border-sidebar-border shadow-xl shadow-sidebar-background/5">
        {sidebar}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-foreground/20 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <aside className="relative w-72 h-full animate-in slide-in-from-left duration-300">
            {sidebar}
          </aside>
        </div>
      )}

      <main className="flex-1 overflow-auto relative">
        <TrialBanner />
        <header className="md:hidden sticky top-0 z-40 flex items-center gap-4 px-6 py-4 glass-card border-b-none shadow-sm">
          <Button variant="ghost" size="icon" onClick={() => setMobileOpen(true)} className="rounded-xl active:scale-95 transition-transform">
            <Menu className="w-6 h-6" />
          </Button>
          <div className="flex items-center gap-2">
            <img src={logo} alt="OR Kenkya" className="w-8 h-8 rounded-lg" />
            <span className="font-bold tracking-tight text-lg">OR Kenkya</span>
          </div>
        </header>

        <div className="p-6 md:p-10 max-w-7xl mx-auto min-h-full">
          {children}
        </div>

        <SupportButton />
      </main>
    </div>
  );
}
