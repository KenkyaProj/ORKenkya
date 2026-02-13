import { useNavigate } from 'react-router-dom';
import {
    Rocket, Sparkles, Check, Smartphone, FileText, Clock,
    ShieldCheck, ArrowRight, Star, Zap, CreditCard, ChevronDown,
    Layout, MessageSquare, BarChart3, Users, X
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import logo from '@/assets/logo.png';

export default function Landing() {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-background selection:bg-primary/20">
            {/* Navigation */}
            <nav className="fixed top-0 w-full z-50 border-b border-white/5 bg-background/50 backdrop-blur-xl">
                <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl gradient-brand flex items-center justify-center p-2 shadow-lg shadow-primary/20">
                            <img src={logo} alt="Kenkya" className="w-full h-full object-contain brightness-0 invert" />
                        </div>
                        <div>
                            <span className="text-xl font-black tracking-tighter">KENKYA</span>
                            <span className="text-[10px] block font-bold text-primary tracking-[0.2em] -mt-1 uppercase">Pro Quotes</span>
                        </div>
                    </div>
                    <div className="hidden md:flex items-center gap-8">
                        <a href="#benefits" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Benefícios</a>
                        <a href="#how-it-works" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Como funciona</a>
                        <a href="#pricing" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Preço</a>
                    </div>
                    <div className="flex items-center gap-4">
                        <Button variant="ghost" className="text-sm font-bold" onClick={() => navigate('/auth')}>Entrar</Button>
                        <Button className="gradient-brand text-white shadow-brand rounded-full px-6 font-bold" onClick={() => navigate('/auth')}>Começar Grátis</Button>
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <section className="pt-40 pb-24 px-6 relative overflow-hidden">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full -z-10 pointer-events-none">
                    <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/20 blur-[120px] rounded-full animate-pulse-subtle" />
                    <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-chart-4/10 blur-[120px] rounded-full" />
                </div>

                <div className="max-w-5xl mx-auto text-center space-y-8">
                    <Badge variant="secondary" className="px-4 py-1.5 rounded-full bg-primary/10 text-primary border-primary/20 animate-fade-in font-black text-[10px] uppercase tracking-widest">
                        <Sparkles className="w-3 h-3 mr-2" /> A Evolução do Orçamento
                    </Badge>

                    <h1 className="text-5xl md:text-7xl font-black tracking-tight leading-[1.1] animate-fade-up">
                        Transforme Orçamentos Amadores em <br />
                        <span className="gradient-brand-text">Máquinas de Vender.</span>
                    </h1>

                    <p className="max-w-2xl mx-auto text-lg md:text-xl text-muted-foreground leading-relaxed animate-fade-up delay-100">
                        A plataforma completa para assistências e prestadores de serviços que buscam profissionalismo,
                        velocidade e fechamentos imediatos pelo WhatsApp.
                    </p>

                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4 animate-fade-up delay-150">
                        <Button size="lg" className="h-16 px-10 rounded-2xl gradient-brand text-white shadow-brand text-lg font-black hover:scale-[1.05] active:scale-95 transition-all" onClick={() => navigate('/auth')}>
                            Começar Agora Gratuitamente
                            <ArrowRight className="w-5 h-5 ml-2" />
                        </Button>
                        <div className="flex -space-x-3 items-center">
                            {[1, 2, 3, 4].map(i => (
                                <div key={i} className="w-10 h-10 rounded-full border-4 border-background bg-muted flex items-center justify-center text-[10px] font-bold overflow-hidden">
                                    <img src={`https://i.pravatar.cc/100?u=${i + 10}`} alt="User" />
                                </div>
                            ))}
                            <div className="pl-6 text-sm font-medium text-muted-foreground">
                                <span className="text-foreground font-bold font-mono">+500</span> lojas usando
                            </div>
                        </div>
                    </div>

                    <div className="pt-20 animate-fade-up delay-200">
                        <div className="relative group">
                            <div className="absolute -inset-1 bg-gradient-to-r from-primary to-chart-4 rounded-[2.5rem] blur opacity-25 group-hover:opacity-40 transition duration-1000"></div>
                            <div className="relative bg-card rounded-[2rem] border border-white/10 shadow-2xl overflow-hidden glass-card">
                                <div className="h-8 bg-muted/30 border-b border-white/5 flex items-center gap-1.5 px-4">
                                    <div className="w-3 h-3 rounded-full bg-red-500/30" />
                                    <div className="w-3 h-3 rounded-full bg-amber-500/30" />
                                    <div className="w-3 h-3 rounded-full bg-green-500/30" />
                                    <div className="flex-1" />
                                    <div className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest">Dashboard Kenkya Pro</div>
                                </div>
                                <div className="p-4 md:p-8 bg-black/40">
                                    <div className="grid grid-cols-3 gap-4 mb-4">
                                        <div className="h-24 rounded-2xl bg-white/5 border border-white/5" />
                                        <div className="h-24 rounded-2xl bg-white/5 border border-white/5" />
                                        <div className="h-24 rounded-2xl bg-white/5 border border-white/5" />
                                    </div>
                                    <div className="h-64 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-center">
                                        <span className="text-white/20 font-black text-6xl italic tracking-tighter">DASHBOARD PREVIEW</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Pain Section */}
            <section id="benefits" className="py-24 bg-muted/30 border-y border-white/5">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="grid md:grid-cols-2 gap-16 items-center">
                        <div className="space-y-6">
                            <h2 className="text-3xl md:text-5xl font-black leading-tight">
                                Você ainda envia orçamentos como <span className="text-destructive font-mono italic underline decoration-2 underline-offset-8">texto puro</span> no WhatsApp?
                            </h2>
                            <div className="space-y-4">
                                {[
                                    "Perde o controle de quem aprovou ou já pagou?",
                                    "Gasta 20 minutos para descrever um serviço que faz todo dia?",
                                    "Sua marca não aparece e você parece um amador?",
                                    "Esquece de cobrar o cliente após 2 dias?"
                                ].map((text, i) => (
                                    <div key={i} className="flex gap-4 items-start group">
                                        <div className="w-6 h-6 rounded-full bg-destructive/10 flex items-center justify-center shrink-0 group-hover:bg-destructive/20 transition-colors">
                                            <X className="w-4 h-4 text-destructive" />
                                        </div>
                                        <p className="text-lg text-muted-foreground">{text}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="p-8 rounded-[2rem] bg-background border border-border shadow-xl space-y-4 translate-y-8">
                                <FileText className="w-10 h-10 text-primary" />
                                <h3 className="font-black">PDFs de Alto Nível</h3>
                                <p className="text-sm text-muted-foreground leading-relaxed">Sua logomarca e dados em um documento que impõe respeito e autoridade.</p>
                            </div>
                            <div className="p-8 rounded-[2rem] bg-background border border-border shadow-xl space-y-4">
                                <Zap className="w-10 h-10 text-amber-500" />
                                <h3 className="font-black">Disparo 1-Clique</h3>
                                <p className="text-sm text-muted-foreground leading-relaxed">Geramos o link e abrimos o WhatsApp com a mensagem pronta.</p>
                            </div>
                            <div className="p-8 rounded-[2rem] bg-background border border-border shadow-xl space-y-4 translate-y-8">
                                <BarChart3 className="w-10 h-10 text-chart-4" />
                                <h3 className="font-black">Gestão Real-Time</h3>
                                <p className="text-sm text-muted-foreground leading-relaxed">Saiba exatamente quanto tem para receber e o que está pendente.</p>
                            </div>
                            <div className="p-8 rounded-[2rem] bg-background border border-border shadow-xl space-y-4">
                                <Smartphone className="w-10 h-10 text-primary" />
                                <h3 className="font-black">Mobile-Ready</h3>
                                <p className="text-sm text-muted-foreground leading-relaxed">Cadastre orçamentos da bancada, do carro ou de onde estiver.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Social Proof */}
            <section className="py-24 border-b border-white/5">
                <div className="max-w-7xl mx-auto px-6 text-center">
                    <h2 className="text-4xl font-black mb-16">O que nossos <span className="text-primary">Especialistas</span> dizem</h2>
                    <div className="grid md:grid-cols-3 gap-8">
                        {[
                            { name: "Carlos Silva", role: "Dono de Assistência", text: "Minha conversão subiu 40% depois que parei de mandar texto e comecei a mandar os PDFs do Kenkya." },
                            { name: "Adriana Lima", role: "Refrigeração ABC", text: "O sistema se paga no primeiro orçamento do dia. É impressionante como o cliente valoriza a organização." },
                            { name: "Lucas Ferreira", role: "Mecânica Precision", text: "Excelente para mandar orçamentos rápidos. O preset de veículos me poupa horas de digitação por semana." }
                        ].map((t, i) => (
                            <Card key={i} className="premium-card bg-muted/20 border-none p-8 text-left space-y-6">
                                <div className="flex gap-1">
                                    {[1, 2, 3, 4, 5].map(s => <Star key={s} className="w-4 h-4 text-amber-500 fill-amber-500" />)}
                                </div>
                                <p className="text-muted-foreground italic leading-relaxed">"{t.text}"</p>
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-full bg-primary/20" />
                                    <div>
                                        <p className="font-bold text-sm tracking-tight">{t.name}</p>
                                        <p className="text-xs text-muted-foreground uppercase font-bold tracking-widest">{t.role}</p>
                                    </div>
                                </div>
                            </Card>
                        ))}
                    </div>
                </div>
            </section>

            {/* Pricing Section */}
            <section id="pricing" className="py-32 px-6">
                <div className="max-w-xl mx-auto text-center space-y-8">
                    <Badge variant="outline" className="text-[10px] font-black uppercase tracking-[0.3em] px-6 py-2 rounded-full border-primary/40 text-primary">Preço Único & Transparente</Badge>
                    <h2 className="text-4xl md:text-5xl font-black tracking-tighter">O sistema que se paga no primeiro orçamento.</h2>

                    <Card className="premium-card relative overflow-hidden border-2 border-primary/20 shadow-[0_32px_64px_-12px_rgba(var(--primary),0.1)] mt-12">
                        <div className="absolute top-0 right-0 px-6 py-2 bg-primary text-white text-[10px] font-black uppercase tracking-widest rounded-bl-2xl">Mais Popular</div>
                        <CardContent className="p-12 space-y-8">
                            <div className="space-y-4">
                                <p className="text-muted-foreground font-bold text-sm uppercase tracking-widest">Plano Profissional</p>
                                <div className="flex items-baseline justify-center gap-1">
                                    <span className="text-2xl font-bold text-muted-foreground">R$</span>
                                    <span className="text-7xl font-black tracking-tighter italic">29,90</span>
                                    <span className="text-muted-foreground font-bold">/mês</span>
                                </div>
                                <p className="text-xs text-muted-foreground">Menos de R$ 1,00 por dia para profissionalizar seu negócio.</p>
                            </div>

                            <div className="h-px bg-muted px-10" />

                            <div className="space-y-4 text-left max-w-xs mx-auto">
                                {[
                                    "Orçamentos Ilimitados",
                                    "PDFs Customizados",
                                    "Disparo WhatsApp Ilimitado",
                                    "Dashboard de Indicadores",
                                    "Backup em Nuvem (Supabase)",
                                    "Suporte Prioritário"
                                ].map(item => (
                                    <div key={item} className="flex gap-3 items-center">
                                        <div className="w-5 h-5 rounded-full bg-green-500/10 flex items-center justify-center">
                                            <Check className="w-3 h-3 text-green-500" />
                                        </div>
                                        <span className="text-sm font-medium">{item}</span>
                                    </div>
                                ))}
                            </div>

                            <Button size="lg" className="w-full h-16 rounded-2xl gradient-brand text-white shadow-brand text-lg font-black hover:scale-[1.02] active:scale-95 transition-all" onClick={() => navigate('/auth')}>
                                Assinar Agora
                            </Button>
                            <div className="flex items-center justify-center gap-6 text-[10px] text-muted-foreground uppercase font-bold tracking-widest">
                                <span className="flex items-center gap-1.5"><ShieldCheck className="w-3.5 h-3.5" /> Site Seguro</span>
                                <span className="flex items-center gap-1.5"><CreditCard className="w-3.5 h-3.5" /> Cancelamento Fácil</span>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </section>

            {/* FAQ simplified */}
            <section className="py-24 bg-muted/20">
                <div className="max-w-3xl mx-auto px-6">
                    <h2 className="text-center text-3xl font-black mb-12">Perguntas Comuns</h2>
                    <div className="space-y-4">
                        {[
                            { q: "Precisa de computador?", a: "Não! O Kenkya funciona perfeitamente no celular via navegador." },
                            { q: "Posso cancelar quando quiser?", a: "Sim, não existe contrato de fidelidade. Você paga mês a mês." },
                            { q: "Meus dados estão seguros?", a: "Sim, utilizamos o Supabase (infraestrutura Google) e criptografia de ponta." },
                            { q: "Posso colocar meu logotipo?", a: "Com certeza, o sistema permite personalizar seus dados e marca nos orçamentos." }
                        ].map((item, i) => (
                            <details key={i} className="group p-6 rounded-2xl bg-card border border-border cursor-pointer transition-all hover:bg-muted/30">
                                <summary className="flex items-center justify-between font-bold list-none">
                                    {item.q}
                                    <ChevronDown className="w-5 h-5 text-muted-foreground group-open:rotate-180 transition-transform" />
                                </summary>
                                <p className="mt-4 text-sm text-muted-foreground leading-relaxed">{item.a}</p>
                            </details>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA Final */}
            <section className="py-32 px-6">
                <div className="max-w-4xl mx-auto p-12 md:p-20 rounded-[3rem] gradient-brand text-white text-center space-y-8 relative overflow-hidden shadow-[0_48px_100px_-24px_rgba(var(--primary),0.3)]">
                    <div className="absolute inset-0 bg-white/5 backdrop-blur-[2px]" />
                    <div className="relative z-10 space-y-6">
                        <h2 className="text-4xl md:text-6xl font-black tracking-tight leading-none">
                            Pronto para parar de perder orçamentos?
                        </h2>
                        <p className="text-white/80 text-lg md:text-xl font-medium max-w-2xl mx-auto">
                            Junte-se a centenas de empresas que já profissionalizaram seu atendimento.
                        </p>
                        <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
                            <Button size="lg" className="h-16 px-12 rounded-2xl bg-white text-primary text-xl font-black hover:bg-white/90 hover:scale-105 active:scale-95 transition-all shadow-xl" onClick={() => navigate('/auth')}>
                                Criar minha conta Grátis
                            </Button>
                            <Button variant="ghost" className="h-16 px-8 rounded-2xl text-white font-bold hover:bg-white/10" onClick={() => navigate('/auth')}>
                                Falar com consultor
                            </Button>
                        </div>
                        <p className="text-[10px] uppercase font-bold tracking-[0.2em] text-white/40">Teste 7 dias sem compromisso • Sem cartão de crédito</p>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="py-12 border-t border-white/5">
                <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-8">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg gradient-brand flex items-center justify-center p-1.5 opacity-50">
                            <img src={logo} alt="Kenkya" className="w-full h-full object-contain brightness-0 invert" />
                        </div>
                        <span className="text-sm font-bold opacity-50 select-none">© 2026 Kenkya Pro Quotes</span>
                    </div>
                    <div className="flex gap-8 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                        <a href="#" className="hover:text-foreground">Termos</a>
                        <a href="#" className="hover:text-foreground">Privacidade</a>
                        <a href="#" className="hover:text-foreground">Suporte</a>
                    </div>
                </div>
            </footer>
        </div>
    );
}
