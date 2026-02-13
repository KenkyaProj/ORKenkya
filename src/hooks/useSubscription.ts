import { useState, useCallback, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useRoles } from '@/hooks/useRoles';

export interface SubscriptionInfo {
  subscribed: boolean;
  product_id: string | null;
  subscription_end: string | null;
  stripe_status: string | null;
  trial_active: boolean;
  trial_days_left: number;
  trial_ends_at: string | null;
}

const defaultInfo: SubscriptionInfo = {
  subscribed: false,
  product_id: null,
  subscription_end: null,
  stripe_status: null,
  trial_active: true,
  trial_days_left: 7,
  trial_ends_at: null,
};

export function useSubscription() {
  const { user, session } = useAuth();
  const { isAdmin, loading: rolesLoading } = useRoles();
  const [info, setInfo] = useState<SubscriptionInfo>(defaultInfo);
  const [loading, setLoading] = useState(true);

  const checkSubscription = useCallback(async () => {
    if (!session) { setLoading(false); return; }
    try {
      const { data, error } = await supabase.functions.invoke('check-subscription');
      if (error) throw error;
      if (data) setInfo(data as SubscriptionInfo);
    } catch (e) {
      console.error('Error checking subscription:', e);
    }
    setLoading(false);
  }, [session]);

  useEffect(() => {
    checkSubscription();
    const interval = setInterval(checkSubscription, 60000);
    return () => clearInterval(interval);
  }, [checkSubscription]);

  // Admins always have access
  const hasAccess = isAdmin || info.subscribed || info.trial_active;

  const startCheckout = async () => {
    const { data, error } = await supabase.functions.invoke('create-checkout');
    if (error) throw error;
    if (data?.url) window.open(data.url, '_blank');
  };

  const openPortal = async () => {
    const { data, error } = await supabase.functions.invoke('customer-portal');
    if (error) throw error;
    if (data?.url) window.open(data.url, '_blank');
  };

  return { ...info, loading: loading || rolesLoading, hasAccess, checkSubscription, startCheckout, openPortal };
}
