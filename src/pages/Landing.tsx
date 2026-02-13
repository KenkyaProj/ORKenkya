import { useRef, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useScroll, useTransform, useSpring, AnimatePresence, useInView } from 'framer-motion';
import {
    Rocket, Sparkles, Check, Smartphone, FileText, Clock,
    ShieldCheck, ArrowRight, Star, Zap, CreditCard, ChevronDown,
    Layout, MessageSquare, BarChart3, Users, X, MousePointer2, SmartphoneIcon,
    ZapIcon, BarChartIcon, LayersIcon
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { DashboardMockup } from '@/components/DashboardMockup';
import logo from '@/assets/logo.png';

// --- Components ---

const MagneticButton = ({ children, className = "" }: { children: React.ReactNode, className?: string }) => {
    const ref = useRef<HTMLDivElement>(null);
    const [position, setPosition] = useState({ x: 0, y: 0 });

    const handleMouse = (e: React.MouseEvent) => {
        const { clientX, clientY } = e;
        const { height, width, left, top } = ref.current!.getBoundingClientRect();
        const middleX = clientX - (left + width / 2);
        const middleY = clientY - (top + height / 2);
        setPosition({ x: middleX * 0.3, y: middleY * 0.3 });
    };

    const reset = () => setPosition({ x: 0, y: 0 });

    return (
        <motion.div
            ref={ref}
            onMouseMove={handleMouse}
            onMouseLeave={reset}
            animate={{ x: position.x, y: position.y }}
            transition={{ type: "spring", stiffness: 150, damping: 15, mass: 0.1 }}
            className={className}
        >
            {children}
        </motion.div>
    );
};

const TextReveal = ({ text, className = "" }: { text: string, className?: string }) => {
    const words = text.split(" ");
    return (
        <p className={className}>
            {words.map((word, i) => (
                <motion.span
                    key={i}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: i * 0.1 }}
                    viewport={{ once: true }}
                    className="inline-block mr-[0.25em]"
                >
                    {word}
                </motion.span>
            ))}
        </p>
    );
};

const TiltCard = ({ children, className = "" }: { children: React.ReactNode, className?: string }) => {
    const ref = useRef<HTMLDivElement>(null);
    const [tilt, setTilt] = useState({ x: 0, y: 0 });

    const handleMouse = (e: React.MouseEvent) => {
        const { clientX, clientY } = e;
        const { height, width, left, top } = ref.current!.getBoundingClientRect();
        const x = (clientY - top) / height - 0.5;
        const y = (clientX - left) / width - 0.5;
        setTilt({ x: x * 20, y: y * -20 });
    };

    return (
        <motion.div
            ref={ref}
            onMouseMove={handleMouse}
            onMouseLeave={() => setTilt({ x: 0, y: 0 })}
            animate={{ rotateX: tilt.x, rotateY: tilt.y }}
            style={{ transformStyle: 'preserve-3d' }}
            className={className}
        >
            {children}
        </motion.div>
    );
};

// --- Page Sections ---

export default function Landing() {
    const navigate = useNavigate();
    const targetRef = useRef(null);
    const { scrollYProgress } = useScroll({
        target: targetRef,
        offset: ["start start", "end end"]
    });

    const scale = useTransform(scrollYProgress, [0, 0.2], [1, 0.8]);
    const opacity = useTransform(scrollYProgress, [0, 0.1], [1, 0]);
    const y = useTransform(scrollYProgress, [0, 0.2], [0, -100]);

    const springProgress = useSpring(scrollYProgress, { stiffness: 100, damping: 30, restDelta: 0.001 });

    return (
        <div className="min-h-screen bg-[#050505] text-white selection:bg-primary/30 overflow-x-hidden">
            {/* Scroll Progress Bar */}
            <motion.div
                className="fixed top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary via-purple-500 to-chart-4 z-[100] origin-left"
                style={{ scaleX: springProgress }}
            />

            {/* Navigation */}
            <nav className="fixed top-0 w-full z-50 border-b border-white/5 bg-black/50 backdrop-blur-xl">
                <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="flex items-center gap-3"
                    >
                        <div className="w-10 h-10 rounded-xl gradient-brand flex items-center justify-center p-2 shadow-lg shadow-primary/20">
                            <img src={logo} alt="Kenkya" className="w-full h-full object-contain brightness-0 invert" />
                        </div>
                        <div className="leading-none">
                            <span className="text-xl font-black tracking-tighter">KENKYA</span>
                            <span className="text-[10px] block font-bold text-primary tracking-[0.2em] mt-0.5 uppercase">Pro Quotes</span>
                        </div>
                    </motion.div>

                    <div className="hidden md:flex items-center gap-8">
                        {["Benefícios", "Demonstração", "Preço"].map((item, i) => (
                            <motion.a
                                key={item}
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.1 }}
                                href={`#${item.toLowerCase()}`}
                                className="text-sm font-bold text-white/50 hover:text-white transition-colors uppercase tracking-widest"
                            >
                                {item}
                            </motion.a>
                        ))}
                    </div>

                    <div className="flex items-center gap-4">
                        <Button variant="ghost" className="text-sm font-bold hover:bg-white/5" onClick={() => navigate('/auth')}>Entrar</Button>
                        <MagneticButton>
                            <Button className="gradient-brand text-white shadow-brand rounded-full px-8 font-black h-11" onClick={() => navigate('/auth')}>
                                Vender Agora
                            </Button>
                        </MagneticButton>
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <section ref={targetRef} className="relative h-[150vh] flex flex-col items-center">
                <motion.div
                    style={{ scale, opacity, y }}
                    className="sticky top-0 h-screen w-full flex flex-col items-center justify-center text-center px-6 pt-20"
                >
                    <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-primary/10 blur-[120px] rounded-full animate-pulse-subtle" />

                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.8 }}
                    >
                        <Badge variant="secondary" className="px-4 py-2 rounded-full bg-primary/10 text-primary border-primary/20 font-black text-[10px] uppercase tracking-[0.3em] mb-8">
                            <Sparkles className="w-3 h-3 mr-2 inline" /> O Padrão Ouro do Orçamento
                        </Badge>
                    </motion.div>

                    <h1 className="text-6xl md:text-8xl font-black tracking-tighter leading-[0.9] mb-8">
                        Chega de Ser <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 via-white/20 to-white/10 italic">Amador.</span>
                    </h1>

                    <TextReveal
                        text="Transforme conversas de WhatsApp em vendas fechadas com orçamentos que impõem respeito e autoridade."
                        className="max-w-2xl text-lg md:text-2xl text-white/60 font-medium mb-12"
                    />

                    <div className="flex flex-col sm:flex-row items-center gap-6">
                        <MagneticButton>
                            <Button size="lg" className="h-16 px-12 rounded-2xl gradient-brand text-white shadow-[0_20px_40px_-10px_rgba(147,51,234,0.5)] text-xl font-black transition-all hover:scale-110 active:scale-95" onClick={() => navigate('/auth')}>
                                Começar Grátis
                                <ArrowRight className="w-6 h-6 ml-3" />
                            </Button>
                        </MagneticButton>
                        <div className="flex items-center gap-3 text-white/40 font-bold text-xs uppercase tracking-widest">
                            <MousePointer2 className="w-4 h-4 animate-bounce" /> Role para a mágica
                        </div>
                    </div>
                </motion.div>

                {/* Visual Reveal on scroll */}
                <motion.div
                    style={{
                        scale: useTransform(scrollYProgress, [0.1, 0.4], [0.8, 1]),
                        y: useTransform(scrollYProgress, [0.1, 0.4], [200, 0]),
                        opacity: useTransform(scrollYProgress, [0.1, 0.3], [0, 1])
                    }}
                    className="sticky top-[25vh] w-full max-w-6xl px-6 pb-40 z-10"
                >
                    <DashboardMockup />
                </motion.div>
            </section>

            {/* Pain / Solution - Overlapping Sections */}
            <section id="benefícios" className="py-40 bg-white text-black relative z-20 rounded-[4rem] -mt-20">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="grid md:grid-cols-2 gap-24 items-center">
                        <div className="space-y-12">
                            <motion.h2
                                initial={{ opacity: 0, x: -50 }}
                                whileInView={{ opacity: 1, x: 0 }}
                                transition={{ duration: 0.8 }}
                                className="text-5xl md:text-7xl font-black leading-none tracking-tighter"
                            >
                                Se o seu <span className="text-red-600 italic">preço</span> é bom, por que seu <span className="text-primary italic">visual</span> é esse?
                            </motion.h2>

                            <div className="space-y-8">
                                {[
                                    { title: "Texto Puro vs PDF Premium", desc: "Pare de mandar 'R$ 200,00 + peça'. Mande um documento com sua marca e dados técnicos." },
                                    { title: "Controle de Caixa", desc: "Saiba exatamente quem deve, quem pagou e quanto você lucrou no dia." },
                                    { title: "Agilidade Ninja", desc: "Orçamentos prontos em 30 segundos. O cliente não espera, ele fecha." }
                                ].map((item, i) => (
                                    <motion.div
                                        key={i}
                                        initial={{ opacity: 0, scale: 0.9 }}
                                        whileInView={{ opacity: 1, scale: 1 }}
                                        transition={{ delay: i * 0.2 }}
                                        className="flex gap-6 items-start"
                                    >
                                        <div className="w-12 h-12 rounded-2xl bg-black text-white flex items-center justify-center shrink-0 font-black text-xl">
                                            {i + 1}
                                        </div>
                                        <div>
                                            <h3 className="text-2xl font-black mb-2">{item.title}</h3>
                                            <p className="text-black/60 font-medium leading-relaxed">{item.desc}</p>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        </div>

                        <div className="relative">
                            <motion.div
                                animate={{
                                    y: [0, -20, 0],
                                    rotate: [0, 2, 0]
                                }}
                                transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                                className="relative z-10 p-1 bg-black rounded-[3rem] shadow-2xl overflow-hidden"
                            >
                                <div className="bg-white p-4 h-[600px] flex flex-col">
                                    <div className="h-6 w-24 bg-muted rounded mb-10" />
                                    <div className="flex-1 space-y-6">
                                        <div className="h-12 w-full bg-muted rounded-xl" />
                                        <div className="h-4 w-1/2 bg-muted rounded" />
                                        <div className="h-40 w-full bg-primary/10 rounded-2xl border border-primary/20 flex flex-col items-center justify-center p-6 text-center">
                                            <SmartphoneIcon className="text-primary mb-2" />
                                            <span className="text-[10px] font-black uppercase text-primary">Preview WhatsApp</span>
                                            <span className="font-bold text-sm mt-1 leading-tight">Cliente visualizando o orçamento em tempo real</span>
                                        </div>
                                        <div className="h-10 w-full bg-black rounded-xl" />
                                    </div>
                                </div>
                            </motion.div>
                            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-primary/20 blur-[100px] -z-10 rounded-full" />
                        </div>
                    </div>
                </div>
            </section>

            {/* Feature Highlight - Horizontal Scroll feel / Cascade */}
            <section id="demonstração" className="py-40 bg-black relative overflow-hidden">
                <div className="max-w-7xl mx-auto px-6 mb-20">
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
                        <div className="max-w-2xl">
                            <Badge className="bg-white/10 text-white border-white/10 mb-6 font-bold tracking-widest uppercase text-[10px] px-4 py-2">Recursos Ninja</Badge>
                            <h2 className="text-5xl md:text-7xl font-black tracking-tighter">O canivete suíço da <span className="gradient-brand-text">sua oficina.</span></h2>
                        </div>
                        <p className="text-white/40 font-medium max-w-sm mb-4">Desenvolvido por quem entende a pressa da bancada e a exigência do cliente.</p>
                    </div>
                </div>

                <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-3 gap-8">
                    {[
                        { icon: ZapIcon, title: "Envio Instantâneo", desc: "Link direto no WhatsApp. O cliente aprova com 1 toque.", color: "from-blue-600 to-cyan-400" },
                        { icon: BarChartIcon, title: "Visão 360", desc: "Faturamento, inadimplência e serviços mais lucrativos.", color: "from-purple-600 to-pink-500" },
                        { icon: LayersIcon, title: "Presets Inteligentes", desc: "Campos automáticos para Celulares, AC ou Mecânica.", color: "from-amber-500 to-orange-600" }
                    ].map((feat, i) => (
                        <TiltCard key={i} className="group cursor-default h-full">
                            <div className="p-10 rounded-[2.5rem] bg-white/[0.03] border border-white/5 h-full relative overflow-hidden transition-all duration-500 hover:bg-white/[0.06] hover:border-white/10">
                                <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${feat.color} flex items-center justify-center text-white mb-8 shadow-lg shadow-black/50`}>
                                    <feat.icon size={32} />
                                </div>
                                <h3 className="text-3xl font-black mb-4">{feat.title}</h3>
                                <p className="text-white/40 leading-relaxed font-medium">{feat.desc}</p>

                                <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-white/5 rounded-full blur-3xl group-hover:bg-primary/20 transition-all duration-700" />
                            </div>
                        </TiltCard>
                    ))}
                </div>
            </section>

            {/* Pricing Card Flip 3D (Simulated) / Focus Premium */}
            <section id="preço" className="py-40 relative px-6">
                <div className="max-w-4xl mx-auto">
                    <div className="text-center mb-20 space-y-6">
                        <h2 className="text-5xl md:text-8xl font-black leading-none tracking-tighter">Investimento <span className="text-primary italic">Ridículo.</span></h2>
                        <p className="text-white/40 font-bold uppercase tracking-[0.3em] text-sm">Menos que um cafezinho por dia</p>
                    </div>

                    <TiltCard className="max-w-xl mx-auto">
                        <motion.div
                            whileHover={{ scale: 1.02 }}
                            className="relative p-1 rounded-[3rem] bg-gradient-to-br from-primary via-purple-500 to-chart-4 shadow-[0_40px_100px_-20px_rgba(147,51,234,0.3)]"
                        >
                            <div className="bg-[#0a0a0b] rounded-[2.9rem] p-12 text-center space-y-10 relative overflow-hidden">
                                <div className="absolute top-0 right-0 p-8 opacity-10">
                                    <Star className="w-32 h-32 fill-white" />
                                </div>

                                <div className="space-y-4 relative z-10">
                                    <Badge className="bg-primary/20 text-primary border-primary/20 font-black">ACESSO TOTAL</Badge>
                                    <div className="flex items-baseline justify-center gap-2">
                                        <span className="text-2xl font-bold text-white/30">R$</span>
                                        <span className="text-9xl font-black tracking-tighter italic">29,90</span>
                                        <span className="text-xl font-bold text-white/30">/mês</span>
                                    </div>
                                    <p className="text-white/40 font-medium">Sem letras miúdas. Cancele quando quiser.</p>
                                </div>

                                <div className="h-px bg-white/5 mx-10" />

                                <div className="grid grid-cols-2 gap-y-4 gap-x-8 text-left max-w-sm mx-auto">
                                    {["Orçamentos Ilimitados", "PDFs Premium", "Controle de Caixa", "Suporte VIP", "WhatsApp 1-Click", "Presets Ilimitados"].map(i => (
                                        <div key={i} className="flex gap-2 items-center text-xs font-bold text-white/60 uppercase tracking-widest">
                                            <Check className="w-4 h-4 text-primary shrink-0" /> {i}
                                        </div>
                                    ))}
                                </div>

                                <div className="space-y-6">
                                    <MagneticButton>
                                        <Button size="lg" className="h-20 w-full rounded-2xl gradient-brand text-white text-2xl font-black shadow-brand animate-pulse-magnetic" onClick={() => navigate('/auth')}>
                                            QUERO O KENKYA PRO
                                        </Button>
                                    </MagneticButton>
                                    <div className="flex items-center justify-center gap-6 opacity-40 grayscale">
                                        <CreditCard className="w-5 h-5" />
                                        <ShieldCheck className="w-5 h-5" />
                                        <Zap className="w-5 h-5" />
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </TiltCard>
                </div>
            </section>

            {/* Footer / Final CTA */}
            <footer className="py-20 border-t border-white/5 mt-40">
                <div className="max-w-7xl mx-auto px-6 text-center space-y-20">
                    <div className="space-y-8">
                        <div className="w-20 h-20 rounded-2xl mx-auto gradient-brand p-4 shadow-2xl">
                            <img src={logo} alt="Kenkya" className="w-full h-full object-contain brightness-0 invert" />
                        </div>
                        <h2 className="text-4xl font-black tracking-tighter">Pronto para o próximo nível?</h2>
                        <div className="flex gap-4 justify-center">
                            <Button variant="outline" className="h-14 px-8 rounded-xl font-bold border-white/10 hover:bg-white/5" onClick={() => navigate('/auth')}>Falar com Especialista</Button>
                            <Button className="h-14 px-8 rounded-xl gradient-brand font-black" onClick={() => navigate('/auth')}>Criar Conta Grátis</Button>
                        </div>
                    </div>

                    <div className="flex flex-col md:flex-row items-center justify-between gap-8 pt-20 border-t border-white/5 text-[10px] uppercase font-bold tracking-[0.3em] text-white/30">
                        <span>© 2026 Kenkya Pro • Todos os direitos reservados</span>
                        <div className="flex gap-8">
                            <a href="#" className="hover:text-white transition-colors">Termos</a>
                            <a href="#" className="hover:text-white transition-colors">Privacidade</a>
                            <a href="#" className="hover:text-white transition-colors">Afiliados</a>
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
}
   
 