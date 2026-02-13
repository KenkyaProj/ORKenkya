
# Plano de Implementacao

## 1. Pagina de Planos / Pre-Checkout

Criar uma nova pagina `/plans` com visual limpo e funcional (sem estilo landing page), mostrando:

- Nome do plano: **OR Kenkya Pro**
- Preco: **R$ 29,90/mês**
- Lista de beneficios inclusos (orçamentos ilimitados, PDF, WhatsApp, servicos, etc.)
- Status atual do usuario (trial com X dias restantes, assinatura ativa, ou expirado)
- Botao "Assinar agora" que chama o `startCheckout` do hook `useSubscription`
- Se ja for assinante, mostrar badge "Seu plano" e botao "Gerenciar assinatura" (portal Stripe)

Adicionar link "Planos" no sidebar do `AppLayout` para todos os usuarios.

---

## 2. Paywall / Banner de Bloqueio

Quando `hasAccess === false` (trial expirado E sem assinatura ativa):

- Envolver as rotas protegidas com uma verificacao usando `useSubscription`
- Exibir uma tela de bloqueio sobre o conteudo com:
  - Mensagem "Seu periodo de teste expirou"
  - Botao direto para assinar (checkout Stripe)
  - Permitir apenas acesso a pagina `/plans` e ao logout

Quando o trial ainda esta ativo mas faltam poucos dias (3 ou menos):

- Exibir um banner amarelo discreto no topo com "Seu trial expira em X dias" + link para planos

---

## 3. Admin Panel - Funcionalidades Avancadas

### 3.1 Impersonar / "Entrar na conta do cliente"

- Criar uma edge function `impersonate-user` que:
  - Verifica se o chamador e `admin_master`
  - Gera um magic link (via `supabase.auth.admin.generateLink`) para o usuario alvo
  - Retorna a URL de login
- No painel admin, adicionar botao "Entrar como" em cada usuario
- Abrir o magic link em uma nova aba para que o admin entre na conta do cliente

### 3.2 Colunas de Assinatura no Admin

- Atualizar a edge function `list-users` para consultar o Stripe e retornar o status de assinatura de cada usuario (ativo, trial, expirado, sem assinatura)
- Adicionar colunas na tabela: **Status da Assinatura**, **Fim da assinatura**
- Adicionar filtro por status de assinatura (Assinante, Trial, Expirado)

### 3.3 Follow-up via WhatsApp

- Botao de acao em cada usuario para enviar WhatsApp de follow-up
- Mensagens pre-prontas para: trial expirando, trial expirado, boas-vindas
- Abre o WhatsApp Web com a mensagem montada usando o telefone do usuario

### 3.4 Estatisticas Aprimoradas

- Adicionar card "Assinantes ativos" nas stats
- Melhorar os filtros com abas: Todos / Em trial / Assinantes / Expirados

---

## Detalhes Tecnicos

### Novos arquivos:
- `src/pages/Plans.tsx` - pagina de planos
- `src/components/SubscriptionGuard.tsx` - componente de paywall/banner
- `supabase/functions/impersonate-user/index.ts` - edge function para impersonacao

### Arquivos editados:
- `src/App.tsx` - adicionar rota `/plans`, integrar `SubscriptionGuard`
- `src/components/AppLayout.tsx` - adicionar link "Planos" no sidebar, banner de trial
- `supabase/functions/list-users/index.ts` - adicionar consulta ao Stripe para status de assinatura
- `supabase/config.toml` - registrar nova edge function `impersonate-user`
- `src/pages/Admin.tsx` - colunas de assinatura, botao impersonar, botao WhatsApp follow-up, novos filtros

### Fluxo do Paywall:
```text
Usuario logado
    |
    v
useSubscription.hasAccess?
    |
    +--> SIM --> App normal (+ banner se trial < 3 dias)
    |
    +--> NAO --> Tela de bloqueio com botao "Assinar"
                 (permite apenas /plans e logout)
```

### Seguranca da impersonacao:
- Edge function valida `admin_master` role via service_role_key
- Gera link temporario via API admin do Supabase
- Log de auditoria no console da funcao
