"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase/browser";
import { Loader2, Eye, EyeOff, FileText, Brain, ArrowRight, Clock, CheckCircle, Shield } from "lucide-react";
import Link from "next/link";
import Logo from "@/components/Logo";

export default function Home() {
  const [activeTab, setActiveTab] = useState<"login" | "signup">("login");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        setError(error.message);
        setLoading(false);
        return;
      }

      if (data.user) {
        setSuccess("Connexion réussie !");
        window.location.replace("/app");
      }
    } catch (err) {
      setError("Une erreur s'est produite");
      setLoading(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
      });

      if (error) {
        setError(error.message);
        setLoading(false);
        return;
      }

      if (data.user) {
        setSuccess("Compte créé ! Vérifiez votre email.");
        window.location.replace("/app");
      }
    } catch (err) {
      setError("Une erreur s'est produite");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-redakia-bg-primary">

      {/* Section principale */}
      <main className="max-w-7xl mx-auto px-8 py-16">
        <div className="grid lg:grid-cols-2 gap-20 items-center min-h-[calc(100vh-300px)]">
          {/* Colonne gauche - Présentation */}
          <div className="space-y-12 flex flex-col justify-center">
                   <div className="space-y-10">
                     <div className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-green-500/10 to-emerald-500/10 rounded-full text-green-700 font-semibold text-sm border border-green-500/20 shadow-sm">
                       <span className="w-2 h-2 bg-green-500 rounded-full mr-3 animate-pulse"></span>
                       Maintenant en ligne sur redakia.com
                     </div>
                     
                     <h1 className="text-4xl lg:text-5xl font-bold text-redakia-text-primary leading-tight tracking-tight">
                       Rédaction de bilans psychologiques
                       <span className="block text-transparent bg-clip-text bg-gradient-to-r from-redakia-primary to-blue-600">assistée</span>
                     </h1>
                     
                     <p className="text-lg text-redakia-text-secondary leading-relaxed max-w-xl">
                       <strong className="text-redakia-primary">Redakia</strong> vous accompagne dans la rédaction de bilans psychologiques. 
                       Utilisez votre temps de rédaction tout en recevant votre retraite professionnelle.
                     </p>
                   </div>

                   {/* Statistiques */}
                   <div className="grid grid-cols-3 gap-8 py-10">
                     <div className="bg-gradient-to-br from-redakia-primary/5 to-redakia-primary/10 rounded-xl p-4 text-center border border-redakia-primary/20 hover:shadow-lg transition-all duration-300 hover:scale-105">
                       <div className="w-10 h-10 bg-redakia-primary/10 rounded-lg flex items-center justify-center mx-auto mb-3">
                         <Clock className="h-5 w-5 text-redakia-primary" />
                       </div>
                       <div className="text-2xl font-bold text-redakia-primary mb-1">+80%</div>
                       <div className="text-xs font-medium text-redakia-text-secondary">Gain de temps</div>
                     </div>
                     <div className="bg-gradient-to-br from-green-500/5 to-green-500/10 rounded-xl p-4 text-center border border-green-500/20 hover:shadow-lg transition-all duration-300 hover:scale-105">
                       <div className="w-10 h-10 bg-green-500/10 rounded-lg flex items-center justify-center mx-auto mb-3">
                         <CheckCircle className="h-5 w-5 text-green-600" />
                       </div>
                       <div className="text-2xl font-bold text-green-600 mb-1">100%</div>
                       <div className="text-xs font-medium text-redakia-text-secondary">Professionnel</div>
                     </div>
                     <div className="bg-gradient-to-br from-blue-500/5 to-blue-500/10 rounded-xl p-4 text-center border border-blue-500/20 hover:shadow-lg transition-all duration-300 hover:scale-105">
                       <div className="w-10 h-10 bg-blue-500/10 rounded-lg flex items-center justify-center mx-auto mb-3">
                         <Shield className="h-5 w-5 text-blue-600" />
                       </div>
                       <div className="text-2xl font-bold text-blue-600 mb-1">24/7</div>
                       <div className="text-xs font-medium text-redakia-text-secondary">Disponibilité</div>
                     </div>
                   </div>

          </div>

          {/* Colonne droite - Formulaire d'authentification */}
          <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-12 flex flex-col justify-center shadow-2xl border border-white/20">
            <div className="text-center mb-8">
              <h3 className="text-2xl font-semibold text-redakia-text-primary mb-2">
                Accédez à votre espace
              </h3>
              <p className="text-redakia-text-secondary">
                Connectez-vous ou créez votre compte pour commencer
              </p>
            </div>

                   {/* Navigation par onglets */}
                   <div className="flex bg-gradient-to-r from-gray-100 to-gray-50 rounded-2xl p-1.5 mb-8 shadow-inner">
                     <button
                       onClick={() => setActiveTab("login")}
                       className={`flex-1 py-3 px-6 text-sm font-semibold rounded-xl transition-all duration-300 ${
                         activeTab === "login"
                           ? "bg-white text-redakia-primary shadow-lg transform scale-105"
                           : "text-gray-600 hover:text-gray-800 hover:bg-white/50"
                       }`}
                     >
                       Connexion
                     </button>
                     <button
                       onClick={() => setActiveTab("signup")}
                       className={`flex-1 py-3 px-6 text-sm font-semibold rounded-xl transition-all duration-300 ${
                         activeTab === "signup"
                           ? "bg-white text-redakia-primary shadow-lg transform scale-105"
                           : "text-gray-600 hover:text-gray-800 hover:bg-white/50"
                       }`}
                     >
                       Inscription
                     </button>
                   </div>

            {/* Formulaire */}
            <form onSubmit={activeTab === "login" ? handleLogin : handleSignup} className="space-y-4">
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-redakia-text-secondary mb-1">
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="redakia-input"
                  placeholder="votre@email.com"
                />
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-medium text-redakia-text-secondary mb-1">
                  Mot de passe
                </label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="redakia-input pr-12"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-redakia-gray-400 hover:text-redakia-gray-600"
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="bg-redakia-error-light border border-redakia-error text-redakia-error px-4 py-3 rounded-xl text-sm">
                  {error}
                </div>
              )}

              {success && (
                <div className="bg-redakia-success-light border border-redakia-success text-redakia-success px-4 py-3 rounded-xl text-sm">
                  {success}
                </div>
              )}

                     <button
                       type="submit"
                       disabled={loading}
                       className="group w-full bg-gradient-to-r from-redakia-primary to-blue-600 text-white font-bold py-4 px-6 rounded-2xl shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center justify-center space-x-3"
                     >
                       {loading && <Loader2 className="h-5 w-5 animate-spin" />}
                       <span className="text-lg">
                         {loading 
                           ? (activeTab === "login" ? "Connexion..." : "Création...")
                           : (activeTab === "login" ? "Se connecter" : "Créer un compte")
                         }
                       </span>
                     </button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-sm text-redakia-text-secondary">
                En créant un compte, vous acceptez nos{" "}
                <Link href="/conditions" className="text-redakia-primary hover:text-redakia-primary-dark">
                  conditions d'utilisation
                </Link>
              </p>
            </div>
          </div>
        </div>

    </main>

      {/* Footer compact */}
      <footer className="bg-redakia-bg-secondary border-t border-redakia-gray-200 mt-8">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <div className="flex items-center space-x-4">
              <Logo variant="icon" size="sm" />
              <span className="text-sm text-redakia-text-secondary">© 2024 Redakia. Tous droits réservés.</span>
            </div>
            <div className="flex items-center space-x-6">
              <Link href="/conditions" className="text-xs text-redakia-text-secondary hover:text-redakia-primary transition-colors">
                Conditions
              </Link>
              <Link href="/privacy" className="text-xs text-redakia-text-secondary hover:text-redakia-primary transition-colors">
                Confidentialité
              </Link>
              <Link href="/contact" className="text-xs text-redakia-text-secondary hover:text-redakia-primary transition-colors">
                Contact
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}