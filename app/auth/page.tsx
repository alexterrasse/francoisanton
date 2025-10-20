"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase/browser";
import { Loader2, Eye, EyeOff } from "lucide-react";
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
               
               // Redirection immédiate avec replace pour éviter le retour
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
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            Redac
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Rédaction de bilans assistée par l'intelligence artificielle
          </p>
        </div>

        <div className="bg-white p-8 rounded-lg shadow">
          <div className="flex mb-6">
            <button
              type="button"
              onClick={() => setActiveTab("login")}
              className={`flex-1 py-2 px-4 text-sm font-medium rounded-l-md ${
                activeTab === "login"
                  ? "bg-gray-900 text-white"
                  : "bg-gray-200 text-gray-700"
              }`}
            >
              Se connecter
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("signup")}
              className={`flex-1 py-2 px-4 text-sm font-medium rounded-r-md ${
                activeTab === "signup"
                  ? "bg-gray-900 text-white"
                  : "bg-gray-200 text-gray-700"
              }`}
            >
              Créer un compte
            </button>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
              {error}
            </div>
          )}

          {success && (
            <div className="mb-4 p-3 bg-green-100 border border-green-400 text-green-700 rounded">
              {success}
            </div>
          )}

          <form onSubmit={activeTab === "login" ? handleLogin : handleSignup} className="space-y-4">
              <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                  Email
                </label>
                <input
                id="email"
                name="email"
                  type="email"
                  required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                  Mot de passe
                </label>
              <div className="mt-1 relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full px-3 py-2 pr-10 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  >
                    {showPassword ? (
                    <EyeOff className="h-5 w-5 text-gray-400" />
                    ) : (
                    <Eye className="h-5 w-5 text-gray-400" />
                    )}
                  </button>
                </div>
              </div>

              <div>
              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-gray-900 hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 disabled:opacity-50"
              >
                {loading ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  activeTab === "login" ? "Se connecter" : "Créer un compte"
                )}
              </button>
            </div>
            </form>

          <div className="mt-4 text-center">
            <Link href="/auth/reset" className="text-sm text-blue-600 hover:text-blue-500">
              Mot de passe oublié ?
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}