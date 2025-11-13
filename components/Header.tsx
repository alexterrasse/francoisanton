"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase/browser";
import { User } from "@supabase/supabase-js";
import Logo from "./Logo";

export default function Header() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // Vérifier l'état de connexion
    supabase.auth.getUser().then(({ data: { user }, error }) => {
      if (error) {
        // Ignorer les erreurs de refresh token expiré (normal lors du démarrage)
        if (error.message?.includes('Refresh Token') || error.message?.includes('refresh_token')) {
          // Session expirée, nettoyer silencieusement
          supabase.auth.signOut().catch(() => {});
          setUser(null);
        } else {
          console.log('Erreur de session:', error);
          supabase.auth.signOut();
          setUser(null);
        }
      } else {
        setUser(user);
      }
      setLoading(false);
    });

    // Écouter les changements d'état
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (event === 'SIGNED_OUT' || event === 'TOKEN_REFRESHED' || event === 'SIGNED_IN') {
          setUser(session?.user ?? null);
        }
        setLoading(false);
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const handleSignOut = async () => {
    console.log("signing out");
    await supabase.auth.signOut();
    window.location.assign("/auth");
  };

  if (loading) {
    return (
      <header className="bg-white/80 backdrop-blur-sm border-b border-white/20 sticky top-0 z-50 shadow-lg">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-10">
          <div className="flex justify-between items-center h-20">
            <Logo variant="full" size="md" href="/" />
            <div className="w-24 h-10 bg-gray-200 rounded-xl animate-pulse"></div>
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className="bg-white/80 backdrop-blur-sm border-b border-white/20 sticky top-0 z-50 shadow-lg">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-10">
        <div className="flex justify-between items-center h-20">
          <Logo variant="full" size="md" href="/" />
          
          <div className="flex items-center space-x-6">
            {/* Redakia en haut à droite avec gradient */}
            <div className="hidden md:block">
              <span className="text-lg font-semibold bg-gradient-to-r from-redakia-primary to-blue-600 bg-clip-text text-transparent">
                Redakia
              </span>
            </div>
            
            <nav className="flex items-center space-x-4">
              {user ? (
                <>
                  <Link
                    href="/app"
                    className="text-gray-600 hover:text-redakia-primary px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-300 hover:bg-gray-100 hover:scale-105"
                  >
                    Tableau de bord
                  </Link>
                  <button
                    onClick={handleSignOut}
                    className="group bg-gradient-to-r from-gray-500 to-gray-600 hover:from-gray-600 hover:to-gray-700 text-white px-4 py-2 rounded-lg font-medium shadow-md hover:shadow-lg transition-all duration-300 flex items-center space-x-2"
                  >
                    <span>Se déconnecter</span>
                  </button>
                </>
              ) : (
                <Link
                  href="/auth"
                  className="group bg-gradient-to-r from-redakia-primary to-blue-600 text-white px-6 py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300 flex items-center space-x-2"
                >
                  <span>Se connecter</span>
                </Link>
              )}
            </nav>
          </div>
        </div>
      </div>
    </header>
  );
}