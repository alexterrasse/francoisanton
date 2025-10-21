"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase/browser";
import { User } from "@supabase/supabase-js";
import { Puzzle } from "lucide-react";

export default function Header() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // Vérifier l'état de connexion
    supabase.auth.getUser().then(({ data: { user }, error }) => {
      if (error) {
        console.log('Erreur de session:', error);
        // Nettoyer la session corrompue
        supabase.auth.signOut();
        setUser(null);
      } else {
        setUser(user);
      }
      setLoading(false);
    });

    // Écouter les changements d'état
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (event === 'SIGNED_OUT' || event === 'TOKEN_REFRESHED') {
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
      <header className="bg-redakia-bg-secondary border-b border-redakia-gray-200 sticky top-0 z-50 shadow-md backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/" className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-redakia-primary rounded-xl flex items-center justify-center">
                <Puzzle className="h-6 w-6 text-white" />
              </div>
              <div>
                <span className="text-xl font-semibold text-redakia-text-primary">
                  Redakia
                </span>
                <p className="text-xs text-redakia-text-secondary font-medium">IA • Psychologie</p>
              </div>
            </Link>
            <div className="w-20 h-8 bg-redakia-gray-200 rounded animate-pulse"></div>
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className="bg-redakia-bg-secondary border-b border-redakia-gray-200 sticky top-0 z-50 shadow-md backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link href="/" className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-redakia-primary rounded-xl flex items-center justify-center">
              <Puzzle className="h-6 w-6 text-white" />
            </div>
            <div>
              <span className="text-xl font-semibold text-redakia-text-primary">
                Redakia
              </span>
              <p className="text-xs text-redakia-text-secondary font-medium">IA • Psychologie</p>
            </div>
          </Link>
          
          <nav className="flex items-center space-x-4">
            {user ? (
              <>
                <Link
                  href="/app"
                  className="text-redakia-text-secondary hover:text-redakia-text-primary px-4 py-2 rounded-lg text-sm font-medium transition-colors hover:bg-redakia-gray-50"
                >
                  Tableau de bord
                </Link>
                <button
                  onClick={handleSignOut}
                  className="redakia-button-secondary"
                >
                  Se déconnecter
                </button>
              </>
            ) : (
              <Link
                href="/auth"
                className="redakia-button-primary"
              >
                Se connecter
              </Link>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
}