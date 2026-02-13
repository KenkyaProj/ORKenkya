import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Search, HelpCircle } from 'lucide-react';

interface FaqItem {
  question: string;
  answer: string;
  category: string;
}

const FAQ_ITEMS: FaqItem[] = [
  // Orçamentos
  { category: 'Orçamentos', question: 'Como criar um orçamento?', answer: 'Vá em "Novo Orçamento" no menu lateral. Preencha os dados do cliente, selecione os serviços desejados, ajuste preços e descontos se necessário, e clique em "Gerar Orçamento". O processo é feito em 3 passos simples.' },
  { category: 'Orçamentos', question: 'Posso editar um orçamento depois de criado?', answer: 'Você pode alterar o status do orçamento (Enviado, Aprovado, Pago, Recusado), mas os dados do orçamento são fixos após a geração para manter a integridade do documento. Se precisar de alterações, você pode duplicar o orçamento e criar uma nova versão.' },
  { category: 'Orçamentos', question: 'Como enviar um orçamento pelo WhatsApp?', answer: 'Ao visualizar um orçamento, clique no botão "Enviar WhatsApp". O sistema gera automaticamente uma mensagem formatada com todos os detalhes e abre o WhatsApp com o número do cliente preenchido.' },
  { category: 'Orçamentos', question: 'O que é o código do orçamento?', answer: 'É um identificador único no formato OR + ano/mês + código aleatório (ex: OR202602-ABCD). Ele permite que você e seu cliente referenciem o orçamento facilmente.' },
  { category: 'Orçamentos', question: 'Posso gerar PDF do orçamento?', answer: 'Sim! Na visualização do orçamento, clique em "Baixar PDF". O documento inclui todos os detalhes, dados da sua empresa, condições e é formatado profissionalmente.' },
  { category: 'Orçamentos', question: 'O que são os follow-ups automáticos?', answer: 'São mensagens pré-prontas para enviar ao cliente após o orçamento: lembrete de aprovação, agradecimento e pesquisa de satisfação. Basta clicar em "Copiar" ou "Enviar" na seção de Follow-up do orçamento.' },
  { category: 'Orçamentos', question: 'Posso adicionar desconto no orçamento?', answer: 'Sim, de duas formas: desconto individual por serviço (na seleção de serviços) e desconto geral no valor total. Ambos são exibidos detalhadamente no orçamento final.' },

  // Serviços
  { category: 'Serviços', question: 'Como cadastrar um serviço?', answer: 'Acesse "Serviços" no menu e clique em "Novo Serviço". Preencha nome, categoria, preço base, prazo e garantia padrão. Esses dados são usados automaticamente ao criar orçamentos.' },
  { category: 'Serviços', question: 'Posso desativar um serviço sem excluí-lo?', answer: 'Sim! Cada serviço tem um botão liga/desliga. Serviços desativados não aparecem na seleção ao criar orçamentos, mas continuam no seu catálogo para reativação futura.' },
  { category: 'Serviços', question: 'O que é o custo interno?', answer: 'É um campo opcional para registrar quanto o serviço custa para você (peças, materiais). Essa informação é apenas interna e nunca aparece nos orçamentos do cliente.' },
  { category: 'Serviços', question: 'As categorias são personalizáveis?', answer: 'Sim! Vá em Configurações → Categorias para adicionar, renomear ou remover categorias. Elas ajudam a organizar seu catálogo de serviços.' },

  // Personalização
  { category: 'Personalização', question: 'Como personalizar os campos para meu nicho?', answer: 'Em Configurações → Campos, você pode renomear "Modelo / Referência" e "Descrição da demanda" para termos do seu setor. Ex: "Veículo" e "Tipo de serviço" para oficinas mecânicas.' },
  { category: 'Personalização', question: 'Posso adicionar campos extras nos orçamentos?', answer: 'Sim! Em Configurações → Campos, adicione campos extras personalizados como "Material", "Medidas", "Local". Eles aparecerão em todos os novos orçamentos.' },
  { category: 'Personalização', question: 'Como alterar os dados da minha empresa?', answer: 'Vá em Configurações → Dados da Loja. Lá você define o nome da empresa, cidade e WhatsApp que aparecem nos orçamentos e PDFs.' },

  // Conta e Assinatura
  { category: 'Conta', question: 'Quanto tempo dura o período de teste?', answer: 'O período de teste gratuito é de 7 dias. Durante esse tempo, você tem acesso a todos os recursos do plano Pro. Após o término, é necessário assinar para continuar usando.' },
  { category: 'Conta', question: 'Quanto custa o plano Pro?', answer: 'O plano OR Kenkya Pro custa R$ 29,90 por mês. Inclui orçamentos ilimitados, PDF, WhatsApp, catálogo de serviços e suporte prioritário.' },
  { category: 'Conta', question: 'Como assinar o plano Pro?', answer: 'Acesse "Planos" no menu lateral e clique em "Assinar agora". Você será redirecionado para o checkout seguro do Stripe para finalizar o pagamento.' },
  { category: 'Conta', question: 'Posso cancelar a assinatura?', answer: 'Sim, a qualquer momento. Vá em Planos → "Gerenciar assinatura" para acessar o portal de cobrança. Lá você pode cancelar, atualizar o cartão ou ver o histórico.' },
  { category: 'Conta', question: 'Meus dados estão seguros?', answer: 'Sim. Seus dados são armazenados com criptografia e controle de acesso. Não compartilhamos informações com terceiros. Pagamentos são processados pelo Stripe, líder mundial em segurança de pagamentos.' },

  // Suporte
  { category: 'Suporte', question: 'Como entrar em contato com o suporte?', answer: 'Clique no botão flutuante de WhatsApp no canto inferior direito do app. Assinantes Pro têm atendimento prioritário em poucos minutos. Usuários trial recebem suporte em até 24h.' },
  { category: 'Suporte', question: 'Posso refazer a configuração inicial?', answer: 'Sim! Vá em Configurações e ajuste todos os dados a qualquer momento. Você também pode refazer o onboarding inicial acessando a opção no menu.' },
];

const categories = [...new Set(FAQ_ITEMS.map(f => f.category))];

export default function Faq() {
  const [search, setSearch] = useState('');

  const filtered = search.trim()
    ? FAQ_ITEMS.filter(f =>
        f.question.toLowerCase().includes(search.toLowerCase()) ||
        f.answer.toLowerCase().includes(search.toLowerCase())
      )
    : FAQ_ITEMS;

  const groupedByCategory = categories
    .map(cat => ({
      category: cat,
      items: filtered.filter(f => f.category === cat),
    }))
    .filter(g => g.items.length > 0);

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="animate-fade-up">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl gradient-brand-subtle">
            <HelpCircle className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Perguntas Frequentes</h1>
            <p className="text-sm text-muted-foreground">Encontre respostas sobre o OR Kenkya</p>
          </div>
        </div>
      </div>

      <div className="relative animate-fade-up" style={{ animationDelay: '50ms' }}>
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Buscar pergunta..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="pl-10"
        />
      </div>

      {groupedByCategory.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            Nenhuma pergunta encontrada para "{search}"
          </CardContent>
        </Card>
      ) : (
        groupedByCategory.map((group, gi) => (
          <div key={group.category} className="animate-fade-up" style={{ animationDelay: `${100 + gi * 50}ms` }}>
            <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-2">
              {group.category}
            </h2>
            <Card>
              <CardContent className="p-0">
                <Accordion type="multiple">
                  {group.items.map((item, i) => (
                    <AccordionItem key={i} value={`${group.category}-${i}`} className="border-b last:border-0">
                      <AccordionTrigger className="px-4 py-3 text-sm font-medium text-left hover:no-underline">
                        {item.question}
                      </AccordionTrigger>
                      <AccordionContent className="px-4 pb-4 text-sm text-muted-foreground leading-relaxed">
                        {item.answer}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </CardContent>
            </Card>
          </div>
        ))
      )}
    </div>
  );
}
