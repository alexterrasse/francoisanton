"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase/browser";
import { User } from "@supabase/supabase-js";
import { Loader2, ArrowLeft, Plus, Edit, Trash2, Eye, Calendar, Users, Gift, Shield } from "lucide-react";
import Modal from '@/components/Modal';

interface TesterCode {
  id: string;
  code: string;
  name: string;
  created_at: string;
  expires_at: string | null;
  is_active: boolean;
  usage_count: number;
  max_uses: number | null;
  notes: string | null;
}

interface TesterUsage {
  id: string;
  used_at: string;
  user_email: string;
  user_name: string;
  tester_codes: {
    name: string;
    code: string;
  };
}

export default function AdminPage() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [codes, setCodes] = useState<TesterCode[]>([]);
  const [usage, setUsage] = useState<TesterUsage[]>([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingCode, setEditingCode] = useState<TesterCode | null>(null);
  const [showUsageModal, setShowUsageModal] = useState(false);
  const [selectedCodeId, setSelectedCodeId] = useState<string | null>(null);
  const router = useRouter();

  // Formulaire pour créer/éditer un code
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    expires_at: '',
    max_uses: '',
    notes: ''
  });

  useEffect(() => {
    const checkAdmin = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push('/auth');
        return;
      }
      
      setUser(user);
      
      // Vérifier si l'utilisateur est admin
      if (user.email === 'alexandreterrasse.france@gmail.com') {
        setIsAdmin(true);
        await loadCodes();
        await loadUsage();
      } else {
        router.push('/app');
        return;
      }
      
      setLoading(false);
    };
    
    checkAdmin();
  }, [router]);

  const loadCodes = async () => {
    try {
      const { data, error } = await supabase
        .from('tester_codes')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      setCodes(data || []);
    } catch (error) {
      console.error('Erreur chargement codes:', error);
    }
  };

  const loadUsage = async () => {
    try {
      const { data, error } = await supabase
        .from('tester_usage')
        .select(`
          *,
          tester_codes (
            name,
            code
          )
        `)
        .order('used_at', { ascending: false })
        .limit(50);
      
      if (error) throw error;
      setUsage(data || []);
    } catch (error) {
      console.error('Erreur chargement usage:', error);
    }
  };

  const generateCode = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < 8; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setFormData(prev => ({ ...prev, code: result }));
  };

  const handleCreateCode = async () => {
    try {
      const { error } = await supabase
        .from('tester_codes')
        .insert({
          name: formData.name,
          code: formData.code,
          expires_at: formData.expires_at || null,
          max_uses: formData.max_uses ? parseInt(formData.max_uses) : null,
          notes: formData.notes || null
        });
      
      if (error) throw error;
      
      setShowCreateModal(false);
      setFormData({ name: '', code: '', expires_at: '', max_uses: '', notes: '' });
      await loadCodes();
    } catch (error) {
      console.error('Erreur création code:', error);
      alert('Erreur lors de la création du code');
    }
  };

  const handleToggleCode = async (codeId: string, isActive: boolean) => {
    try {
      const { error } = await supabase
        .from('tester_codes')
        .update({ is_active: !isActive })
        .eq('id', codeId);
      
      if (error) throw error;
      await loadCodes();
    } catch (error) {
      console.error('Erreur toggle code:', error);
    }
  };

  const handleDeleteCode = async (codeId: string) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer ce code ?')) return;
    
    try {
      const { error } = await supabase
        .from('tester_codes')
        .delete()
        .eq('id', codeId);
      
      if (error) throw error;
      await loadCodes();
    } catch (error) {
      console.error('Erreur suppression code:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Shield className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h1 className="text-xl font-semibold text-gray-900 mb-2">Accès refusé</h1>
          <p className="text-gray-600">Vous n'avez pas les permissions nécessaires.</p>
        </div>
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
              <h1 className="text-2xl font-bold text-redakia-text-primary">Administration - Codes Testeurs</h1>
            </div>
            <button
              onClick={() => setShowCreateModal(true)}
              className="group bg-gradient-to-r from-redakia-primary to-blue-600 text-white px-6 py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300 flex items-center space-x-2"
            >
              <Plus className="h-4 w-4" />
              <span>Nouveau code</span>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-10 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Codes testeurs */}
          <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-2xl border border-white/20">
            <div className="p-8 border-b border-gray-200">
              <h2 className="text-2xl font-bold text-redakia-text-primary flex items-center">
                <Gift className="h-6 w-6 mr-3 text-blue-600" />
                Codes testeurs
              </h2>
            </div>
            <div className="p-8">
              <div className="space-y-6">
                {codes.map((code) => (
                  <div key={code.id} className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-2xl p-6 border border-gray-200">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center space-x-3">
                        <span className="font-mono text-sm bg-white px-3 py-2 rounded-xl border border-gray-200 font-semibold">
                          {code.code}
                        </span>
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          code.is_active 
                            ? 'bg-green-100 text-green-800 border border-green-200' 
                            : 'bg-red-100 text-red-800 border border-red-200'
                        }`}>
                          {code.is_active ? 'Actif' : 'Inactif'}
                        </span>
                      </div>
                      <div className="flex items-center space-x-3">
                        <button
                          onClick={() => handleToggleCode(code.id, code.is_active)}
                          className="text-sm text-blue-600 hover:text-blue-800 font-semibold transition-colors duration-300"
                        >
                          {code.is_active ? 'Désactiver' : 'Activer'}
                        </button>
                        <button
                          onClick={() => handleDeleteCode(code.id)}
                          className="text-sm text-red-600 hover:text-red-800 font-semibold transition-colors duration-300"
                        >
                          Supprimer
                        </button>
                      </div>
                    </div>
                    <div className="text-sm text-gray-600 space-y-2">
                      <p><strong className="font-semibold">Nom :</strong> {code.name}</p>
                      <p><strong className="font-semibold">Utilisations :</strong> {code.usage_count} / {code.max_uses || '∞'}</p>
                      {code.expires_at && (
                        <p><strong className="font-semibold">Expire le :</strong> {new Date(code.expires_at).toLocaleDateString('fr-FR')}</p>
                      )}
                      {code.notes && (
                        <p><strong className="font-semibold">Notes :</strong> {code.notes}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Utilisations récentes */}
          <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-2xl border border-white/20">
            <div className="p-8 border-b border-gray-200">
              <h2 className="text-2xl font-bold text-redakia-text-primary flex items-center">
                <Users className="h-6 w-6 mr-3 text-green-600" />
                Utilisations récentes
              </h2>
            </div>
            <div className="p-8">
              <div className="space-y-4">
                {usage.map((item) => (
                  <div key={item.id} className="bg-gradient-to-r from-blue-50 to-indigo-50 border-l-4 border-blue-500 pl-6 py-4 rounded-r-2xl">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-semibold text-gray-900">{item.user_name}</p>
                        <p className="text-sm text-gray-600">{item.user_email}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-gray-500 font-medium">
                          {new Date(item.used_at).toLocaleDateString('fr-FR')}
                        </p>
                        <p className="text-xs text-gray-400">
                          {new Date(item.used_at).toLocaleTimeString('fr-FR')}
                        </p>
                      </div>
                    </div>
                    <p className="text-sm text-gray-600 mt-2">
                      Code : <span className="font-mono font-semibold">{item.tester_codes.code}</span> ({item.tester_codes.name})
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modal création code */}
      {showCreateModal && (
        <Modal
          isOpen={showCreateModal}
          onClose={() => setShowCreateModal(false)}
          title="Créer un nouveau code testeur"
        >
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nom du testeur
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                placeholder="Ex: Jean Dupont"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Code
              </label>
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={formData.code}
                  onChange={(e) => setFormData(prev => ({ ...prev, code: e.target.value }))}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 font-mono"
                  placeholder="Ex: ABC12345"
                />
                <button
                  type="button"
                  onClick={generateCode}
                  className="px-3 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200"
                >
                  Générer
                </button>
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Date d'expiration (optionnel)
              </label>
              <input
                type="date"
                value={formData.expires_at}
                onChange={(e) => setFormData(prev => ({ ...prev, expires_at: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nombre max d'utilisations (optionnel)
              </label>
              <input
                type="number"
                value={formData.max_uses}
                onChange={(e) => setFormData(prev => ({ ...prev, max_uses: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                placeholder="Laisser vide pour illimité"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Notes (optionnel)
              </label>
              <textarea
                value={formData.notes}
                onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                rows={3}
                placeholder="Notes sur ce code..."
              />
            </div>
            
            <div className="flex justify-end space-x-3 pt-4">
              <button
                onClick={() => setShowCreateModal(false)}
                className="px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
              >
                Annuler
              </button>
              <button
                onClick={handleCreateCode}
                disabled={!formData.name || !formData.code}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Créer le code
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
