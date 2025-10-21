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
      <header className="border-b bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
                   <Link href="/" className="flex items-center space-x-3">
                     <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center">
                       <Puzzle className="h-5 w-5 text-white" />
                     </div>
                     <span className="text-xl font-bold text-gray-900">Redakïa</span>
                   </Link>
                   <div className="w-8 h-8 bg-gray-200 rounded animate-pulse"></div>
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className="border-b bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
                 <Link href="/" className="flex items-center space-x-3">
                   <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center">
                     <Puzzle className="h-5 w-5 text-white" />
                   </div>
                   <span className="text-xl font-bold text-gray-900">Redakïa</span>
                 </Link>
          
          <nav className="flex items-center space-x-4">
            {user ? (
              <>
                <Link
                  href="/app"
                  className="text-gray-700 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium transition-colors"
                >
                  Tableau de bord
                </Link>
                <button
                  onClick={handleSignOut}
                  className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-2 rounded-md text-sm font-medium transition-colors"
                >
                  Se déconnecter
                </button>
              </>
            ) : (
              <Link
                href="/auth"
                className="bg-black hover:bg-gray-800 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors"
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
