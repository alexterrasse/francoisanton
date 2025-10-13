"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/browser";
import { User } from "@supabase/supabase-js";
import { Loader2, LogOut } from "lucide-react";

export default function AppPageSimple() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    // Vérifier l'état de connexion
    supabase.auth.getUser().then(({ data: { user } }) => {
      setUser(user);
      setLoading(false);
      if (!user) {
        window.location.replace("/auth");
      }
    });

    // Écouter les changements d'état
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setUser(session?.user ?? null);
        setLoading(false);
        if (!session?.user) {
          window.location.replace("/auth");
        }
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const handleSignOut = async () => {
    console.log("signing out");
    setSigningOut(true);
    try {
      await supabase.auth.signOut();
      window.location.assign("/auth");
    } catch (error) {
      console.error("Erreur lors de la déconnexion:", error);
      setSigningOut(false);
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <Loader2 className="animate-spin h-8 w-8 mx-auto mb-4 text-black" />
          <p className="text-gray-600">Chargement...</p>
        </div>
      </main>
    );
  }

  if (!user) {
    return null; // Redirection en cours
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          {/* En-tête */}
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Mon espace Redac
              </h1>
              <p className="text-gray-600">
                Connecté en tant que <span className="font-medium">{user.email}</span>
              </p>
            </div>
            <button
              onClick={handleSignOut}
              disabled={signingOut}
              className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              aria-label="Se déconnecter"
            >
              {signingOut ? (
                <>
                  <Loader2 className="animate-spin h-4 w-4" />
                  Déconnexion...
                </>
              ) : (
                <>
                  <LogOut className="h-4 w-4" />
                  Se déconnecter
                </>
              )}
            </button>
          </div>

          {/* Contenu principal */}
          <div className="bg-white shadow rounded-lg p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              Bienvenue dans votre espace Redac
            </h2>
            <p className="text-gray-600 mb-4">
              Vous êtes maintenant connecté et pouvez accéder à toutes les fonctionnalités.
            </p>
            <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
              <p className="text-blue-800">
                ✅ Authentification réussie !
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
