import { motion } from 'framer-motion';
import { FileText, DollarSign, TrendingUp, Zap, Calendar, TrendingUp as ChartIcon } from 'lucide-react';

export const DashboardMockup = () => {
    return (
        <div className="w-full bg-[#0a0a0b] rounded-[2rem] border border-white/5 shadow-2xl overflow-hidden relative group">
            <div className="h-10 bg-[#161617] border-b border-white/5 flex items-center gap-1.5 px-4">
                <div className="flex gap-1.5">
                    <div className="w-3 h-3 rounded-full bg-red-500/20 border border-red-500/30" />
                    <div className="w-3 h-3 rounded-full bg-amber-500/20 border border-amber-500/30" />
                    <div className="w-3 h-3 rounded-full bg-green-500/20 border border-green-500/30" />
                </div>
                <div className="flex-1 text-center">
                    <div className="inline-block px-3 py-1 rounded-full bg-white/5 border border-white/5 text-[10px] text-muted-foreground font-mono">
                        app.orkenkya.vercel.app/dashboard
                    </div>
                </div>
            </div>

            <div className="p-6 md:p-8 space-y-8 pointer-events-none select-none">
                <div className="flex items-center justify-between">
                    <div className="space-y-1">
                        <div className="h-6 w-32 bg-white/10 rounded-lg animate-pulse" />
                        <div className="h-3 w-48 bg-white/5 rounded-lg" />
                    </div>
                    <div className="h-10 w-36 gradient-brand rounded-xl opacity-80" />
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                        { icon: FileText, color: 'text-blue-500', bg: 'bg-blue-500/10' },
                        { icon: DollarSign, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
                        { icon: TrendingUp, color: 'text-amber-500', bg: 'bg-amber-500/10' },
                        { icon: Zap, color: 'text-purple-500', bg: 'bg-purple-500/10' },
                    ].map((stat, i) => (
                        <div key={i} className="p-4 rounded-2xl bg-white/[0.03] border border-white/5 space-y-3">
                            <div className={`w-8 h-8 rounded-xl ${stat.bg} ${stat.color} flex items-center justify-center`}>
                                <stat.icon size={16} />
                            </div>
                            <div className="space-y-1">
                                <div className="h-2 w-12 bg-white/5 rounded" />
                                <div className="h-4 w-16 bg-white/10 rounded" />
                            </div>
                        </div>
                    ))}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="md:col-span-2 p-6 rounded-2xl bg-white/[0.03] border border-white/5 h-[240px] relative overflow-hidden">
                        <div className="flex items-center gap-2 mb-6">
                            <ChartIcon className="w-4 h-4 text-primary" />
                            <div className="h-3 w-32 bg-white/10 rounded" />
                        </div>
                        <div className="absolute inset-x-0 bottom-0 h-32 flex items-end px-6 gap-2">
                            {[40, 70, 45, 90, 65, 85, 100].map((h, i) => (
                                <motion.div
                                    key={i}
                                    initial={{ height: 0 }}
                                    animate={{ height: `${h}%` }}
                                    transition={{ duration: 1, delay: i * 0.1, repeat: Infinity, repeatType: 'reverse' }}
                                    className="flex-1 bg-gradient-to-t from-primary/20 to-primary/40 rounded-t-lg"
                                />
                            ))}
                        </div>
                    </div>
                    <div className="p-6 rounded-2xl bg-white/[0.03] border border-white/5 space-y-4">
                        <div className="h-3 w-24 bg-white/10 rounded mb-2" />
                        {[1, 2, 3].map(i => (
                            <div key={i} className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-white/5" />
                                <div className="flex-1 space-y-1.5">
                                    <div className="h-2 w-full bg-white/10 rounded" />
                                    <div className="h-1.5 w-1/2 bg-white/5 rounded" />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-primary/5 blur-[120px] pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />
        </div>
    );
};
