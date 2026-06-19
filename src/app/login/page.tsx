"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { Logo } from "@/components/site/Logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Mail, Loader2 } from "lucide-react";

function LoginInner() {
  const params = useSearchParams();
  const redirect = params.get("redirect") ?? "/dashboard";
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const callbackUrl = () =>
    `${window.location.origin}/auth/callback?redirect=${encodeURIComponent(redirect)}`;

  async function sendMagicLink() {
    if (!email) return toast.error("Entre ton email.");
    setLoading(true);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: callbackUrl() },
    });
    setLoading(false);
    if (error) return toast.error(error.message);
    setSent(true);
  }

  async function googleLogin() {
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: callbackUrl() },
    });
    if (error) toast.error(error.message);
  }

  return (
    <main className="container grid min-h-screen place-items-center py-12">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex justify-center"><Logo /></div>
        <Card>
          <CardHeader className="text-center">
            <CardTitle className="text-xl">Connexion</CardTitle>
            <CardDescription>
              {sent ? "Vérifie ta boîte mail" : "Reçois un lien magique ou connecte-toi avec Google."}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {sent ? (
              <p className="rounded-xl bg-plum-50 p-4 text-center text-sm text-plum-800">
                Un lien de connexion a été envoyé à <strong>{email}</strong>. Clique dessus pour accéder à ton espace.
              </p>
            ) : (
              <>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email" type="email" placeholder="toi@exemple.com"
                    value={email} onChange={(e) => setEmail(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && sendMagicLink()}
                  />
                </div>
                <Button className="w-full" onClick={sendMagicLink} disabled={loading}>
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}
                  Recevoir le lien
                </Button>
                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                  <span className="h-px flex-1 bg-border" /> ou <span className="h-px flex-1 bg-border" />
                </div>
                <Button variant="outline" className="w-full" onClick={googleLogin}>
                  Continuer avec Google
                </Button>
              </>
            )}
          </CardContent>
        </Card>
        <p className="mt-6 text-center text-xs text-muted-foreground">
          En continuant, tu acceptes nos{" "}
          <Link href="/terms" className="underline">CGU</Link> et notre{" "}
          <Link href="/privacy" className="underline">politique de confidentialité</Link>.
        </p>
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<main className="container grid min-h-screen place-items-center py-12" />}>
      <LoginInner />
    </Suspense>
  );
}
