"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { supabase } from "@/lib/supabase/browser";
import { User } from "@supabase/supabase-js";
import { Loader2, LogOut, Plus, User as UserIcon, Calendar, Clock } from "lucide-react";

// Schéma de validation pour le formulaire de patient
const patientSchema = z.object({
  nom: z.string().min(1, "Le nom est obligatoire"),
  prenom: z.string().min(1, "Le prénom est obligatoire"),
  date_naissance: z.string().min(1, "La date de naissance est obligatoire"),
});

type PatientForm = z.infer<typeof patientSchema>;

interface Patient {
  id: string;
  nom: string;
  prenom: string;
  date_naissance: string;
  created_at: string;
}

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [signingOut, setSigningOut] = useState(false);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [creatingPatient, setCreatingPatient] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const form = useForm<PatientForm>({
    resolver: zodResolver(patientSchema),
    defaultValues: {
      nom: "",
      prenom: "",
      date_naissance: "",
    },
  });

  // Calculer l'âge à partir de la date de naissance
  const calculateAge = (dateNaissance: string) => {
    const today = new Date();
    const birthDate = new Date(dateNaissance);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    
    return age;
  };

  // Charger les patients
  const loadPatients = async () => {
    if (!user) return;
    
    try {
      const { data, error } = await supabase
        .from('patients')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Erreur lors du chargement des patients:', error);
        return;
      }

      setPatients(data || []);
    } catch (error) {
      console.error('Erreur lors du chargement des patients:', error);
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
        loadPatients();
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
          loadPatients();
        }
      }
    );

    return () => subscription.unsubscribe();
  }, [router, user]);

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await supabase.auth.signOut();
      router.replace("/auth");
    } catch (error) {
      console.error("Erreur lors de la déconnexion:", error);
      setSigningOut(false);
    }
  };

  const onSubmit = async (data: PatientForm) => {
    if (!user) return;

    setCreatingPatient(true);
    setSuccessMessage(null);

    try {
      const { error } = await supabase
        .from('patients')
        .insert({
          nom: data.nom,
          prenom: data.prenom,
          date_naissance: data.date_naissance,
          user_id: user.id,
        });

      if (error) {
        console.error('Erreur lors de la création du patient:', error);
        return;
      }

      setSuccessMessage("Dossier créé avec succès !");
      setShowModal(false);
      form.reset();
      loadPatients(); // Recharger la liste
      
      // Masquer le message de succès après 3 secondes
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (error) {
      console.error('Erreur lors de la création du patient:', error);
    } finally {
      setCreatingPatient(false);
    }
  };

  const handleAddProtocol = (patient: Patient) => {
    alert(`Fonctionnalité à venir : Ajouter un protocole pour ${patient.prenom} ${patient.nom}`);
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
                Dossiers patients
              </h1>
              <p className="text-gray-600">
                Connecté en tant que <span className="font-medium">{user.email}</span>
              </p>
            </div>
            <div className="flex items-center gap-4">
              <button
                onClick={() => setShowModal(true)}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md transition-colors"
              >
                <Plus className="h-4 w-4" />
                Nouveau dossier
              </button>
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
          </div>

          {/* Message de succès */}
          {successMessage && (
            <div className="mb-6 bg-green-50 border border-green-200 rounded-md p-4">
              <p className="text-green-800">{successMessage}</p>
            </div>
          )}

          {/* Liste des patients */}
          <div className="bg-white shadow rounded-lg">
            {patients.length === 0 ? (
              <div className="p-8 text-center">
                <UserIcon className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  Aucun dossier pour le moment
                </h3>
                <p className="text-gray-500 mb-4">
                  Commencez par créer votre premier dossier patient.
                </p>
                <button
                  onClick={() => setShowModal(true)}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md transition-colors"
                >
                  Créer un dossier
                </button>
              </div>
            ) : (
              <div className="p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">
                  Dossiers patients ({patients.length})
                </h2>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {patients.map((patient) => (
                    <div key={patient.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h3 className="font-semibold text-gray-900">
                            {patient.prenom} {patient.nom}
                          </h3>
                          <p className="text-sm text-gray-600">
                            {calculateAge(patient.date_naissance)} ans
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-gray-500 mb-3">
                        <div className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          {new Date(patient.date_naissance).toLocaleDateString('fr-FR')}
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="h-4 w-4" />
                          {new Date(patient.created_at).toLocaleDateString('fr-FR')}
                        </div>
                      </div>
                      <button
                        onClick={() => handleAddProtocol(patient)}
                        className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-2 rounded-md transition-colors text-sm"
                      >
                        Ajouter un protocole
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal de création de dossier */}
      {showModal && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-white/95 backdrop-blur-md rounded-2xl shadow-2xl max-w-md w-full p-6 border border-white/20 animate-in zoom-in-95 duration-200">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              Nouveau dossier patient
            </h2>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nom *
                </label>
                <input
                  {...form.register("nom")}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Nom de famille"
                />
                {form.formState.errors.nom && (
                  <p className="text-red-600 text-sm mt-1">
                    {form.formState.errors.nom.message}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Prénom *
                </label>
                <input
                  {...form.register("prenom")}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Prénom"
                />
                {form.formState.errors.prenom && (
                  <p className="text-red-600 text-sm mt-1">
                    {form.formState.errors.prenom.message}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Date de naissance *
                </label>
                <input
                  type="date"
                  {...form.register("date_naissance")}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                {form.formState.errors.date_naissance && (
                  <p className="text-red-600 text-sm mt-1">
                    {form.formState.errors.date_naissance.message}
                  </p>
                )}
                {form.watch("date_naissance") && (
                  <p className="text-sm text-gray-600 mt-1">
                    Âge : {calculateAge(form.watch("date_naissance"))} ans
                  </p>
                )}
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 border border-gray-300 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-50 transition-colors"
                  disabled={creatingPatient}
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={creatingPatient}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {creatingPatient ? (
                    <>
                      <Loader2 className="animate-spin h-4 w-4" />
                      Création en cours...
                    </>
                  ) : (
                    "Créer le dossier"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}