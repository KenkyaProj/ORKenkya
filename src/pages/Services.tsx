import { useState } from 'react';
import { Plus, Search, Pencil, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { useServices, useProfile } from '@/hooks/useStore';
import type { Service } from '@/types';
import { toast } from 'sonner';

const emptyForm = {
  name: '', category: '', description: '', basePrice: 0, internalCost: undefined as number | undefined,
  defaultDeadline: '', defaultWarranty: '90 dias', internalNotes: '',
};

export default function Services() {
  const { services, loading, addService, updateService, deleteService } = useServices();
  const { profile } = useProfile();
  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);

  const categories = profile.categories || [];
  const filtered = services.filter(s => s.name.toLowerCase().includes(search.toLowerCase()));

  function openNew() {
    setEditingId(null);
    setForm(emptyForm);
    setDialogOpen(true);
  }

  function openEdit(s: Service) {
    setEditingId(s.id);
    setForm({
      name: s.name, category: s.category, description: s.description,
      basePrice: s.basePrice, internalCost: s.internalCost, defaultDeadline: s.defaultDeadline,
      defaultWarranty: s.defaultWarranty, internalNotes: s.internalNotes || '',
    });
    setDialogOpen(true);
  }

  async function handleSave() {
    if (!form.name.trim()) { toast.error('Nome é obrigatório'); return; }
    if (form.basePrice <= 0) { toast.error('Preço deve ser maior que zero'); return; }
    try {
      if (editingId) {
        await updateService(editingId, form);
      } else {
        await addService(form);
      }
      setDialogOpen(false);
    } catch (e) {
      // Error handled by hook toasts
    }
  }

  if (loading && services.length === 0) {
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
          <h1 className="text-3xl font-bold tracking-tight">Serviços</h1>
          <p className="text-muted-foreground">Gerencie seu catálogo de serviços profissionais</p>
        </div>
        <Button onClick={openNew} className="gradient-brand text-white gap-2 shadow-brand h-11 rounded-xl px-6">
          <Plus className="w-5 h-5" /> Novo Serviço
        </Button>
      </div>

      <div className="glass-card p-4 rounded-2xl flex items-center gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Buscar serviço pelo nome..." value={search} onChange={e => setSearch(e.target.value)}
            className="pl-10 h-11 bg-background/50 border-none rounded-xl" />
        </div>
      </div>

      {filtered.length === 0 ? (
        <Card className="border-dashed border-2 bg-muted/20">
          <CardContent className="py-16 text-center">
            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
              <Wrench className="w-8 h-8 text-muted-foreground" />
            </div>
            <p className="text-muted-foreground font-medium">
              {services.length === 0 ? 'Nenhum serviço cadastrado ainda.' : 'Nenhum serviço encontrado na busca.'}
            </p>
            {services.length === 0 && (
              <Button onClick={openNew} variant="link" className="text-primary mt-2">Comece por aqui</Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {filtered.map(s => (
            <Card key={s.id} className={`premium-card group ${!s.active ? 'opacity-60 bg-muted/10' : ''} border-none`}>
              <CardContent className="p-5 flex items-center gap-5">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 transition-colors ${!s.active ? 'bg-muted' : 'bg-primary/5 text-primary group-hover:bg-primary group-hover:text-white'}`}>
                  <Wrench className="w-6 h-6" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-base tracking-tight">{s.name}</span>
                    {s.category && <Badge variant="secondary" className="text-[10px] uppercase tracking-wider font-bold py-0.5">{s.category}</Badge>}
                    {!s.active && <Badge variant="outline" className="text-[10px] uppercase font-bold text-muted-foreground">Inativo</Badge>}
                  </div>
                  <p className="text-sm text-muted-foreground truncate mt-1">{s.description || 'Sem descrição detalhada'}</p>
                  <div className="flex gap-4 mt-2 text-[11px] font-medium text-muted-foreground">
                    <span className="flex items-center gap-1.5"><span className="text-primary">R$</span> {s.basePrice.toFixed(2).replace('.', ',')}</span>
                    {s.defaultDeadline && <span className="flex items-center gap-1.5 opacity-70">⏱ {s.defaultDeadline}</span>}
                    {s.defaultWarranty && <span className="flex items-center gap-1.5 opacity-70">🛡 {s.defaultWarranty}</span>}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex flex-col items-end mr-2">
                    <span className="text-[10px] uppercase font-bold text-muted-foreground mb-1">{s.active ? 'Ativo' : 'Pausado'}</span>
                    <Switch checked={s.active} onCheckedChange={v => updateService(s.id, { active: v })} className="scale-75" />
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => openEdit(s)} className="rounded-xl hover:bg-muted/80">
                    <Pencil className="w-4 h-4" />
                  </Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="ghost" size="icon" className="rounded-xl hover:bg-destructive/10 hover:text-destructive">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent className="rounded-3xl p-8">
                      <AlertDialogHeader>
                        <AlertDialogTitle className="text-xl font-bold">Excluir este serviço?</AlertDialogTitle>
                        <AlertDialogDescription>
                          O serviço <strong className="text-foreground">{s.name}</strong> será removido do seu catálogo. Orçamentos que já utilizam este serviço não serão afetados.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter className="mt-4">
                        <AlertDialogCancel className="rounded-xl border-none bg-muted hover:bg-muted/80">Cancelar</AlertDialogCancel>
                        <AlertDialogAction onClick={() => deleteService(s.id)} className="rounded-xl bg-destructive text-destructive-foreground hover:bg-destructive/90">
                          Confirmar Exclusão
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingId ? 'Editar Serviço' : 'Novo Serviço'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-2">
            <div>
              <Label>Nome do serviço *</Label>
              <Input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Ex: Troca de Tela iPhone 11" />
            </div>
            <div>
              <Label>Categoria</Label>
              <Select value={form.category} onValueChange={v => setForm({ ...form, category: v })}>
                <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                <SelectContent>
                  {categories.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Descrição</Label>
              <Textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="O que inclui no serviço" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Preço base (R$) *</Label>
                <Input type="number" min={0} step={0.01} value={form.basePrice || ''} onChange={e => setForm({ ...form, basePrice: Number(e.target.value) })} />
              </div>
              <div>
                <Label>Custo interno (R$)</Label>
                <Input type="number" min={0} step={0.01} value={form.internalCost ?? ''} onChange={e => setForm({ ...form, internalCost: e.target.value ? Number(e.target.value) : undefined })} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Prazo padrão</Label>
                <Input value={form.defaultDeadline} onChange={e => setForm({ ...form, defaultDeadline: e.target.value })} placeholder="Ex: 2 horas" />
              </div>
              <div>
                <Label>Garantia padrão</Label>
                <Input value={form.defaultWarranty} onChange={e => setForm({ ...form, defaultWarranty: e.target.value })} placeholder="Ex: 90 dias" />
              </div>
            </div>
            <div>
              <Label>Observações internas</Label>
              <Textarea value={form.internalNotes} onChange={e => setForm({ ...form, internalNotes: e.target.value })} placeholder="Notas que não aparecem para o cliente" />
            </div>
            <Button onClick={handleSave} className="w-full gradient-brand text-white">
              {editingId ? 'Salvar Alterações' : 'Cadastrar Serviço'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
