"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase/browser";
import { User } from "@supabase/supabase-js";
import { Loader2, ArrowLeft, User as UserIcon, Gift, Calendar, Shield } from "lucide-react";
import TesterCodeField from "@/components/TesterCodeField";

interface TesterStatus {
  isTester: boolean;
  isTesterValid: boolean;
  activatedAt: string | null;
  expiresAt: string | null;
  codeName: string | null;
  code: string | null;
}

export default function AccountPage() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [testerStatus, setTesterStatus] = useState<TesterStatus | null>(null);
  const router = useRouter();

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push('/auth');
        return;
      }
      setUser(user);
      await loadTesterStatus();
      setLoading(false);
    };
    getUser();
  }, [router]);

  const loadTesterStatus = async () => {
    try {
      const response = await fetch('/api/tester/status');
      if (response.ok) {
        const data = await response.json();
        setTesterStatus(data);
      }
    } catch (error) {
      console.error('Erreur chargement statut testeur:', error);
    }
  };

  const handleTesterCodeSuccess = () => {
    loadTesterStatus();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-redakia-bg-primary to-blue-50">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm shadow-lg border-b border-white/20">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-10">
          <div className="flex items-center justify-between h-20">
            <div className="flex items-center space-x-6">
              <button
                onClick={() => router.back()}
                className="group flex items-center text-gray-600 hover:text-redakia-primary transition-colors duration-300"
              >
                <ArrowLeft className="h-5 w-5 mr-2 group-hover:-translate-x-1 transition-transform duration-300" />
                Retour
              </button>
              <h1 className="text-2xl font-bold text-redakia-text-primary">Mon compte</h1>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 sm:px-8 lg:px-10 py-12">
        <div className="space-y-8">
          {/* Informations utilisateur */}
          <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-2xl border border-white/20 p-8">
            <div className="flex items-center space-x-6">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-100 to-blue-200 rounded-2xl flex items-center justify-center">
                <UserIcon className="h-8 w-8 text-blue-600" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-redakia-text-primary">Informations personnelles</h2>
                <p className="text-lg text-redakia-text-secondary">{user?.email}</p>
              </div>
            </div>
          </div>

          {/* Statut testeur */}
          <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-2xl border border-white/20 p-8">
            <div className="flex items-center space-x-6 mb-6">
              <div className="w-16 h-16 bg-gradient-to-br from-green-100 to-green-200 rounded-2xl flex items-center justify-center">
                <Gift className="h-8 w-8 text-green-600" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-redakia-text-primary">Statut testeur</h2>
                <p className="text-lg text-redakia-text-secondary">Gestion de votre accès testeur</p>
              </div>
            </div>

            {testerStatus ? (
              testerStatus.isTester ? (
                <div className="space-y-6">
                  <div className={`p-6 rounded-2xl border ${
                    testerStatus.isTesterValid 
                      ? 'bg-gradient-to-r from-green-50 to-green-100 border-green-200' 
                      : 'bg-gradient-to-r from-red-50 to-red-100 border-red-200'
                  }`}>
                    <div className="flex items-center space-x-3">
                      <Shield className={`h-6 w-6 ${
                        testerStatus.isTesterValid ? 'text-green-600' : 'text-red-600'
                      }`} />
                      <span className={`font-bold text-lg ${
                        testerStatus.isTesterValid ? 'text-green-800' : 'text-red-800'
                      }`}>
                        {testerStatus.isTesterValid ? 'Accès testeur actif' : 'Accès testeur expiré'}
                      </span>
                    </div>
                    
                    {testerStatus.codeName && (
                      <p className="text-sm text-gray-600 mt-3">
                        Code utilisé : <span className="font-mono font-semibold">{testerStatus.code}</span> ({testerStatus.codeName})
                      </p>
                    )}
                    
                    {testerStatus.activatedAt && (
                      <p className="text-sm text-gray-600">
                        Activé le : {new Date(testerStatus.activatedAt).toLocaleDateString('fr-FR')}
                      </p>
                    )}
                    
                    {testerStatus.expiresAt && (
                      <p className="text-sm text-gray-600">
                        Expire le : {new Date(testerStatus.expiresAt).toLocaleDateString('fr-FR')}
                      </p>
                    )}
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="p-6 bg-gradient-to-r from-gray-50 to-gray-100 rounded-2xl border border-gray-200">
                    <p className="text-sm text-gray-600 mb-6">
                      Vous n'avez pas encore d'accès testeur. Entrez un code d'invitation ci-dessous pour l'activer.
                    </p>
                    <TesterCodeField onSuccess={handleTesterCodeSuccess} />
                  </div>
                </div>
              )
            ) : (
              <div className="space-y-6">
                <div className="p-6 bg-gradient-to-r from-gray-50 to-gray-100 rounded-2xl border border-gray-200">
                  <p className="text-sm text-gray-600 mb-4">
                    Chargement du statut testeur...
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-2xl border border-white/20 p-8">
            <h2 className="text-2xl font-bold text-redakia-text-primary mb-6">Actions</h2>
            <div className="space-y-4">
              <button
                onClick={async () => {
                  await supabase.auth.signOut();
                  router.push('/');
                }}
                className="group w-full bg-gradient-to-r from-red-500 to-red-600 text-white px-6 py-4 rounded-2xl font-semibold shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300 flex items-center justify-center space-x-3"
              >
                <span className="text-lg">Se déconnecter</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
