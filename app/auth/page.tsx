"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase/browser";
import { Loader2, Eye, EyeOff, ArrowLeft } from "lucide-react";
import Link from "next/link";
import Logo from "@/components/Logo";

// Marquer comme dynamique pour éviter le cache
export const dynamic = 'force-dynamic';

export default function AuthPage() {
  const [activeTab, setActiveTab] = useState<"login" | "signup">("login");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [checkAttempts, setCheckAttempts] = useState(0);

  // Écouter les changements d'état d'authentification (désactivé pour debug)
  // useEffect(() => {
  //   const { data: { subscription } } = supabase.auth.onAuthStateChange(
  //     async (event, session) => {
  //       console.log('Auth state change:', event, !!session);
        
  //       if (event === 'SIGNED_IN' && session) {
  //         console.log('Utilisateur connecté, redirection vers /app');
  //         window.location.replace("/app");
  //       }
  //     }
  //   );

  //   return () => subscription.unsubscribe();
  // }, []);

  // Vérifier si l'utilisateur est déjà connecté (avec limite anti-boucle)
  useEffect(() => {
    const checkUser = async () => {
      // Limiter à 1 seule tentative pour éviter la boucle
      if (checkAttempts >= 1) {
        console.log('Limite de vérification atteinte, arrêt du check');
        return;
      }

      setCheckAttempts(prev => prev + 1);

      try {
        const { data: { user }, error: authError } = await supabase.auth.getUser();
        
        if (authError) {
          console.error('Erreur auth:', authError.message);
          // Ne pas rediriger en cas d'erreur, rester sur /auth
          return;
        }

        if (user) {
          window.location.replace("/app");
        }
      } catch (err) {
        console.error('Erreur lors de la vérification utilisateur:', err);
        // Ne pas rediriger en cas d'erreur
      }
    };
    checkUser();
  }, [checkAttempts]);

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
        setLoading(false);
        // Redirection directe vers /app
        window.location.href = "/app";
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
        setSuccess("Compte créé ! Connexion en cours...");
        setLoading(false);
        
        // Se connecter automatiquement après inscription
        try {
          const { data: loginData, error: loginError } = await supabase.auth.signInWithPassword({
            email,
            password,
          });

          if (loginError) {
            setError("Compte créé mais erreur de connexion : " + loginError.message);
            setActiveTab("login");
            setEmail(email);
            setPassword("");
            return;
          }

          if (loginData.user) {
            setSuccess("Compte créé et connecté !");
            // Redirection directe vers /app
            window.location.href = "/app";
          }
        } catch (loginErr) {
          setError("Compte créé mais erreur de connexion automatique");
          setActiveTab("login");
          setEmail(email);
          setPassword("");
        }
      }
    } catch (err) {
      setError("Une erreur s'est produite");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-redakia-bg-primary flex items-center justify-center p-6">
      <div className="max-w-md w-full space-y-8">
        {/* Header avec retour */}
        <div className="text-center">
          <Link 
            href="/" 
            className="inline-flex items-center text-redakia-text-secondary hover:text-redakia-text-primary transition-colors mb-8"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Retour à l'accueil
          </Link>
          
          <Logo variant="full" size="lg" className="justify-center mb-6" />
          <p className="text-redakia-text-secondary text-lg">
            Connectez-vous ou créez votre compte pour commencer
          </p>
        </div>

        <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-10 space-y-8 shadow-2xl border border-white/20">
          {/* Navigation par onglets */}
          <div className="flex bg-gradient-to-r from-gray-100 to-gray-50 rounded-2xl p-1.5 shadow-inner">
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

          {/* Messages d'erreur et de succès */}
          {error && (
            <div className="bg-gradient-to-r from-red-50 to-red-100 border border-red-200 text-red-800 px-6 py-4 rounded-2xl text-sm font-medium shadow-sm">
              {error}
            </div>
          )}

          {success && (
            <div className="bg-gradient-to-r from-green-50 to-green-100 border border-green-200 text-green-800 px-6 py-4 rounded-2xl text-sm font-medium shadow-sm">
              {success}
            </div>
          )}

          {/* Formulaire */}
          <form onSubmit={activeTab === "login" ? handleLogin : handleSignup} className="space-y-6">
            <div>
              <label htmlFor="email" className="block text-sm font-semibold text-redakia-text-primary mb-2">
                Email
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-4 py-3 bg-white/50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-redakia-primary/20 focus:border-redakia-primary transition-all duration-300 placeholder-gray-400"
                placeholder="votre@email.com"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-semibold text-redakia-text-primary mb-2">
                Mot de passe
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full px-4 py-3 bg-white/50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-redakia-primary/20 focus:border-redakia-primary transition-all duration-300 placeholder-gray-400 pr-12"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors duration-300"
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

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

          {/* Liens supplémentaires */}
          <div className="text-center">
            <Link href="/auth/reset" className="text-sm text-redakia-primary hover:text-redakia-primary-dark font-semibold transition-colors duration-300">
              Mot de passe oublié ?
            </Link>
          </div>

          {/* Informations sur la sécurité */}
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-6 border border-blue-200">
            <div className="flex items-start space-x-3">
              <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-blue-600 text-sm font-bold">🔒</span>
              </div>
              <div>
                <p className="text-sm font-semibold text-blue-800 mb-1">
                  Sécurité garantie
                </p>
                <p className="text-xs text-blue-700">
                  Vos données sont protégées selon les standards RGPD et hébergées de manière sécurisée.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}