"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase/browser";
import { User } from "@supabase/supabase-js";
import { Loader2, ArrowLeft, Archive, Calendar, Clock, User as UserIcon } from "lucide-react";

interface ArchivedPatient {
  id: string;
  nom: string;
  prenom: string;
  date_naissance: string;
  original_created_at: string;
  archived_at: string;
}

export default function ArchivesPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [archivedPatients, setArchivedPatients] = useState<ArchivedPatient[]>([]);

  // Calculer l'âge chronologique précis (années, mois, jours)
  const calculateAge = (dateNaissance: string) => {
    const today = new Date();
    const birthDate = new Date(dateNaissance);
    
    let years = today.getFullYear() - birthDate.getFullYear();
    let months = today.getMonth() - birthDate.getMonth();
    let days = today.getDate() - birthDate.getDate();
    
    // Ajuster si les jours sont négatifs
    if (days < 0) {
      months--;
      // Obtenir le dernier jour du mois précédent
      const lastMonth = new Date(today.getFullYear(), today.getMonth(), 0);
      days += lastMonth.getDate();
    }
    
    // Ajuster si les mois sont négatifs
    if (months < 0) {
      years--;
      months += 12;
    }
    
    // Formater l'affichage
    const parts = [];
    if (years > 0) parts.push(`${years} an${years > 1 ? 's' : ''}`);
    if (months > 0) parts.push(`${months} mois`);
    if (days > 0) parts.push(`${days} jour${days > 1 ? 's' : ''}`);
    
    return parts.length > 0 ? parts.join(', ') : '0 jour';
  };

  // Charger les patients archivés
  const loadArchivedPatients = async () => {
    if (!user) return;
    
    try {
      const { data, error } = await supabase
        .from('patient_archives')
        .select('*')
        .eq('user_id', user.id)
        .order('original_created_at', { ascending: false }); // Tri par date de création

      if (error) {
        console.error('Erreur lors du chargement des archives:', error);
        return;
      }

      setArchivedPatients(data || []);
    } catch (error) {
      console.error('Erreur lors du chargement des archives:', error);
    }
  };

  useEffect(() => {
    // Vérifier l'état de connexion
    supabase.auth.getUser().then(({ data: { user } }) => {
      setUser(user);
      setLoading(false);
      if (!user) {
        router.replace("/auth");
      } else {
        loadArchivedPatients();
      }
    });

    // Écouter les changements d'état
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setUser(session?.user ?? null);
        setLoading(false);
        if (!session?.user) {
          router.replace("/auth");
        } else {
          loadArchivedPatients();
        }
      }
    );

    return () => subscription.unsubscribe();
  }, [router, user]);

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
          <div className="flex items-center gap-4 mb-8">
            <button
              onClick={() => router.push("/app")}
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              Retour
            </button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Archives
              </h1>
              <p className="text-gray-600">
                Dossiers patients archivés ({archivedPatients.length})
              </p>
            </div>
          </div>

          {/* Liste des patients archivés */}
          <div className="bg-white shadow rounded-lg">
            {archivedPatients.length === 0 ? (
              <div className="p-8 text-center">
                <Archive className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  Aucun dossier archivé
                </h3>
                <p className="text-gray-500 mb-4">
                  Les dossiers archivés apparaîtront ici.
                </p>
                <button
                  onClick={() => router.push("/app")}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md transition-colors"
                >
                  Retour aux dossiers actifs
                </button>
              </div>
            ) : (
              <div className="p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">
                  Dossiers archivés ({archivedPatients.length})
                </h2>
                <div className="space-y-3">
                  {archivedPatients.map((patient) => (
                    <div key={patient.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow bg-gray-50">
                      <div className="flex items-center gap-4">
                        <div className="flex-shrink-0">
                          <div className="h-10 w-10 bg-gray-300 rounded-full flex items-center justify-center">
                            <Archive className="h-5 w-5 text-gray-600" />
                          </div>
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold text-gray-900 text-lg">
                            {patient.prenom} {patient.nom}
                          </h3>
                          <div className="flex items-center gap-4 text-sm text-gray-500 mt-1">
                            <div className="flex items-center gap-1">
                              <Calendar className="h-4 w-4" />
                              Né(e) le {new Date(patient.date_naissance).toLocaleDateString('fr-FR')}
                            </div>
                            <div className="flex items-center gap-1">
                              <Clock className="h-4 w-4" />
                              Créé le {new Date(patient.original_created_at).toLocaleDateString('fr-FR')}
                            </div>
                            <div className="flex items-center gap-1">
                              <Archive className="h-4 w-4" />
                              Archivé le {new Date(patient.archived_at).toLocaleDateString('fr-FR')}
                            </div>
                          </div>
                          <p className="text-sm text-gray-600 font-medium mt-1">
                            Âge : {calculateAge(patient.date_naissance)}
                          </p>
                        </div>
                        <div className="text-xs text-gray-400 bg-gray-200 px-2 py-1 rounded">
                          ARCHIVÉ
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

