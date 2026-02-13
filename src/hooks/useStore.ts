import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import type { Service, Quote, StoreProfile } from '@/types';
import { DEFAULT_CATEGORIES, DEFAULT_FIELD_LABELS } from '@/types';
import { toast } from 'sonner';

function genCode() {
  const d = new Date();
  const prefix = `OR${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}`;
  const suffix = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `${prefix}-${suffix}`;
}

export function useServices() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: services = [], isLoading: loading } = useQuery({
    queryKey: ['services', user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase
        .from('services')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      return data.map((s: any) => ({
        id: s.id,
        name: s.name,
        category: s.category,
        description: s.description,
        basePrice: Number(s.base_price),
        internalCost: s.internal_cost ? Number(s.internal_cost) : undefined,
        defaultDeadline: s.default_deadline,
        defaultWarranty: s.default_warranty,
        internalNotes: s.internal_notes || undefined,
        active: s.active,
        createdAt: s.created_at,
      })) as Service[];
    },
    enabled: !!user,
  });

  const addService_m = useMutation({
    mutationFn: async (s: Omit<Service, 'id' | 'createdAt' | 'active'>) => {
      if (!user) throw new Error('Not authenticated');
      const { data, error } = await supabase.from('services').insert({
        user_id: user.id,
        name: s.name,
        category: s.category,
        description: s.description,
        base_price: s.basePrice,
        internal_cost: s.internalCost ?? null,
        default_deadline: s.defaultDeadline,
        default_warranty: s.defaultWarranty,
        internal_notes: s.internalNotes || null,
      }).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['services', user?.id] });
      toast.success('Serviço adicionado com sucesso!');
    },
    onError: () => {
      toast.error('Erro ao adicionar serviço.');
    },
  });

  const updateService_m = useMutation({
    mutationFn: async ({ id, d }: { id: string, d: Partial<Service> }) => {
      const update: any = {};
      if (d.name !== undefined) update.name = d.name;
      if (d.category !== undefined) update.category = d.category;
      if (d.description !== undefined) update.description = d.description;
      if (d.basePrice !== undefined) update.base_price = d.basePrice;
      if (d.internalCost !== undefined) update.internal_cost = d.internalCost;
      if (d.defaultDeadline !== undefined) update.default_deadline = d.defaultDeadline;
      if (d.defaultWarranty !== undefined) update.default_warranty = d.defaultWarranty;
      if (d.internalNotes !== undefined) update.internal_notes = d.internalNotes;
      if (d.active !== undefined) update.active = d.active;

      const { error } = await supabase.from('services').update(update).eq('id', id).eq('user_id', user?.id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['services', user?.id] });
      toast.success('Serviço atualizado!');
    },
    onError: () => {
      toast.error('Erro ao atualizar serviço.');
    },
  });

  const deleteService_m = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('services').delete().eq('id', id).eq('user_id', user?.id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['services', user?.id] });
      toast.success('Serviço removido.');
    },
    onError: () => {
      toast.error('Erro ao remover serviço.');
    },
  });

  return {
    services,
    loading,
    addService: addService_m.mutateAsync,
    updateService: (id: string, d: Partial<Service>) => updateService_m.mutateAsync({ id, d }),
    deleteService: deleteService_m.mutateAsync
  };
}

export function useQuotes() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: quotes = [], isLoading: loading } = useQuery({
    queryKey: ['quotes', user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase
        .from('quotes')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      return data.map((q: any) => ({
        id: q.id,
        code: q.code,
        clientName: q.client_name,
        clientPhone: q.client_phone,
        clientAddress: q.client_address || undefined,
        deviceModel: q.device_model,
        reportedProblem: q.reported_problem,
        customFields: q.custom_fields as any,
        items: q.items as any,
        generalDiscount: Number(q.general_discount),
        subtotal: Number(q.subtotal),
        total: Number(q.total),
        deadline: q.deadline,
        paymentMethod: q.payment_method,
        warranty: q.warranty,
        notes: q.notes,
        status: q.status as any,
        createdAt: q.created_at,
      })) as Quote[];
    },
    enabled: !!user,
  });

  const addQuote_m = useMutation({
    mutationFn: async (q: Omit<Quote, 'id' | 'code' | 'createdAt' | 'status'>) => {
      if (!user) throw new Error('Not authenticated');
      const { data, error } = await supabase.from('quotes').insert({
        user_id: user.id,
        code: genCode(),
        client_name: q.clientName,
        client_phone: q.clientPhone,
        client_address: q.clientAddress || null,
        device_model: q.deviceModel,
        reported_problem: q.reportedProblem,
        custom_fields: q.customFields || [],
        items: q.items as any,
        general_discount: q.generalDiscount,
        subtotal: q.subtotal,
        total: q.total,
        deadline: q.deadline,
        payment_method: q.paymentMethod,
        warranty: q.warranty,
        notes: q.notes,
        status: 'sent',
      }).select().single();
      if (error) throw error;
      return { id: data.id, code: data.code };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['quotes', user?.id] });
      toast.success('Orçamento gerado com sucesso!');
    },
    onError: () => {
      toast.error('Erro ao gerar orçamento.');
    },
  });

  const updateQuote_m = useMutation({
    mutationFn: async ({ id, d }: { id: string, d: Partial<Quote> }) => {
      const update: any = {};
      if (d.status !== undefined) update.status = d.status;
      if (d.clientName !== undefined) update.client_name = d.clientName;
      if (d.notes !== undefined) update.notes = d.notes;
      const { error } = await supabase.from('quotes').update(update).eq('id', id).eq('user_id', user?.id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['quotes', user?.id] });
      toast.success('Orçamento atualizado!');
    },
    onError: () => {
      toast.error('Erro ao atualizar orçamento.');
    },
  });

  const deleteQuote_m = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('quotes').delete().eq('id', id).eq('user_id', user?.id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['quotes', user?.id] });
      toast.success('Orçamento removido.');
    },
    onError: () => {
      toast.error('Erro ao remover orçamento.');
    },
  });

  const duplicateQuote_m = useMutation({
    mutationFn: async (id: string) => {
      const orig = quotes.find(q => q.id === id);
      if (!orig || !user) throw new Error('Quote not found or not authenticated');
      const { data, error } = await supabase.from('quotes').insert({
        user_id: user.id,
        code: genCode(),
        client_name: orig.clientName,
        client_phone: orig.clientPhone,
        client_address: orig.clientAddress || null,
        device_model: orig.device_model,
        reported_problem: orig.reportedProblem,
        custom_fields: orig.customFields || [],
        items: orig.items as any,
        general_discount: orig.generalDiscount,
        subtotal: orig.subtotal,
        total: orig.total,
        deadline: orig.deadline,
        payment_method: orig.paymentMethod,
        warranty: orig.warranty,
        notes: orig.notes,
        status: 'sent',
      }).select().single();
      if (error) throw error;
      return { id: data.id, code: data.code };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['quotes', user?.id] });
      toast.success('Orçamento duplicado!');
    },
    onError: () => {
      toast.error('Erro ao duplicar orçamento.');
    },
  });

  return {
    quotes,
    loading,
    addQuote: addQuote_m.mutateAsync,
    updateQuote: (id: string, d: Partial<Quote>) => updateQuote_m.mutateAsync({ id, d }),
    deleteQuote: deleteQuote_m.mutateAsync,
    duplicateQuote: duplicateQuote_m.mutateAsync
  };
}

const defaultProfile: StoreProfile = {
  storeName: 'Minha Assistência',
  city: '',
  whatsapp: '',
  fieldLabels: DEFAULT_FIELD_LABELS,
  categories: DEFAULT_CATEGORIES,
  customFieldLabels: [],
};

export function useProfile() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: profile = defaultProfile, isLoading: loading } = useQuery({
    queryKey: ['profile', user?.id],
    queryFn: async () => {
      if (!user) return defaultProfile;
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (error) throw error;

      return {
        storeName: data.store_name || defaultProfile.storeName,
        city: data.city || '',
        whatsapp: data.whatsapp || '',
        fieldLabels: (data.field_labels as any) || DEFAULT_FIELD_LABELS,
        categories: (data.categories as any) || DEFAULT_CATEGORIES,
        customFieldLabels: (data.custom_field_labels as any) || [],
      } as StoreProfile;
    },
    enabled: !!user,
  });

  const updateProfile_m = useMutation({
    mutationFn: async (d: Partial<StoreProfile>) => {
      if (!user) throw new Error('Not authenticated');
      const merged = { ...profile, ...d };
      const { error } = await supabase.from('profiles').update({
        store_name: merged.storeName,
        city: merged.city,
        whatsapp: merged.whatsapp,
        field_labels: merged.fieldLabels as any,
        categories: merged.categories as any,
        custom_field_labels: merged.customFieldLabels as any,
      }).eq('id', user.id);
      if (error) throw error;
      return merged;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile', user?.id] });
      toast.success('Configurações salvas!');
    },
    onError: () => {
      toast.error('Erro ao salvar configurações.');
    },
  });

  return { profile, loading, updateProfile: updateProfile_m.mutateAsync };
}
