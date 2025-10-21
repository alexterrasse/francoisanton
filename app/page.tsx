"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase/browser";
import { Loader2, Eye, EyeOff, FileText, Users, Shield, ArrowRight, Puzzle, Brain, Clock, CheckCircle } from "lucide-react";
import Link from "next/link";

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
      <main className="max-w-7xl mx-auto px-6 py-16">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Colonne gauche - Présentation */}
          <div className="space-y-8">
            <div className="space-y-6">
              <div className="inline-flex items-center px-3 py-1.5 bg-redakia-accent-light rounded-full text-redakia-accent-dark font-medium text-sm">
                <span className="w-2 h-2 bg-redakia-accent rounded-full mr-2"></span>
                Maintenant en ligne sur redakia.com
              </div>
              
              <h1 className="text-4xl lg:text-5xl font-bold text-redakia-text-primary leading-tight">
                Rédaction de bilans psychologiques
                <span className="block text-redakia-primary">assistée par l'IA</span>
        </h1>
              
              <p className="text-lg text-redakia-text-secondary leading-relaxed max-w-lg">
                <strong>Redakia</strong> vous accompagne dans la rédaction de bilans psychologiques avec l'intelligence artificielle. 
                Optimisez votre temps de rédaction tout en conservant votre expertise professionnelle.
              </p>
            </div>

            {/* Statistiques */}
            <div className="grid grid-cols-3 gap-6 py-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-redakia-primary">+80%</div>
                <div className="text-sm text-redakia-text-secondary">Gain de temps</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-redakia-primary">IA</div>
                <div className="text-sm text-redakia-text-secondary">Spécialisée</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-redakia-primary">24/7</div>
                <div className="text-sm text-redakia-text-secondary">Disponibilité</div>
              </div>
            </div>

            {/* Fonctionnalités clés */}
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="flex items-start space-x-3 p-4 bg-redakia-bg-secondary rounded-xl border border-redakia-gray-200">
                <div className="w-8 h-8 bg-redakia-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                  <FileText className="h-4 w-4 text-redakia-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-redakia-text-primary text-sm">Protocoles WISC-V</h3>
                  <p className="text-xs text-redakia-text-secondary">Aide à la rédaction</p>
                </div>
              </div>
              
              <div className="flex items-start space-x-3 p-4 bg-redakia-bg-secondary rounded-xl border border-redakia-gray-200">
                <div className="w-8 h-8 bg-redakia-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Brain className="h-4 w-4 text-redakia-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-redakia-text-primary text-sm">IA Spécialisée</h3>
                  <p className="text-xs text-redakia-text-secondary">Assistance rédactionnelle</p>
                </div>
              </div>
              
              <div className="flex items-start space-x-3 p-4 bg-redakia-bg-secondary rounded-xl border border-redakia-gray-200">
                <div className="w-8 h-8 bg-redakia-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Users className="h-4 w-4 text-redakia-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-redakia-text-primary text-sm">Gestion Patients</h3>
                  <p className="text-xs text-redakia-text-secondary">Base de données sécurisée</p>
                </div>
              </div>
              
              <div className="flex items-start space-x-3 p-4 bg-redakia-bg-secondary rounded-xl border border-redakia-gray-200">
                <div className="w-8 h-8 bg-redakia-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Shield className="h-4 w-4 text-redakia-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-redakia-text-primary text-sm">Sécurité RGPD</h3>
                  <p className="text-xs text-redakia-text-secondary">Respect des données</p>
                </div>
              </div>
            </div>

            {/* Avertissement professionnel */}
            <div className="bg-redakia-warning-light border border-redakia-warning rounded-lg p-4 mb-6">
              <p className="text-redakia-warning-dark text-sm font-medium">
                <strong>Important :</strong> Redakia est un outil d'assistance à la rédaction. 
                L'utilisateur reste seul responsable de l'interprétation clinique et de la validation professionnelle des bilans.
              </p>
            </div>

            {/* CTA */}
            <div className="pt-4">
              <Link 
                href="#signup" 
                className="redakia-button-primary inline-flex items-center"
              >
                Commencer gratuitement
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Colonne droite - Formulaire d'authentification */}
          <div className="redakia-card p-8">
            <div className="text-center mb-8">
              <h3 className="text-2xl font-semibold text-redakia-text-primary mb-2">
                Accédez à votre espace
              </h3>
              <p className="text-redakia-text-secondary">
                Connectez-vous ou créez votre compte pour commencer
              </p>
            </div>

            {/* Navigation par onglets */}
            <div className="flex bg-redakia-gray-100 rounded-xl p-1 mb-6">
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

        {/* Section fonctionnalités */}
        <section id="features" className="mt-24">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-redakia-text-primary mb-4">
              Fonctionnalités professionnelles
            </h2>
            <p className="text-lg text-redakia-text-secondary max-w-2xl mx-auto">
              Un outil d'assistance à la rédaction de bilans psychologiques, conçu pour accompagner les professionnels de santé mentale.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="redakia-card p-6 text-center">
              <div className="w-12 h-12 bg-redakia-primary/10 rounded-xl flex items-center justify-center mx-auto mb-4">
                <Clock className="h-6 w-6 text-redakia-primary" />
              </div>
              <h3 className="text-lg font-semibold text-redakia-text-primary mb-2">
                Gain de temps
              </h3>
              <p className="text-redakia-text-secondary">
                Optimisez votre temps de rédaction grâce à l'assistance IA spécialisée en psychologie.
              </p>
            </div>

            <div className="redakia-card p-6 text-center">
              <div className="w-12 h-12 bg-redakia-primary/10 rounded-xl flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="h-6 w-6 text-redakia-primary" />
              </div>
              <h3 className="text-lg font-semibold text-redakia-text-primary mb-2">
                Assistance professionnelle
              </h3>
              <p className="text-redakia-text-secondary">
                Aide à la rédaction de bilans psychologiques dans le respect des standards professionnels.
              </p>
            </div>

            <div className="redakia-card p-6 text-center">
              <div className="w-12 h-12 bg-redakia-primary/10 rounded-xl flex items-center justify-center mx-auto mb-4">
                <Shield className="h-6 w-6 text-redakia-primary" />
              </div>
              <h3 className="text-lg font-semibold text-redakia-text-primary mb-2">
                Sécurité et confidentialité
              </h3>
              <p className="text-redakia-text-secondary">
                Respect des standards RGPD et protection des données personnelles.
        </p>
      </div>
          </div>
        </section>

        {/* Section d'information importante */}
        <section className="mt-24">
          <div className="redakia-card p-8">
            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold text-redakia-text-primary mb-4">
                Information importante
              </h2>
            </div>
            <div className="grid md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-redakia-text-primary">
                  Nature de l'assistance
                </h3>
                <p className="text-redakia-text-secondary">
                  Redakia fournit une assistance à la rédaction. Les textes générés ne constituent pas un avis médical, 
                  une supervision clinique ou une validation automatique. L'utilisateur reste seul responsable de 
                  l'interprétation clinique et de la validation professionnelle.
                </p>
              </div>
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-redakia-text-primary">
                  Utilisation professionnelle
                </h3>
                <p className="text-redakia-text-secondary">
                  La plateforme est exclusivement destinée aux professionnels de santé mentale dûment diplômés. 
                  L'utilisation doit respecter les obligations déontologiques et les standards de la profession.
                </p>
              </div>
            </div>
          </div>
        </section>
    </main>

      {/* Footer moderne */}
      <footer className="bg-redakia-bg-secondary border-t border-redakia-gray-200 mt-24">
        <div className="max-w-7xl mx-auto px-6 py-12">
          <div className="grid md:grid-cols-4 gap-8">
            {/* Logo et description */}
            <div className="md:col-span-2">
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-10 h-10 bg-redakia-primary rounded-xl flex items-center justify-center">
                  <Puzzle className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-redakia-text-primary">Redakia</h3>
                  <p className="text-xs text-redakia-text-secondary font-medium">IA • Psychologie</p>
                </div>
              </div>
              <p className="text-redakia-text-secondary max-w-md">
                Plateforme d'aide à la rédaction de bilans psychologiques pour les professionnels de santé mentale.
              </p>
            </div>

            {/* Liens rapides */}
            <div>
              <h4 className="text-sm font-semibold text-redakia-text-primary mb-4">Liens rapides</h4>
              <ul className="space-y-2">
                <li>
                  <Link href="#features" className="text-redakia-text-secondary hover:text-redakia-primary transition-colors text-sm">
                    Fonctionnalités
                  </Link>
                </li>
                <li>
                  <Link href="#pricing" className="text-redakia-text-secondary hover:text-redakia-primary transition-colors text-sm">
                    Tarifs
                  </Link>
                </li>
                <li>
                  <Link href="/auth" className="text-redakia-text-secondary hover:text-redakia-primary transition-colors text-sm">
                    Connexion
                  </Link>
                </li>
              </ul>
            </div>

            {/* Liens légaux */}
            <div>
              <h4 className="text-sm font-semibold text-redakia-text-primary mb-4">Légal</h4>
              <ul className="space-y-2">
                <li>
                  <Link href="/conditions" className="text-redakia-text-secondary hover:text-redakia-primary transition-colors text-sm">
                    Conditions d'utilisation
                  </Link>
                </li>
                <li>
                  <Link href="/privacy" className="text-redakia-text-secondary hover:text-redakia-primary transition-colors text-sm">
                    Politique de confidentialité
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="text-redakia-text-secondary hover:text-redakia-primary transition-colors text-sm">
                    Contact
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          {/* Copyright */}
          <div className="border-t border-redakia-gray-200 mt-8 pt-8">
            <div className="flex flex-col md:flex-row justify-between items-center">
              <p className="text-sm text-redakia-text-secondary">
                © 2024 Redakia. Tous droits réservés.
              </p>
              <p className="text-sm text-redakia-text-secondary mt-2 md:mt-0">
                Conçu pour les professionnels de santé mentale
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}