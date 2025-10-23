"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase/browser";
import { Loader2, Eye, EyeOff, Puzzle, ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function AuthPage() {
  const [activeTab, setActiveTab] = useState<"login" | "signup">("login");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Vérifier si l'utilisateur est déjà connecté
  useEffect(() => {
    const checkUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        window.location.replace("/app");
      }
    };
    checkUser();
  }, []);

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
        
        // Attendre que la session soit bien établie
        setTimeout(async () => {
          // Vérifier que la session est bien établie
          const { data: { session } } = await supabase.auth.getSession();
          if (session) {
            console.log('Session établie, redirection vers /app');
            window.location.replace("/app");
          } else {
            console.log('Session non établie, nouvelle tentative...');
            setTimeout(() => {
              window.location.replace("/app");
            }, 500);
          }
        }, 1500);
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
        setLoading(false);
        
        // Redirection immédiate avec replace pour éviter le retour
        window.location.replace("/app");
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
            className="inline-flex items-center text-redakia-text-secondary hover:text-redakia-text-primary transition-colors mb-6"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Retour à l'accueil
          </Link>
          
          <div className="w-16 h-16 bg-redakia-primary rounded-xl flex items-center justify-center mx-auto mb-4">
            <Puzzle className="h-8 w-8 text-white" />
          </div>
          
          <h2 className="text-2xl font-semibold text-redakia-text-primary mb-2">
            Accédez à Redakia
          </h2>
          <p className="text-redakia-text-secondary">
            Connectez-vous ou créez votre compte pour commencer
          </p>
        </div>

        <div className="redakia-card p-8 space-y-6">
          {/* Navigation par onglets */}
          <div className="flex bg-redakia-gray-100 rounded-xl p-1">
            <button
              onClick={() => setActiveTab("login")}
              className={`flex-1 py-2 px-4 text-sm font-medium rounded-lg transition-all duration-200 ${
                activeTab === "login"
                  ? "bg-redakia-bg-secondary text-redakia-primary shadow-sm"
                  : "text-redakia-text-secondary hover:text-redakia-text-primary"
              }`}
            >
              Connexion
            </button>
            <button
              onClick={() => setActiveTab("signup")}
              className={`flex-1 py-2 px-4 text-sm font-medium rounded-lg transition-all duration-200 ${
                activeTab === "signup"
                  ? "bg-redakia-bg-secondary text-redakia-primary shadow-sm"
                  : "text-redakia-text-secondary hover:text-redakia-text-primary"
              }`}
            >
              Inscription
            </button>
          </div>

          {/* Messages d'erreur et de succès */}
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

            <button
              type="submit"
              disabled={loading}
              className="redakia-button-primary w-full flex items-center justify-center space-x-2"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>
                {loading 
                  ? (activeTab === "login" ? "Connexion..." : "Création...")
                  : (activeTab === "login" ? "Se connecter" : "Créer un compte")
                }
              </span>
            </button>
          </form>

          {/* Liens supplémentaires */}
          <div className="text-center">
            <Link href="/auth/reset" className="text-sm text-redakia-primary hover:text-redakia-primary-dark transition-colors">
              Mot de passe oublié ?
            </Link>
          </div>

          {/* Informations sur la sécurité */}
          <div className="bg-redakia-gray-50 rounded-xl p-4">
            <div className="flex items-start space-x-3">
              <div className="w-5 h-5 bg-redakia-success rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              </div>
              <div>
                <p className="text-sm font-medium text-redakia-text-primary mb-1">
                  Sécurité garantie
                </p>
                <p className="text-xs text-redakia-text-secondary">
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