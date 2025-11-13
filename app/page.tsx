"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase/browser";
import { Loader2, Eye, EyeOff, FileText, Brain, ArrowRight, Clock, CheckCircle, Shield } from "lucide-react";
import Link from "next/link";
import Logo from "@/components/Logo";

export default function Home() {
  const [activeTab, setActiveTab] = useState<"login" | "signup">("login");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        setError(error.message);
        setLoading(false);
        return;
      }

      if (data.user) {
        setSuccess("Connexion réussie !");
        // Rediriger vers /app après un court délai
        setTimeout(() => {
          window.location.replace("/app");
        }, 1000);
      }
    } catch (err) {
      setError("Une erreur s'est produite");
      setLoading(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
      });

      if (error) {
        setError(error.message);
        setLoading(false);
        return;
      }

      if (data.user) {
        setSuccess("Compte créé ! Vérifiez votre email pour confirmer votre compte.");
        setLoading(false); // Arrêter le spinner du bouton
        // Ne pas rediriger automatiquement, laisser l'utilisateur cliquer sur le lien email
      }
    } catch (err) {
      setError("Une erreur s'est produite");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-redakia-bg-primary">

      {/* Section principale */}
      <main className="max-w-7xl mx-auto px-8 py-16">
        <div className="grid lg:grid-cols-2 gap-20 items-center min-h-[calc(100vh-300px)]">
          {/* Colonne gauche - Présentation */}
          <div className="space-y-12 flex flex-col justify-center">
                   <div className="space-y-10">
                     <div className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-green-500/10 to-emerald-500/10 rounded-full text-green-700 font-semibold text-sm border border-green-500/20 shadow-sm">
                       <span className="w-2 h-2 bg-green-500 rounded-full mr-3 animate-pulse"></span>
                       Maintenant en ligne sur redakia.com
                     </div>
                     
                     <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-redakia-text-primary leading-tight tracking-tight">
                       Rédaction de bilans psychologiques
                       <span className="block text-transparent bg-clip-text bg-gradient-to-r from-redakia-primary to-blue-600 flex items-center justify-center lg:justify-start">
                         assistée par l'IA
                         <div className="relative ml-2">
                           {/* Étoile IA stylisée à 4 branches avec effet sparkle */}
                           <svg className="w-5 h-5 sm:w-6 sm:h-6 text-redakia-primary" viewBox="0 0 24 24" fill="currentColor">
                             <path d="M12 1l2.5 5.5L20 8l-4.5 3.5L17 19l-5-3l-5 3l1.5-6.5L4 8l5.5-.5L12 1z"/>
                           </svg>
                           {/* Petites étoiles décoratives pour l'effet sparkle */}
                           <div className="absolute -top-1 -right-1 w-1.5 h-1.5 sm:w-2 sm:h-2 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full opacity-90"></div>
                           <div className="absolute -bottom-1 -left-1 w-1 h-1 sm:w-1.5 sm:h-1.5 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full opacity-70"></div>
                           <div className="absolute top-1 -right-2 w-0.5 h-0.5 sm:w-1 sm:h-1 bg-gradient-to-br from-cyan-400 to-blue-500 rounded-full opacity-80"></div>
                         </div>
                       </span>
        </h1>
                     
                     {/* Partenariat Mistral */}
                     <div className="flex items-center gap-2 sm:gap-3 mb-4 sm:mb-6">
                       <div className="flex items-center gap-1.5 sm:gap-2 bg-white/80 backdrop-blur-sm rounded-xl px-3 py-1.5 sm:px-4 sm:py-2 border border-gray-200/50 shadow-sm">
                         <div className="flex items-center justify-center" style={{ width: '32px', height: '32px' }}>
                           <svg className="w-8 h-8 sm:w-10 sm:h-10" viewBox="0 0 600 600" fill="none" preserveAspectRatio="xMidYMid meet" style={{ display: 'block' }}>
                             <path fill="#FFFFFF" opacity="1.000000" stroke="none" d="M392.000000,601.000000 C261.333344,601.000000 131.166672,601.000000 1.000000,601.000000 C1.000000,401.000000 1.000000,201.000000 1.000000,1.000000 C201.000000,1.000000 401.000000,1.000000 601.000000,1.000000 C601.000000,201.000000 601.000000,401.000000 601.000000,601.000000 C531.500000,601.000000 462.000000,601.000000 392.000000,601.000000 M108.498283,110.143677 C108.402184,110.436142 108.306076,110.728607 108.091011,111.948547 C108.159676,136.637787 108.228340,161.327042 108.109665,186.934036 C108.134377,212.297684 108.159088,237.661316 108.040939,263.491364 C108.040939,263.491364 108.200478,263.952301 108.090034,264.889526 C108.158470,289.597809 108.226906,314.306061 108.104820,339.932709 C108.028320,364.623169 107.951813,389.313629 107.572983,414.135437 C107.290604,414.412048 107.301735,414.680969 107.587738,415.307098 C107.587738,415.307098 107.643150,415.668304 106.753067,415.611572 C81.644760,415.611572 56.536449,415.611572 31.284710,415.611572 C31.284710,441.280243 31.284710,466.501373 31.284710,491.677673 C108.451393,491.677673 185.333389,491.677673 262.397217,491.677673 C262.397217,472.034576 262.427582,452.711609 262.378784,433.388885 C262.364105,427.578369 262.129120,421.768402 262.921478,415.799042 C278.176147,415.735291 293.430908,415.613220 308.685486,415.627991 C319.125916,415.638092 329.566101,415.838806 339.614441,416.826874 C339.614441,441.758240 339.614441,466.689636 339.614441,491.712036 C416.948212,491.712036 493.835846,491.712036 570.638489,491.712036 C570.638489,466.208832 570.638489,440.993500 570.638489,415.690002 C544.955566,415.690002 519.631775,415.690002 494.352509,415.322754 C494.352509,415.322754 494.329193,414.953552 494.571442,414.715332 C494.396423,414.477478 494.221436,414.239655 493.884216,413.076233 C493.874634,409.430176 493.869904,405.784058 493.854706,402.138031 C493.767029,381.098236 493.676849,360.058472 493.780792,338.098450 C493.721832,313.062469 493.662872,288.026459 493.822723,262.080139 C493.798248,237.397247 493.773773,212.714340 493.951660,187.339172 C493.876556,186.869522 493.801453,186.399872 493.831879,185.007980 C493.787079,160.346283 493.742279,135.684601 493.807892,110.543022 C493.636688,110.179733 493.360748,110.062241 492.057556,110.030838 C467.032196,110.030838 442.006836,110.030838 416.771332,110.030838 C416.771332,135.766281 416.771332,160.843994 415.881561,186.130005 C390.649231,186.130005 365.416870,186.130005 339.595490,186.130005 C339.595490,188.962311 339.601379,190.913834 339.594635,192.865341 C339.514221,216.151199 339.431915,239.437042 338.498352,262.788239 C313.363312,262.758636 288.228302,262.729004 262.971802,262.337097 C262.838593,262.100433 262.639984,261.950256 262.309906,260.967438 C262.309906,236.228912 262.309906,211.490387 262.309906,186.286499 C252.702316,186.286499 243.902206,186.323441 235.102509,186.278564 C218.451889,186.193665 201.801529,186.061768 185.189651,185.019165 C185.189651,160.107254 185.189651,135.195358 185.189651,110.164421 C159.301773,110.164421 134.160110,110.164421 108.498283,110.143677 z"/>
                             <path fill="#FF8205" opacity="1.000000" stroke="none" d="M493.603912,262.990479 C493.662872,288.026459 493.721832,313.062469 493.243164,338.559784 C467.327393,339.083191 441.949219,339.145264 416.131561,339.182861 C390.444397,339.119873 365.196716,339.081329 339.483582,339.041565 C313.343475,339.046661 287.668823,339.052948 261.523560,339.074921 C235.816223,339.117676 210.579498,339.144745 184.854767,339.124207 C159.009613,339.055847 133.652481,339.035095 108.295341,339.014343 C108.226906,314.306061 108.158470,289.597809 108.322472,264.323853 C108.748070,263.561890 108.885696,263.332306 109.437744,263.041626 C160.635513,262.982452 211.363358,262.951111 262.353333,262.917480 C262.774750,262.843262 262.934021,262.771301 263.093262,262.699371 C288.228302,262.729004 313.363312,262.758636 339.439087,262.832733 C391.454529,262.914978 442.529236,262.952698 493.603912,262.990479 z"/>
                             <path fill="#E10500" opacity="1.000000" stroke="none" d="M494.308014,415.690002 C519.631775,415.690002 544.955566,415.690002 570.638489,415.690002 C570.638489,440.993500 570.638489,466.208832 570.638489,491.712036 C493.835846,491.712036 416.948212,491.712036 339.614441,491.712036 C339.614441,466.689636 339.614441,441.758240 339.787231,416.405396 C339.960022,415.983948 339.961365,416.039093 340.403870,415.859680 C365.826904,415.696960 390.807434,415.713654 416.261566,415.821808 C442.592804,415.838806 468.450409,415.764404 494.308014,415.690002 z"/>
                             <path fill="#E10500" opacity="1.000000" stroke="none" d="M261.995056,415.958191 C262.129120,421.768402 262.364105,427.578369 262.378784,433.388885 C262.427582,452.711609 262.397217,472.034576 262.397217,491.677673 C185.333389,491.677673 108.451393,491.677673 31.284710,491.677673 C31.284710,466.501373 31.284710,441.280243 31.284710,415.611572 C56.536449,415.611572 81.644760,415.611572 107.678131,415.733673 C125.580307,415.883179 142.557510,415.956024 159.534485,415.919067 C168.179626,415.900238 176.824326,415.683990 185.908691,415.569458 C208.280319,415.592987 230.212509,415.586426 252.144562,415.634125 C255.442841,415.641296 258.740540,415.902069 262.041138,416.017029 C262.043762,415.988464 261.995056,415.958191 261.995056,415.958191 z"/>
                             <path fill="#FFAF00" opacity="1.000000" stroke="none" d="M262.091187,262.919739 C211.363358,262.951111 160.635513,262.982452 109.242554,263.018616 C108.577431,263.023407 108.183800,263.024963 108.183800,263.024963 C108.159088,237.661316 108.134377,212.297684 108.651642,186.476364 C134.512772,185.995590 159.831924,185.972504 185.151062,185.949402 C201.801529,186.061768 218.451889,186.193665 235.102509,186.278564 C243.902206,186.323441 252.702316,186.286499 262.309906,186.286499 C262.309906,211.490387 262.309906,236.228912 262.215790,261.669922 C262.111542,262.554871 262.101379,262.737305 262.091187,262.919739 z"/>
                             <path fill="#FFAF00" opacity="1.000000" stroke="none" d="M493.713318,262.535278 C442.529236,262.952698 391.454529,262.914978 339.864990,262.800049 C339.431915,239.437042 339.514221,216.151199 339.594635,192.865341 C339.601379,190.913834 339.595490,188.962311 339.595490,186.130005 C365.416870,186.130005 390.649231,186.130005 416.810669,186.054672 C442.793091,185.999557 467.846375,186.019775 492.944092,186.317078 C493.242096,187.073257 493.495728,187.552353 493.749329,188.031448 C493.773773,212.714340 493.798248,237.397247 493.713318,262.535278 z"/>
                             <path fill="#FA500F" opacity="1.000000" stroke="none" d="M261.994202,339.059235 C287.668823,339.052948 313.343475,339.046661 339.366943,339.493530 C339.666992,358.521393 339.579285,377.096130 339.589813,395.670807 C339.593658,402.460297 339.830688,409.249664 339.961365,416.039093 C339.961365,416.039093 339.960022,415.983948 339.983215,415.969147 C329.566101,415.838806 319.125916,415.638092 308.685486,415.627991 C293.430908,415.613220 278.176147,415.735291 262.458252,415.878601 C261.995056,415.958191 262.043762,415.988464 262.095490,415.546570 C262.197510,405.162598 262.312134,395.220276 262.283173,385.278381 C262.238312,369.871857 262.095490,354.465607 261.994202,339.059235 z"/>
                             <path fill="#FA500F" opacity="1.000000" stroke="none" d="M494.330261,415.506378 C468.450409,415.764404 442.592804,415.838806 416.477234,415.434998 C416.354523,414.315063 416.607910,413.673431 416.607971,413.031769 C416.610107,388.423615 416.589050,363.815491 416.571075,339.207336 C441.949219,339.145264 467.327393,339.083191 493.146545,339.019897 C493.676849,360.058472 493.767029,381.098236 493.854706,402.138031 C493.869904,405.784058 493.874634,409.430176 493.918457,413.811890 C494.078217,414.682892 494.203705,414.818237 494.329193,414.953552 C494.329193,414.953552 494.352509,415.322754 494.330261,415.506378 z"/>
                             <path fill="#FA500F" opacity="1.000000" stroke="none" d="M185.469223,415.557007 C176.824326,415.683990 168.179626,415.900238 159.534485,415.919067 C142.557510,415.956024 125.580307,415.883179 108.123169,415.762024 C107.643150,415.668304 107.587738,415.307098 107.779663,414.923340 C107.939507,414.361115 107.907410,414.182617 107.875305,414.004089 C107.951813,389.313629 108.028320,364.623169 108.200081,339.473511 C133.652481,339.035095 159.009613,339.055847 184.818604,339.578735 C185.336716,365.239594 185.402969,390.398285 185.469223,415.557007 z"/>
                             <path fill="#FFD800" opacity="1.000000" stroke="none" d="M492.899658,186.039978 C467.846375,186.019775 442.793091,185.999557 417.255554,185.950531 C416.771332,160.843994 416.771332,135.766281 416.771332,110.030838 C442.006836,110.030838 467.032196,110.030838 492.592590,110.285904 C493.255310,110.775253 493.445251,110.935898 493.697449,111.022911 C493.742279,135.684601 493.787079,160.346283 493.570618,185.482758 C493.309387,185.957520 492.899658,186.039993 492.899658,186.039978 z"/>
                             <path fill="#FFD800" opacity="1.000000" stroke="none" d="M185.170349,185.484283 C159.831924,185.972504 134.512772,185.995590 108.745316,186.017487 C108.228340,161.327042 108.159676,136.637787 108.328735,111.388611 C108.775887,110.647240 108.926559,110.425827 109.018463,110.164421 C134.160110,110.164421 159.301773,110.164421 185.189651,110.164421 C185.189651,135.195358 185.189651,160.107254 185.170349,185.484283 z"/>
                             <path fill="#F4BB3E" opacity="1.000000" stroke="none" d="M492.944092,186.317078 C492.899658,186.039993 493.309387,185.957520 493.517883,185.943878 C493.801453,186.399872 493.876556,186.869522 493.850494,187.685303 C493.495728,187.552353 493.242096,187.073257 492.944092,186.317078 z"/>
                             <path fill="#FFDF9C" opacity="1.000000" stroke="none" d="M262.353333,262.917480 C262.101379,262.737305 262.111542,262.554871 262.248840,262.129517 C262.639984,261.950256 262.838593,262.100433 263.032532,262.518250 C262.934021,262.771301 262.774750,262.843262 262.353333,262.917480 z"/>
                             <path fill="#F47B4D" opacity="1.000000" stroke="none" d="M108.112366,263.258179 C108.183800,263.024963 108.577431,263.023407 108.772614,263.046417 C108.885696,263.332306 108.748070,263.561890 108.377693,263.855255 C108.200478,263.952301 108.040939,263.491364 108.112366,263.258179 z"/>
                             <path fill="#F9DA2F" opacity="1.000000" stroke="none" d="M493.752686,110.782967 C493.445251,110.935898 493.255310,110.775253 493.053864,110.365753 C493.360748,110.062241 493.636688,110.179733 493.752686,110.782967 z"/>
                             <path fill="#FBF7EA" opacity="1.000000" stroke="none" d="M107.724144,414.069763 C107.907410,414.182617 107.939507,414.361115 107.788986,414.740906 C107.301735,414.680969 107.290604,414.412048 107.724144,414.069763 z"/>
                             <path fill="#FBF7EA" opacity="1.000000" stroke="none" d="M494.450317,414.834442 C494.203705,414.818237 494.078217,414.682892 493.999573,414.274658 C494.221436,414.239655 494.396423,414.477478 494.450317,414.834442 z"/>
                             <path fill="#F9DA2F" opacity="1.000000" stroke="none" d="M108.758377,110.154053 C108.926559,110.425827 108.775887,110.647240 108.388214,110.924866 C108.306076,110.728607 108.402184,110.436142 108.758377,110.154053 z"/>
                             <path fill="#FFFFFF" opacity="1.000000" stroke="none" d="M185.908691,415.569458 C185.402969,390.398285 185.336716,365.239594 185.306610,339.626343 C210.579498,339.144745 235.816223,339.117676 261.523560,339.074921 C262.095490,354.465607 262.238312,369.871857 262.283173,385.278381 C262.312134,395.220276 262.197510,405.162598 262.092865,415.575134 C258.740540,415.902069 255.442841,415.641296 252.144562,415.634125 C230.212509,415.586426 208.280319,415.592987 185.908691,415.569458 z"/>
                             <path fill="#FFFFFF" opacity="1.000000" stroke="none" d="M416.131561,339.182861 C416.589050,363.815491 416.610107,388.423615 416.607971,413.031769 C416.607910,413.673431 416.354523,414.315063 416.003601,415.343567 C390.807434,415.713654 365.826904,415.696960 340.403870,415.859680 C339.830688,409.249664 339.593658,402.460297 339.589813,395.670807 C339.579285,377.096130 339.666992,358.521393 339.832458,339.494751 C365.196716,339.081329 390.444397,339.119873 416.131561,339.182861 z"/>
                           </svg>
                         </div>
                         <div className="text-xs sm:text-sm text-gray-700">
                           <span className="font-medium">Propulsé par</span>
                           <span className="ml-1 font-semibold text-gray-800">Mistral AI</span>
                         </div>
                       </div>
                       <div className="text-xs text-gray-500 flex items-center gap-1">
                         <sup className="text-redakia-primary">*</sup> Intelligence Artificielle
                         <span className="text-xs">française</span>
                         <svg className="w-2.5 h-1.5 sm:w-3 sm:h-2 ml-1" viewBox="0 0 12 8" fill="none">
                           <rect x="0" y="0" width="4" height="8" fill="#002395"/>
                           <rect x="4" y="0" width="4" height="8" fill="#FFFFFF"/>
                           <rect x="8" y="0" width="4" height="8" fill="#ED2939"/>
                         </svg>
                       </div>
                     </div>
                     
                     <p className="text-base sm:text-lg text-redakia-text-secondary leading-relaxed max-w-xl">
                       <strong className="text-redakia-primary">Redakia</strong> est un outil d'assistance à la rédaction de bilans psychologiques conçu par et pour les psychologues.
                       <br />
                       Gagnez du temps sur la rédaction pour le consacrer à ce qui compte vraiment : vos patients.
                     </p>
                   </div>

                   {/* Avantages professionnels */}
                   <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 py-4 sm:py-6">
                     <div className="group bg-white/60 backdrop-blur-sm rounded-2xl p-4 sm:p-5 text-center border border-gray-200/50 hover:border-redakia-primary/30 hover:bg-white/80 hover:shadow-md transition-all duration-300 h-28 sm:h-32 flex flex-col justify-center">
                       <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-redakia-primary/15 to-redakia-primary/25 rounded-xl flex items-center justify-center mx-auto mb-2 sm:mb-3 group-hover:scale-110 transition-transform duration-300">
                         <Clock className="h-4 w-4 sm:h-5 sm:w-5 text-redakia-primary" />
                       </div>
                       <div className="text-sm font-semibold text-gray-800 leading-tight mb-1">Gain de temps</div>
                       <div className="text-xs text-gray-600 leading-tight">3x plus rapide</div>
                     </div>
                     <div className="group bg-white/60 backdrop-blur-sm rounded-2xl p-4 sm:p-5 text-center border border-gray-200/50 hover:border-green-500/30 hover:bg-white/80 hover:shadow-md transition-all duration-300 h-28 sm:h-32 flex flex-col justify-center">
                       <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-green-500/15 to-green-500/25 rounded-xl flex items-center justify-center mx-auto mb-2 sm:mb-3 group-hover:scale-110 transition-transform duration-300">
                         <CheckCircle className="h-4 w-4 sm:h-5 sm:w-5 text-green-600" />
                       </div>
                       <div className="text-sm font-semibold text-gray-800 leading-tight mb-1">Par des psychologues</div>
                       <div className="text-xs text-gray-600 leading-tight">Pour les psychologues</div>
                     </div>
                     <div className="group bg-white/60 backdrop-blur-sm rounded-2xl p-4 sm:p-5 text-center border border-gray-200/50 hover:border-blue-500/30 hover:bg-white/80 hover:shadow-md transition-all duration-300 h-28 sm:h-32 flex flex-col justify-center">
                       <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-blue-500/15 to-blue-500/25 rounded-xl flex items-center justify-center mx-auto mb-2 sm:mb-3 group-hover:scale-110 transition-transform duration-300">
                         <Shield className="h-4 w-4 sm:h-5 sm:w-5 text-blue-600" />
                       </div>
                       <div className="text-sm font-semibold text-gray-800 leading-tight mb-1">Personnalisation</div>
                       <div className="text-xs text-gray-600 leading-tight">À votre style</div>
                     </div>
                   </div>

          </div>

          {/* Colonne droite - Formulaire d'authentification */}
          <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-6 sm:p-12 flex flex-col justify-center shadow-2xl border border-white/20">
            <div className="text-center mb-8">
              <h3 className="text-2xl font-semibold text-redakia-text-primary mb-2">
                Accédez à votre espace
              </h3>
              <p className="text-redakia-text-secondary">
                Connectez-vous ou créez votre compte pour commencer
              </p>
            </div>

                   {/* Navigation par onglets */}
                   <div className="flex bg-gradient-to-r from-gray-100 to-gray-50 rounded-2xl p-1.5 mb-8 shadow-inner">
                     <button
                       onClick={() => setActiveTab("login")}
                       className={`flex-1 py-3 px-6 text-sm font-semibold rounded-xl transition-all duration-300 ${
                         activeTab === "login"
                           ? "bg-white text-redakia-primary shadow-lg transform scale-105"
                           : "text-gray-600 hover:text-gray-800 hover:bg-white/50"
                       }`}
                     >
                       Connexion
                     </button>
                     <button
                       onClick={() => setActiveTab("signup")}
                       className={`flex-1 py-3 px-6 text-sm font-semibold rounded-xl transition-all duration-300 ${
                         activeTab === "signup"
                           ? "bg-white text-redakia-primary shadow-lg transform scale-105"
                           : "text-gray-600 hover:text-gray-800 hover:bg-white/50"
                       }`}
                     >
                       Inscription
                     </button>
                   </div>

            {/* Formulaire */}
            <form onSubmit={activeTab === "login" ? handleLogin : handleSignup} className="space-y-4">
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-redakia-text-secondary mb-1">
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="redakia-input"
                  placeholder="votre@email.com"
                />
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-medium text-redakia-text-secondary mb-1">
                  Mot de passe
                </label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="redakia-input pr-12"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-redakia-gray-400 hover:text-redakia-gray-600"
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="bg-redakia-error-light border border-redakia-error text-redakia-error px-4 py-3 rounded-xl text-sm">
                  {error}
                </div>
              )}

              {success && (
                <div className="bg-redakia-success-light border border-redakia-success text-redakia-success px-4 py-3 rounded-xl text-sm">
                  {success}
                </div>
              )}

                     <button
                       type="submit"
                       disabled={loading}
                       className="group w-full bg-gradient-to-r from-redakia-primary to-blue-600 text-white font-bold py-4 px-6 rounded-2xl shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center justify-center space-x-3"
                     >
                       {loading && <Loader2 className="h-5 w-5 animate-spin" />}
                       <span className="text-lg">
                         {loading 
                           ? (activeTab === "login" ? "Connexion..." : "Création...")
                           : (activeTab === "login" ? "Se connecter" : "Créer un compte")
                         }
                       </span>
                     </button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-sm text-redakia-text-secondary">
                En créant un compte, vous acceptez nos{" "}
                <Link href="/conditions" className="text-redakia-primary hover:text-redakia-primary-dark">
                  conditions d'utilisation
                </Link>
        </p>
      </div>
          </div>
        </div>

    </main>

      {/* Footer compact */}
      <footer className="bg-redakia-bg-secondary border-t border-redakia-gray-200 mt-8">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <div className="flex items-center space-x-4">
              <Logo variant="icon" size="sm" />
              <span className="text-sm text-redakia-text-secondary">© 2024 Redakia. Tous droits réservés.</span>
            </div>
            <div className="flex items-center space-x-6">
              <Link href="/conditions" className="text-xs text-redakia-text-secondary hover:text-redakia-primary transition-colors">
                Conditions
              </Link>
              <Link href="/privacy" className="text-xs text-redakia-text-secondary hover:text-redakia-primary transition-colors">
                Confidentialité
              </Link>
              <Link href="/contact" className="text-xs text-redakia-text-secondary hover:text-redakia-primary transition-colors">
                Contact
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}