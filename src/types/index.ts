export interface Service {
  id: string;
  name: string;
  category: string;
  description: string;
  basePrice: number;
  internalCost?: number;
  defaultDeadline: string;
  defaultWarranty: string;
  internalNotes?: string;
  active: boolean;
  createdAt: string;
}

export type RecurrenceType = 'once' | 'monthly' | 'weekly' | 'quarterly' | 'yearly';

export const RECURRENCE_LABELS: Record<RecurrenceType, string> = {
  once: 'Único',
  monthly: 'Mensal',
  weekly: 'Semanal',
  quarterly: 'Trimestral',
  yearly: 'Anual',
};

export interface QuoteItem {
  serviceId: string;
  serviceName: string;
  price: number;
  discount: number;
  recurrence?: RecurrenceType;
}

export interface Quote {
  id: string;
  code: string;
  clientName: string;
  clientPhone: string;
  clientAddress?: string;
  deviceModel: string;
  reportedProblem: string;
  customFields?: { label: string; value: string }[];
  items: QuoteItem[];
  generalDiscount: number;
  subtotal: number;
  total: number;
  deadline: string;
  paymentMethod: string;
  warranty: string;
  notes: string;
  status: 'sent' | 'approved' | 'rejected' | 'paid';
  createdAt: string;
}

export interface StoreProfile {
  storeName: string;
  city: string;
  whatsapp: string;
  fieldLabels: {
    deviceModel: string;
    reportedProblem: string;
  };
  categories: string[];
  customFieldLabels?: string[];
}

export const DEFAULT_CATEGORIES = ['Tela', 'Bateria', 'Conector', 'Placa', 'Software', 'Outros'];

export const DEFAULT_FIELD_LABELS = {
  deviceModel: 'Modelo / Referência',
  reportedProblem: 'Descrição da demanda',
};

export const PAYMENT_METHODS = [
  'Pix',
  'Cartão de Crédito',
  'Cartão de Débito',
  'Dinheiro',
  'Transferência',
];
