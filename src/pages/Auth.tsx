import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import logo from '@/assets/logo.png';
import { Sparkles, FileText, Zap } from 'lucide-react';

function PrivacyPolicyDialog() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button type="button" className="underline text-primary hover:text-primary/80 transition-colors">
          Política de Privacidade
        </button>
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Política de Privacidade</DialogTitle>
        </DialogHeader>
        <ScrollArea className="max-h-[60vh]">
          <div className="space-y-4 text-sm text-muted-foreground pr-4">
            <p><strong>1. Coleta de Dados</strong><br />Coletamos nome, e-mail e telefone para identificação e comunicação relacionada aos serviços prestados.</p>
            <p><strong>2. Uso dos Dados</strong><br />Seus dados são utilizados exclusivamente para: gerenciamento de orçamentos, comunicação sobre serviços e suporte ao cliente.</p>
            <p><strong>3. Armazenamento</strong><br />Os dados são armazenados de forma segura em servidores protegidos com criptografia e controle de acesso.</p>
            <p><strong>4. Compartilhamento</strong><br />Não compartilhamos seus dados pessoais com terceiros, exceto quando exigido por lei.</p>
            <p><strong>5. Seus Direitos</strong><br />Você pode solicitar acesso, correção ou exclusão dos seus dados a qualquer momento entrando em contato conosco.</p>
            <p><strong>6. Contato</strong><br />Para dúvidas sobre esta política, entre em contato pelo WhatsApp ou e-mail disponibilizados no sistema.</p>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}

export default function Auth() {
  const { signIn, signUp } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [acceptedPolicy, setAcceptedPolicy] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!email || !password) {
      toast.error('Preencha e-mail e senha');
      return;
    }
    if (password.length < 6) {
      toast.error('Senha deve ter pelo menos 6 caracteres');
      return;
    }

    if (!isLogin) {
      if (!fullName.trim()) {
        toast.error('Preencha seu nome completo');
        return;
      }
      if (!phone.trim()) {
        toast.error('Preencha seu telefone');
        return;
      }
      if (!acceptedPolicy) {
        toast.error('Aceite a Política de Privacidade para continuar');
        return;
      }
    }

    setLoading(true);

    if (isLogin) {
      const { error } = await signIn(email, password);
      setLoading(false);
      if (error) toast.error(error.message);
    } else {
      const { error } = await signUp(email, password, {
        data: { full_name: fullName.trim(), phone: phone.trim() },
      });
      if (error) {
        setLoading(false);
        toast.error(error.message);
        return;
      }
      setLoading(false);
      toast.success('Conta criada! Verifique seu email para confirmar.');
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-sm space-y-6 animate-fade-up">
        <Card className="overflow-hidden">
          <div className="h-1 gradient-brand" />
          <CardHeader className="text-center pt-8">
            <img src={logo} alt="OR Kenkya" className="w-16 h-16 mx-auto mb-3 object-contain" />
            <CardTitle className="text-xl">OR Kenkya</CardTitle>
            <CardDescription>
              {isLogin ? 'Entre na sua conta' : 'Crie sua conta gratuita'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {!isLogin && (
                <>
                  <div>
                    <Label className="text-xs font-medium">Nome completo</Label>
                    <Input
                      value={fullName}
                      onChange={e => setFullName(e.target.value)}
                      placeholder="Seu nome completo"
                      maxLength={100}
                    />
                  </div>
                  <div>
                    <Label className="text-xs font-medium">Telefone</Label>
                    <Input
                      type="tel"
                      value={phone}
                      onChange={e => setPhone(e.target.value)}
                      placeholder="(00) 00000-0000"
                      maxLength={20}
                    />
                  </div>
                </>
              )}
              <div>
                <Label className="text-xs font-medium">Email</Label>
                <Input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="seu@email.com" />
              </div>
              <div>
                <Label className="text-xs font-medium">Senha</Label>
                <Input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Mínimo 6 caracteres" />
              </div>

              {isLogin ? (
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="remember"
                    checked={rememberMe}
                    onCheckedChange={(v) => setRememberMe(v === true)}
                  />
                  <Label htmlFor="remember" className="text-sm font-normal cursor-pointer">
                    Lembrar senha
                  </Label>
                </div>
              ) : (
                <div className="flex items-start gap-2">
                  <Checkbox
                    id="policy"
                    checked={acceptedPolicy}
                    onCheckedChange={(v) => setAcceptedPolicy(v === true)}
                  />
                  <Label htmlFor="policy" className="text-sm font-normal cursor-pointer leading-tight">
                    Li e aceito a <PrivacyPolicyDialog />
                  </Label>
                </div>
              )}

              <Button type="submit" className="w-full gradient-brand text-white shadow-brand" disabled={loading}>
                {loading ? 'Aguarde...' : isLogin ? 'Entrar' : 'Criar Conta'}
              </Button>
            </form>
            <button
              onClick={() => setIsLogin(!isLogin)}
              className="w-full text-center text-sm text-muted-foreground mt-4 hover:text-foreground transition-colors"
            >
              {isLogin ? 'Não tem conta? Cadastre-se' : 'Já tem conta? Faça login'}
            </button>
          </CardContent>
        </Card>

        {/* Value props for signup */}
        {!isLogin && (
          <div className="space-y-2 animate-fade-up" style={{ animationDelay: '100ms' }}>
            {[
              { icon: FileText, text: '7 dias grátis — sem cartão' },
              { icon: Zap, text: 'Orçamentos profissionais em PDF' },
              { icon: Sparkles, text: 'Envio por WhatsApp com 1 clique' },
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-2 text-xs text-muted-foreground">
                <item.icon className="w-3.5 h-3.5 text-primary flex-shrink-0" />
                {item.text}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
