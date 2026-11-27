'use client';

import React, { useMemo } from 'react';
import {
  ArrowRight,
  Briefcase,
  Calendar,
  ChevronRight,
  Clock,
  FileCheck2,
  Heart,
  MapPin,
  MessageSquare,
  Search,
  Shield,
  TrendingUp,
  UserCheck2,
} from 'lucide-react';
import { Candidat, Candidature, Conversation, Offre, User, isJobFavorited } from '@/lib/types';

interface DashboardCandidatViewProps {
  currentUser: User | null;
  candidat: Candidat;
  candidatures: Candidature[];
  offres: Offre[];
  favorisOffresIds: string[];
  conversations: Conversation[];
  backendOnline?: boolean | null;
  onNavigateScreen: (screen: string) => void;
  onSelectOffre: (offre: Offre) => void;
  onToggleFavori: (offreId: string) => void;
  onOpenPostuler: (offre: Offre) => void;
}

export function DashboardCandidatView({
  currentUser,
  candidat,
  candidatures,
  offres,
  favorisOffresIds,
  conversations,
  onNavigateScreen,
}: DashboardCandidatViewProps) {
  const dispoState = candidat.disponibilite || 'Immédiate';

  // ── Données filtrées strictement pour le candidat connecté ──────────────
  const myCandidatures = useMemo(() => {
    const curId = currentUser?.id;
    const curEmail = currentUser?.email?.toLowerCase().trim();
    const isAmina = curEmail === 'amina@mail.example' || curId === 'u-cand-amina';

    return candidatures.filter(
      (c) =>
        c.candidat_id === candidat.id ||
        c.candidat_id === curId ||
        c.candidat?.utilisateur_id === curId ||
        (isAmina && (c.candidat_id === 'cand-amina' || c.candidat_id === 'u-cand-amina'))
    );
  }, [candidatures, candidat, currentUser]);

  const myFavorisOffres = useMemo(() => {
    return offres.filter((o) => isJobFavorited(o.id, favorisOffresIds));
  }, [offres, favorisOffresIds]);

  const myConversations = useMemo(() => {
    if (!currentUser) return [];
    const curId = currentUser.id;
    const candId = candidat.id;
    return conversations.filter(
      (c) =>
        (c.candidat_id === curId || (candId && c.candidat_id === candId)) &&
        !['conv-1', 'conv-2', 'conv-3', 'conv-4', 'conv-5'].includes(c.id)
    );
  }, [conversations, currentUser, candidat]);

  // ── Métriques clés calculées ───────────────────────────────────────────
  const totalCandidatures = myCandidatures.length;
  const enExamenCount = myCandidatures.filter(
    (c) => c.statut === 'RECUE' || c.statut === 'EN_EXAMEN'
  ).length;
  const entretiensCount = useMemo(() => {
    return myCandidatures.filter(
      (c) => c.statut === 'PRESELECTIONNEE' || c.statut === 'ENTRETIEN' || Boolean(c.date_entretien)
    ).length;
  }, [myCandidatures]);
  const accepteesCount = myCandidatures.filter((c) => c.statut === 'ACCEPTEE').length;

  const publishedJobs = useMemo(() => offres.filter((o) => o.statut === 'PUBLIEE'), [offres]);

  const unreadMessagesCount = myConversations.reduce((acc, c) => acc + (c.non_lus_candidat || 0), 0);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-8 space-y-8 font-sans">
      {/* 1. TOP HERO BANNER CANDIDAT (même style que l'Admin) */}
      <div className="relative overflow-hidden rounded-3xl border border-[#e4e8f3] bg-gradient-to-r from-[#171f33] via-[#1e2740] to-[#2b2559] p-6 sm:p-8 text-white shadow-xl">
        <div className="relative z-10 flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#a6b2cf]">
              <span className="flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-white backdrop-blur-xs">
                <Shield size={13} className="text-[#68d391]" /> Espace Candidat
              </span>
              <span>·</span>
              <span className="flex items-center gap-1.5 text-[#68d391]">
                <span className="size-2 rounded-full bg-[#68d391] animate-ping" />
                En recherche active
              </span>
            </div>

            <h1 className="mt-2 text-2xl font-black text-white sm:text-3xl">
              Bonjour, {candidat.prenom || currentUser?.prenom || 'Candidat'} 👋
            </h1>
            <p className="mt-1 text-xs text-[#b8c2db] max-w-2xl leading-relaxed">
              <strong>{candidat.titre || 'Candidat'}</strong>. Suivez vos candidatures, vos entretiens et vos
              échanges avec les entreprises depuis votre tableau de bord.
            </p>

            <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-[#b8c2db]">
              <span className="flex items-center gap-1 font-medium">
                <MapPin size={13} className="text-[#a6b2cf]" />
                {candidat.ville || 'Tunis'}, {candidat.pays || 'Tunisie'}
              </span>
              <span className="flex items-center gap-1 font-medium">
                <Clock size={13} className="text-[#a6b2cf]" />
                Disponibilité : <strong className="text-white">{dispoState}</strong>
              </span>
              <span className="flex items-center gap-1 font-medium">
                <Briefcase size={13} className="text-[#a6b2cf]" />
                Mode : <strong className="text-white">{candidat.teletravail_souhaite || 'Hybride'}</strong>
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onNavigateScreen('E1')}
              className="flex items-center gap-1.5 rounded-2xl bg-[#594be0] px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-[#594be0]/30 hover:bg-[#483ad3] transition"
            >
              <Search size={15} />
              Explorer les offres ({publishedJobs.length})
            </button>
            <button
              type="button"
              onClick={() => onNavigateScreen('E6_PROFIL')}
              className="flex items-center gap-1.5 rounded-2xl border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-bold text-white backdrop-blur-xs hover:bg-white/20 transition"
            >
              <UserCheck2 size={15} />
              Mon profil
            </button>
          </div>
        </div>

        {/* Décoration d'arrière-plan */}
        <div className="pointer-events-none absolute -right-10 -bottom-10 size-64 rounded-full bg-[#594be0]/20 blur-3xl" />
        <div className="pointer-events-none absolute left-1/3 -top-10 size-48 rounded-full bg-[#3b82f6]/15 blur-2xl" />
      </div>

      {/* 2. LES 4 GRANDS KPI (même style que l'Admin) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* KPI 1 : Candidatures */}
        <div
          onClick={() => onNavigateScreen('E5')}
          className="group cursor-pointer rounded-3xl border border-[#e8ebf3] bg-white p-5 shadow-xs transition duration-200 hover:-translate-y-1 hover:border-[#594be0] hover:shadow-lg"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#7d879d] uppercase tracking-wider">Candidatures</span>
            <div className="grid size-10 place-items-center rounded-2xl bg-[#f0efff] text-[#594be0] group-hover:scale-110 transition">
              <FileCheck2 size={20} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <div className="text-3xl font-black text-[#171f33]">{totalCandidatures}</div>
            <span className="text-[11px] font-bold text-[#594be0]">envoyée(s)</span>
          </div>
          <div className="mt-2 text-[11px] text-[#788299]">{enExamenCount} en cours d'examen</div>
          <div className="mt-3 pt-3 border-t border-[#f2f4f9] flex items-center justify-between text-[11px] font-bold text-[#594be0]">
            <span>Afficher les dossiers</span>
            <ArrowRight size={13} className="group-hover:translate-x-1 transition" />
          </div>
        </div>

        {/* KPI 2 : Entretiens */}
        <div
          onClick={() => onNavigateScreen('E_ENTRETIENS')}
          className="group cursor-pointer rounded-3xl border border-[#e8ebf3] bg-white p-5 shadow-xs transition duration-200 hover:-translate-y-1 hover:border-[#594be0] hover:shadow-lg"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#7d879d] uppercase tracking-wider">Entretiens</span>
            <div className="grid size-10 place-items-center rounded-2xl bg-[#edf9f3] text-[#279257] group-hover:scale-110 transition">
              <Calendar size={20} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <div className="text-3xl font-black text-[#171f33]">{entretiensCount}</div>
            <span className="text-[11px] font-bold text-[#279257]">convocation(s)</span>
          </div>
          <div className="mt-2 text-[11px] text-[#788299]">{accepteesCount} proposition(s) retenue(s)</div>
          <div className="mt-3 pt-3 border-t border-[#f2f4f9] flex items-center justify-between text-[11px] font-bold text-[#279257]">
            <span>Gérer les convocations</span>
            <ArrowRight size={13} className="group-hover:translate-x-1 transition" />
          </div>
        </div>

        {/* KPI 3 : Favoris */}
        <div
          onClick={() => onNavigateScreen('E_FAVORIS')}
          className="group cursor-pointer rounded-3xl border border-[#e8ebf3] bg-white p-5 shadow-xs transition duration-200 hover:-translate-y-1 hover:border-[#594be0] hover:shadow-lg"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#7d879d] uppercase tracking-wider">Offres favorites</span>
            <div className="grid size-10 place-items-center rounded-2xl bg-[#fff1f2] text-[#e11d48] group-hover:scale-110 transition">
              <Heart size={20} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <div className="text-3xl font-black text-[#171f33]">{myFavorisOffres.length}</div>
            <span className="text-[11px] font-bold text-[#e11d48]">enregistrée(s)</span>
          </div>
          <div className="mt-2 text-[11px] text-[#788299]">{publishedJobs.length} offres disponibles</div>
          <div className="mt-3 pt-3 border-t border-[#f2f4f9] flex items-center justify-between text-[11px] font-bold text-[#e11d48]">
            <span>Consulter les favoris</span>
            <ArrowRight size={13} className="group-hover:translate-x-1 transition" />
          </div>
        </div>

        {/* KPI 4 : Messagerie */}
        <div
          onClick={() => onNavigateScreen('E_MESSAGES')}
          className="group cursor-pointer rounded-3xl border border-[#e8ebf3] bg-white p-5 shadow-xs transition duration-200 hover:-translate-y-1 hover:border-[#594be0] hover:shadow-lg"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#7d879d] uppercase tracking-wider">Messagerie</span>
            <div className="grid size-10 place-items-center rounded-2xl bg-[#f5f3ff] text-[#7c3aed] group-hover:scale-110 transition">
              <MessageSquare size={20} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <div className="text-3xl font-black text-[#171f33]">{myConversations.length}</div>
            <span className="text-[11px] font-bold text-[#7c3aed]">discussion(s)</span>
          </div>
          <div className="mt-2 text-[11px] text-[#788299]">{unreadMessagesCount} message(s) non lu(s)</div>
          <div className="mt-3 pt-3 border-t border-[#f2f4f9] flex items-center justify-between text-[11px] font-bold text-[#7c3aed]">
            <span>Ouvrir la messagerie</span>
            <ArrowRight size={13} className="group-hover:translate-x-1 transition" />
          </div>
        </div>
      </div>

      {/* 3. PIPELINE D'AVANCEMENT GLOBAL DES DOSSIERS */}
      <section className="rounded-3xl border border-[#e8ebf3] bg-white p-6 sm:p-7 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-[#f0f2f7] pb-4">
          <div>
            <h2 className="text-base font-extrabold text-[#171f33] flex items-center gap-2">
              <TrendingUp size={18} className="text-[#594be0]" /> Entonnoir &amp; Pipeline de vos candidatures
            </h2>
            <p className="text-xs text-[#7d869e] mt-0.5">
              Suivez l'avancement global de vos candidatures à chaque étape du recrutement.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateScreen('E5')}
            className="text-xs font-bold text-[#594be0] hover:underline flex items-center gap-1 self-start sm:self-auto"
          >
            <span>Voir l'ensemble ({totalCandidatures})</span>
            <ChevronRight size={14} />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <button
            type="button"
            onClick={() => onNavigateScreen('E5')}
            className="rounded-2xl border border-[#e2e5ee] bg-[#fafbfc] p-4 text-left sm:text-center space-y-1 transition hover:border-[#594be0] hover:bg-white"
          >
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#8b95a8]">Étape 1 · Dépôt</div>
            <div className="text-2xl font-black text-[#171f33]">{totalCandidatures}</div>
            <div className="text-[11px] font-medium text-[#6c768c]">Candidatures transmises</div>
          </button>

          <button
            type="button"
            onClick={() => onNavigateScreen('E5')}
            className="rounded-2xl border border-[#dbeafe] bg-[#f8fbff] p-4 text-left sm:text-center space-y-1 transition hover:border-[#2563eb] hover:bg-white"
          >
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#2563eb]">Étape 2 · En examen</div>
            <div className="text-2xl font-black text-[#1e40af]">{enExamenCount}</div>
            <div className="text-[11px] font-medium text-[#2563eb]">En cours d'étude RH</div>
          </button>

          <button
            type="button"
            onClick={() => onNavigateScreen('E_ENTRETIENS')}
            className="rounded-2xl border border-[#bbf7d0] bg-[#f7fdf9] p-4 text-left sm:text-center space-y-1 transition hover:border-[#16a34a] hover:bg-white"
          >
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#16a34a]">Étape 3 · Entretien</div>
            <div className="text-2xl font-black text-[#15803d]">{entretiensCount}</div>
            <div className="text-[11px] font-medium text-[#16a34a]">Convocations reçues</div>
          </button>

          <button
            type="button"
            onClick={() => onNavigateScreen('E5')}
            className="rounded-2xl border border-[#fef08a] bg-[#fffdf0] p-4 text-left sm:text-center space-y-1 transition hover:border-[#ca8a04] hover:bg-white"
          >
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#ca8a04]">Étape 4 · Décision</div>
            <div className="text-2xl font-black text-[#854d0e]">{accepteesCount}</div>
            <div className="text-[11px] font-medium text-[#a16207]">Propositions retenues</div>
          </button>
        </div>
      </section>
    </div>
  );
}
