import { useState, useCallback, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

export type AppRole = 'admin_master' | 'admin' | 'suporte' | 'cliente';

export function useRoles() {
  const { user } = useAuth();
  const [roles, setRoles] = useState<AppRole[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchRoles = useCallback(async () => {
    if (!user) { setRoles([]); setLoading(false); return; }
    const { data } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', user.id);
    if (data) {
      setRoles(data.map((r: any) => r.role as AppRole));
    }
    setLoading(false);
  }, [user]);

  useEffect(() => { fetchRoles(); }, [fetchRoles]);

  const isAdminMaster = roles.includes('admin_master');
  const isAdmin = roles.includes('admin_master') || roles.includes('admin');
  const isSuporte = isAdmin || roles.includes('suporte');

  return { roles, loading, isAdminMaster, isAdmin, isSuporte, refetch: fetchRoles };
}
