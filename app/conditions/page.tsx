import { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, FileText, Calendar, User } from "lucide-react";

export const metadata: Metadata = {
  title: "Conditions Générales d'Utilisation - Redakia",
  description: "Conditions générales d'utilisation de la plateforme Redakia pour la rédaction de bilans psychologiques.",
};

export default function ConditionsPage() {
  return (
    <div className="min-h-screen bg-redakia-bg-primary">
      <div className="max-w-4xl mx-auto py-16 px-6">
        {/* Breadcrumb navigation */}
        <nav className="mb-8">
          <div className="flex items-center space-x-2 text-sm text-redakia-text-secondary">
            <Link href="/" className="hover:text-redakia-primary transition-colors">
              Accueil
            </Link>
            <span>/</span>
            <span className="text-redakia-text-primary font-medium">Conditions d'utilisation</span>
          </div>
        </nav>

        {/* Header avec métadonnées */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-redakia-primary/10 rounded-xl flex items-center justify-center">
                <FileText className="h-6 w-6 text-redakia-primary" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-redakia-text-primary">
                  Conditions Générales d'Utilisation
                </h1>
                <p className="text-redakia-text-secondary">Redakia</p>
              </div>
            </div>
            <Link 
              href="/" 
              className="redakia-button-secondary flex items-center space-x-2"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Retour</span>
            </Link>
          </div>

          {/* Métadonnées */}
          <div className="flex flex-wrap gap-4 text-sm text-redakia-text-secondary">
            <div className="flex items-center space-x-2">
              <Calendar className="h-4 w-4" />
              <span>Dernière mise à jour : 21 octobre 2024</span>
            </div>
            <div className="flex items-center space-x-2">
              <User className="h-4 w-4" />
              <span>Version 1.0</span>
            </div>
          </div>
        </div>

        <div className="redakia-card p-8">
          {/* Table des matières */}
          <div className="bg-redakia-bg-secondary border border-redakia-gray-200 rounded-lg p-6 mb-8">
            <h3 className="text-lg font-semibold text-redakia-text-primary mb-4">Table des matières</h3>
            <nav className="grid md:grid-cols-2 gap-2">
              <a href="#section-1" className="text-sm text-redakia-text-secondary hover:text-redakia-primary transition-colors">
                1. Objet et champ d'application
              </a>
              <a href="#section-2" className="text-sm text-redakia-text-secondary hover:text-redakia-primary transition-colors">
                2. Conditions d'accès et d'utilisation
              </a>
              <a href="#section-3" className="text-sm text-redakia-text-secondary hover:text-redakia-primary transition-colors">
                3. Protection des données et anonymisation
              </a>
              <a href="#section-4" className="text-sm text-redakia-text-secondary hover:text-redakia-primary transition-colors">
                4. Confidentialité et conformité RGPD
              </a>
              <a href="#section-5" className="text-sm text-redakia-text-secondary hover:text-redakia-primary transition-colors">
                5. Limitation de responsabilité
              </a>
              <a href="#section-6" className="text-sm text-redakia-text-secondary hover:text-redakia-primary transition-colors">
                6. Propriété intellectuelle et marques tierces
              </a>
              <a href="#section-7" className="text-sm text-redakia-text-secondary hover:text-redakia-primary transition-colors">
                7. Conditions tarifaires et d'accès
              </a>
              <a href="#section-8" className="text-sm text-redakia-text-secondary hover:text-redakia-primary transition-colors">
                8. Modifications des CGU
              </a>
              <a href="#section-9" className="text-sm text-redakia-text-secondary hover:text-redakia-primary transition-colors">
                9. Contact et support
              </a>
            </nav>
          </div>

          <div className="prose prose-lg max-w-none">
            <section id="section-1" className="mb-8">
              <h2 className="text-2xl font-semibold text-redakia-text-primary mb-4">1. Objet et champ d'application</h2>
              <p className="text-redakia-text-secondary leading-relaxed">
                Les présentes conditions générales d'utilisation (ci-après "CGU") régissent l'accès et l'utilisation de la plateforme Redakia, 
                solution logicielle d'aide à la rédaction de bilans psychologiques destinée exclusivement aux professionnels de santé mentale.
              </p>
              <p className="text-redakia-text-secondary leading-relaxed mt-4">
                L'accès et l'utilisation de la plateforme Redakia impliquent l'acceptation pleine et entière des présentes CGU. 
                En cas de désaccord avec tout ou partie de ces conditions, l'utilisateur s'interdit d'accéder à la plateforme.
              </p>
            </section>

            <section id="section-2" className="mb-8">
              <h2 className="text-2xl font-semibold text-redakia-text-primary mb-4">2. Conditions d'accès et d'utilisation</h2>
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-medium text-redakia-text-primary mb-2">2.1. Utilisation professionnelle exclusive</h3>
                  <p className="text-redakia-text-secondary leading-relaxed">
                    La plateforme Redakia est exclusivement réservée aux professionnels de santé mentale dûment diplômés et habilités 
                    à exercer des évaluations psychologiques. L'utilisateur déclare et garantit être titulaire des qualifications 
                    professionnelles requises pour l'utilisation de la plateforme.
                  </p>
                </div>
                <div>
                  <h3 className="text-lg font-medium text-redakia-text-primary mb-2">2.2. Restrictions d'usage</h3>
                  <p className="text-redakia-text-secondary leading-relaxed">
                    Il est strictement interdit d'utiliser la plateforme à des fins de formation, de simulation, d'entraînement 
                    ou d'évaluation non encadrée. L'utilisation doit exclusivement servir à la rédaction de bilans psychologiques 
                    dans le cadre d'une pratique professionnelle légale et éthique.
                  </p>
                </div>
              </div>
            </section>

            <section id="section-3" className="mb-8">
              <h2 className="text-2xl font-semibold text-redakia-text-primary mb-4">3. Protection des données et anonymisation</h2>
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-medium text-redakia-text-primary mb-2">3.1. Responsabilité de l'utilisateur</h3>
                  <p className="text-redakia-text-secondary leading-relaxed">
                    L'utilisateur reconnaît être seul responsable des données qu'il saisit dans la plateforme Redakia. 
                    Il s'engage à respecter les obligations légales et déontologiques relatives à la protection des données personnelles 
                    et au secret professionnel.
                  </p>
                </div>
                <div>
                  <h3 className="text-lg font-medium text-redakia-text-primary mb-2">3.2. Obligations d'anonymisation</h3>
                  <p className="text-redakia-text-secondary leading-relaxed mb-3">
                    L'utilisateur s'engage formellement à :
                  </p>
                  <ul className="list-disc pl-6 text-redakia-text-secondary space-y-2 mb-4">
                    <li>Anonymiser systématiquement toutes les données personnelles (noms, prénoms, adresses, coordonnées) avant saisie dans la plateforme</li>
                    <li>Ne jamais saisir de numéros de sécurité sociale, coordonnées personnelles complètes ou tout autre élément directement identifiant</li>
                    <li>Utiliser exclusivement des données pseudonymisées ou anonymisées pour ses dossiers patients</li>
                  </ul>
                </div>
                <div className="bg-redakia-error-light border border-redakia-error rounded-lg p-4">
                  <p className="text-redakia-error-dark font-medium">
                    <strong>Important :</strong> Redakia ne peut être tenu responsable en cas de non-respect de ces obligations. 
                    La responsabilité juridique du traitement des données repose exclusivement sur l'utilisateur.
                  </p>
                </div>
              </div>
            </section>

            <section id="section-4" className="mb-8">
              <h2 className="text-2xl font-semibold text-redakia-text-primary mb-4">4. Confidentialité et conformité RGPD</h2>
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-medium text-redakia-text-primary mb-2">4.1. Propriété des données</h3>
                  <p className="text-redakia-text-secondary leading-relaxed">
                    Redakia ne revendique aucune propriété intellectuelle ou matérielle sur les données saisies par l'utilisateur. 
                    L'utilisateur conserve l'entière propriété et responsabilité de ses données.
                  </p>
                </div>
                <div>
                  <h3 className="text-lg font-medium text-redakia-text-primary mb-2">4.2. Conformité RGPD</h3>
                  <p className="text-redakia-text-secondary leading-relaxed">
                    L'utilisateur s'engage à respecter intégralement le Règlement Général sur la Protection des Données (RGPD) 
                    et toutes les réglementations applicables en matière de protection des données personnelles. Il reste seul responsable 
                    du respect du secret professionnel et de la confidentialité des informations traitées.
                  </p>
                </div>
                <div className="bg-redakia-warning-light border border-redakia-warning rounded-lg p-4">
                  <p className="text-redakia-warning-dark font-medium">
                    <strong>Limitation importante :</strong> Redakia n'est pas un hébergeur de données de santé agréé HDS. 
                    L'utilisateur s'engage à utiliser la plateforme dans le strict respect de cette limitation et à ne pas y stocker 
                    de données de santé nominatives.
                  </p>
                </div>
              </div>
            </section>

            <section id="section-5" className="mb-8">
              <h2 className="text-2xl font-semibold text-redakia-text-primary mb-4">5. Limitation de responsabilité et nature des services</h2>
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-medium text-redakia-text-primary mb-2">5.1. Nature des services</h3>
                  <p className="text-redakia-text-secondary leading-relaxed">
                    Redakia fournit exclusivement des services d'aide à la rédaction. Les textes générés par la plateforme 
                    sont produits à titre d'assistance rédactionnelle et ne constituent en aucun cas :
                  </p>
                  <ul className="list-disc pl-6 text-redakia-text-secondary space-y-1 mt-2">
                    <li>Un avis médical ou psychologique</li>
                    <li>Une supervision clinique</li>
                    <li>Une validation automatique de diagnostic</li>
                    <li>Une recommandation thérapeutique</li>
                  </ul>
                </div>
                <div>
                  <h3 className="text-lg font-medium text-redakia-text-primary mb-2">5.2. Responsabilités de l'utilisateur</h3>
                  <p className="text-redakia-text-secondary leading-relaxed mb-2">
                    L'utilisateur reste seul et entièrement responsable de :
                  </p>
                  <ul className="list-disc pl-6 text-redakia-text-secondary space-y-1">
                    <li>L'interprétation clinique des résultats</li>
                    <li>L'adaptation du contenu au contexte spécifique du patient</li>
                    <li>La validation professionnelle du bilan final</li>
                    <li>La conformité aux standards déontologiques de sa profession</li>
                  </ul>
                </div>
              </div>
            </section>

            <section id="section-6" className="mb-8">
              <h2 className="text-2xl font-semibold text-redakia-text-primary mb-4">6. Propriété intellectuelle et marques tierces</h2>
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-medium text-redakia-text-primary mb-2">6.1. Marques déposées</h3>
                  <p className="text-redakia-text-secondary leading-relaxed">
                    Le WISC-V est une marque déposée de Pearson Clinical. Redakia n'est ni affilié, ni validé, ni certifié par Pearson Clinical 
                    ou toute autre entité liée au WISC-V.
                  </p>
                </div>
                <div>
                  <h3 className="text-lg font-medium text-redakia-text-primary mb-2">6.2. Limitation de la plateforme</h3>
                  <p className="text-redakia-text-secondary leading-relaxed">
                    Redakia n'intègre aucune reproduction, passation ou épreuve du WISC-V. La plateforme propose exclusivement 
                    une assistance à la rédaction de comptes rendus basée sur les scores et observations saisies manuellement 
                    par le professionnel utilisateur.
                  </p>
                </div>
                <div className="bg-redakia-info-light border border-redakia-info rounded-lg p-4">
                  <p className="text-redakia-info-dark font-medium">
                    <strong>Clarification :</strong> L'utilisation de Redakia ne dispense pas l'utilisateur de respecter les conditions 
                    d'utilisation et les droits de propriété intellectuelle des tests psychologiques utilisés dans sa pratique professionnelle.
                  </p>
                </div>
              </div>
            </section>

            <section id="section-7" className="mb-8">
              <h2 className="text-2xl font-semibold text-redakia-text-primary mb-4">7. Conditions tarifaires et d'accès</h2>
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-medium text-redakia-text-primary mb-2">7.1. Modèle d'abonnement</h3>
                  <p className="text-redakia-text-secondary leading-relaxed">
                    L'accès à certaines fonctionnalités avancées de Redakia peut être soumis à un abonnement mensuel. 
                    Les tarifs et modalités d'abonnement sont définis sur la plateforme et peuvent être modifiés selon les conditions 
                    décrites dans les présentes CGU.
                  </p>
                </div>
                <div>
                  <h3 className="text-lg font-medium text-redakia-text-primary mb-2">7.2. Modalités tarifaires</h3>
                  <p className="text-redakia-text-secondary leading-relaxed">
                    Les modalités tarifaires détaillées sont disponibles sur la page dédiée du site. 
                    L'utilisateur s'engage à consulter régulièrement ces informations pour être informé des éventuelles modifications.
                  </p>
                </div>
                <div>
                  <h3 className="text-lg font-medium text-redakia-text-primary mb-2">7.3. Résiliation</h3>
                  <p className="text-redakia-text-secondary leading-relaxed">
                    L'utilisateur peut résilier son abonnement à tout moment via son espace personnel. 
                    La résiliation prend effet à la fin de la période de facturation en cours.
                  </p>
                </div>
              </div>
            </section>

            <section id="section-8" className="mb-8">
              <h2 className="text-2xl font-semibold text-redakia-text-primary mb-4">8. Modifications des CGU</h2>
              <div className="space-y-4">
                <p className="text-redakia-text-secondary leading-relaxed">
                  Les présentes CGU sont susceptibles d'être modifiées à tout moment pour refléter l'évolution de la plateforme 
                  et des réglementations applicables.
                </p>
                <p className="text-redakia-text-secondary leading-relaxed">
                  La version en vigueur est celle accessible à l'adresse : 
                  <a href="https://redakia.com/conditions" className="text-redakia-primary hover:text-redakia-primary-dark ml-1">
                    https://redakia.com/conditions
                  </a>
                </p>
                <div className="bg-redakia-info-light border border-redakia-info rounded-lg p-4">
                  <p className="text-redakia-info-dark font-medium">
                    <strong>Notification :</strong> En cas de modification substantielle des CGU, Redakia s'efforcera d'informer 
                    les utilisateurs par email ou via la plateforme. La poursuite de l'utilisation vaut acceptation des nouvelles conditions.
                  </p>
                </div>
              </div>
            </section>

            <section id="section-9" className="mb-8">
              <h2 className="text-2xl font-semibold text-redakia-text-primary mb-4">9. Contact et support</h2>
              <div className="space-y-4">
                <p className="text-redakia-text-secondary leading-relaxed">
                  Pour toute question, demande d'assistance ou réclamation relative à la plateforme Redakia, 
                  vous pouvez nous contacter via les moyens suivants :
                </p>
                <div className="bg-redakia-bg-secondary border border-redakia-gray-200 rounded-lg p-4">
                  <p className="text-redakia-text-secondary">
                    <strong>Email :</strong> 
                    <a href="mailto:contact@redakia.com" className="text-redakia-primary hover:text-redakia-primary-dark ml-2">
                      contact@redakia.com
                    </a>
                  </p>
                  <p className="text-redakia-text-secondary mt-2">
                    <strong>Site web :</strong> 
                    <a href="https://redakia.com" className="text-redakia-primary hover:text-redakia-primary-dark ml-2">
                      https://redakia.com
                    </a>
                  </p>
                </div>
                <p className="text-redakia-text-secondary leading-relaxed text-sm">
                  Nous nous efforçons de répondre à toutes les demandes dans les meilleurs délais, 
                  généralement sous 48 heures ouvrées.
                </p>
              </div>
            </section>
          </div>

          {/* Footer de la page */}
          <div className="mt-12 pt-8 border-t border-redakia-gray-200">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
              <div className="flex items-center space-x-4">
                <Link 
                  href="/" 
                  className="text-redakia-text-secondary hover:text-redakia-primary transition-colors text-sm"
                >
                  ← Retour à l'accueil
                </Link>
                <span className="text-redakia-gray-300">|</span>
                <Link 
                  href="/auth" 
                  className="text-redakia-text-secondary hover:text-redakia-primary transition-colors text-sm"
                >
                  Connexion
                </Link>
              </div>
              <div className="text-sm text-redakia-text-secondary">
                Dernière mise à jour : 21 octobre 2024
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
