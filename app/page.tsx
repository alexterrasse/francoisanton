"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase/browser";

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    // Vérifier si l'utilisateur est connecté
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) {
        router.replace("/app");
      } else {
        router.replace("/auth");
      }
    });
  }, [router]);

  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center px-6">
        <h1 className="text-4xl sm:text-5xl font-bold mb-4">
          Bienvenue sur Redac
        </h1>
        <p className="text-lg sm:text-xl text-gray-600">
          Rédaction de bilans assistée par l'intelligence artificielle.
        </p>
        <p className="text-sm text-gray-500 mt-4">
          Redirection en cours...
        </p>
      </div>
    </main>
  );
}
