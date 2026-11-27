'use client';

import React, { useId, useMemo, useState } from 'react';
import {
  BriefcaseBusiness,
  Building2,
  Calendar,
  Clock,
  FileText,
  Sparkles,
} from 'lucide-react';
import { RecruitmentAnalyticsChart } from '@/components/RecruitmentAnalyticsChart';
import { Candidature, NotificationRecord, Offre, User } from '@/lib/types';

interface DashboardRecruteurViewProps {
  offres: Offre[];
  candidatures: Candidature[];
  currentUser?: User | null;
  notifications?: NotificationRecord[];
  onOpenNewJob: () => void;
  onOpenApplicationDetail: (candidature: Candidature) => void;
  onViewAllApplications: () => void;
  onEditJob: (offre: Offre) => void;
  onCloseJob: (id: string) => void;
}

export function DashboardRecruteurView({
  offres,
  candidatures,
  currentUser,
  onOpenNewJob,
}: DashboardRecruteurViewProps) {
  const uid = useId().replace(/:/g, '');
  const donutTitleId = `donut-title-${uid}`;
  const [hoveredStatusIdx, setHoveredStatusIdx] = useState<number | null>(null);

  const currentEntId = currentUser?.entreprise_id || currentUser?.entreprise?.id;
  const currentEntNom = currentUser?.entreprise?.nom || 'Société partenaire';

  // Offres rattachées exclusivement au recruteur ou à son entreprise
  const companyJobs = useMemo(() => {
    return offres.filter((o: Offre) => {
      if (currentEntId && (o.entreprise_id === currentEntId || o.entreprise?.id === currentEntId)) return true;
      if (currentUser?.id && o.auteur_id === currentUser.id) return true;
      return false;
    });
  }, [offres, currentEntId, currentUser]);

  const companyJobIds = useMemo(() => new Set(companyJobs.map((j) => j.id)), [companyJobs]);

  const companyCandidatures = useMemo(() => {
    return candidatures.filter((c) => companyJobIds.has(c.offre_id));
  }, [candidatures, companyJobIds]);

  const activeJobs = companyJobs.filter((o: Offre) => o.statut === 'PUBLIEE' && !o.supprimee);
  const pendingApps = companyCandidatures.filter((c) => c.statut === 'RECUE');
  const interviewApps = companyCandidatures.filter(
    (c) => c.statut === 'ENTRETIEN' || Boolean(c.date_entretien)
  );
  const analyzedAppsCount = companyCandidatures.filter((c) => Boolean(c.analyse)).length;

  // Répartition réelle des statuts pour l'anneau Donut moderne
  const statusSegments = useMemo(() => {
    const total = companyCandidatures.length;
    const recueExamen = companyCandidatures.filter(
      (c) => c.statut === 'RECUE' || c.statut === 'EN_EXAMEN'
    ).length;
    const preselection = companyCandidatures.filter(
      (c) => c.statut === 'PRESELECTIONNEE'
    ).length;
    const entretien = companyCandidatures.filter((c) => c.statut === 'ENTRETIEN').length;
    const acceptee = companyCandidatures.filter((c) => c.statut === 'ACCEPTEE').length;
    const refusee = companyCandidatures.filter((c) => c.statut === 'REFUSEE').length;

    const raw = [
      { label: 'Reçue / Examen', count: recueExamen, color: '#594be0', softBg: 'bg-[#f0efff] text-[#594be0]' },
      { label: 'Présélectionnée', count: preselection, color: '#0ea5e9', softBg: 'bg-[#e0f2fe] text-[#0284c7]' },
      { label: 'Entretien', count: entretien, color: '#f59e0b', softBg: 'bg-[#fef3c7] text-[#b45309]' },
      { label: 'Acceptée', count: acceptee, color: '#10b981', softBg: 'bg-[#d1fae5] text-[#047857]' },
      { label: 'Non retenue', count: refusee, color: '#f43f5e', softBg: 'bg-[#ffe4e6] text-[#be123c]' },
    ];

    return raw.map((seg) => ({
      ...seg,
      pct: total > 0 ? Math.round((seg.count / total) * 100) : 0,
      fraction: total > 0 ? seg.count / total : 0,
    }));
  }, [companyCandidatures]);

  const preselectionRate = useMemo(() => {
    if (companyCandidatures.length === 0) return 0;
    const advanced = companyCandidatures.filter((c) =>
      ['PRESELECTIONNEE', 'ENTRETIEN', 'ACCEPTEE'].includes(c.statut)
    ).length;
    return Math.round((advanced / companyCandidatures.length) * 100);
  }, [companyCandidatures]);

  const avgScoreIA = useMemo(() => {
    const scores = companyCandidatures
      .map((c) => c.analyse?.score_correspondance)
      .filter((s): s is number => typeof s === 'number');
    if (scores.length === 0) return null;
    return Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
  }, [companyCandidatures]);

  // Géométrie de l'anneau Donut interactif
  const radius = 48;
  const circumference = 2 * Math.PI * radius;
  const activeSlicesCount = statusSegments.filter((s) => s.fraction > 0).length;
  const gapLength = activeSlicesCount > 1 ? 4 : 0;
  let cumulativeFraction = 0;

  const focusedSegment =
    hoveredStatusIdx !== null ? statusSegments[hoveredStatusIdx] : null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-8">
      {/* Top Header (E7) */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#eef1f7] pb-6 sm:flex-row sm:items-end">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-[#8a93a8] uppercase tracking-wider">
            <Building2 size={15} aria-hidden="true" /> {currentEntNom} · Espace Recrutement
          </div>
          <h1 className="mt-1 text-2xl font-black text-[#171f33] sm:text-3xl">
            Tableau de bord Recruteur
          </h1>
          <p className="mt-1 text-xs text-[#7d869d]">
            Pilotage visuel de vos offres, du pipeline de candidatures et des évaluations IA.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenNewJob}
          className="flex items-center gap-2 rounded-2xl bg-[#594be0] px-5 py-3 text-xs font-extrabold text-white shadow-md shadow-[#594be0]/20 hover:bg-[#483ad3] transition w-fit cursor-pointer"
        >
          <BriefcaseBusiness size={16} aria-hidden="true" /> Mes offres
        </button>
      </div>

      {/* 4 Metric Cards (E7) */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-3xl border border-[#e8ebf3] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-[#594be0]">
            <div className="grid size-10 place-items-center rounded-2xl bg-[#f0efff]">
              <BriefcaseBusiness size={20} aria-hidden="true" />
            </div>
            <span className="text-[11px] font-bold text-[#647087]">
              {companyJobs.length} au total
            </span>
          </div>
          <div className="mt-4 text-3xl font-black text-[#161e31]">{activeJobs.length}</div>
          <div className="text-xs font-medium text-[#7d869d]">Offres actives publiées</div>
        </div>

        <div className="rounded-3xl border border-[#e8ebf3] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-[#4085e6]">
            <div className="grid size-10 place-items-center rounded-2xl bg-[#edf4ff]">
              <FileText size={20} aria-hidden="true" />
            </div>
            <span className="text-[11px] font-bold text-[#2e9c63]">
              {analyzedAppsCount} analysée(s) IA
            </span>
          </div>
          <div className="mt-4 text-3xl font-black text-[#161e31]">
            {companyCandidatures.length}
          </div>
          <div className="text-xs font-medium text-[#7d869d]">Candidatures reçues</div>
        </div>

        <div className="rounded-3xl border border-[#e8ebf3] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-[#c4871d]">
            <div className="grid size-10 place-items-center rounded-2xl bg-[#fff8eb]">
              <Clock size={20} aria-hidden="true" />
            </div>
            <span className="rounded-full bg-[#fff1db] px-2 py-0.5 text-[10px] font-bold text-[#b87610]">
              Priorité
            </span>
          </div>
          <div className="mt-4 text-3xl font-black text-[#161e31]">{pendingApps.length}</div>
          <div className="text-xs font-medium text-[#7d869d]">À traiter (statut Reçue)</div>
        </div>

        <div className="rounded-3xl border border-[#e8ebf3] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-[#2e9c63]">
            <div className="grid size-10 place-items-center rounded-2xl bg-[#ebf9f1]">
              <Calendar size={20} aria-hidden="true" />
            </div>
            <span className="text-[11px] font-bold text-[#594be0]">Planifiés</span>
          </div>
          <div className="mt-4 text-3xl font-black text-[#161e31]">{interviewApps.length}</div>
          <div className="text-xs font-medium text-[#7d869d]">Entretiens prévus</div>
        </div>
      </div>

      {/* Section Diagrammes Modernes */}
      <div className="mt-8 grid gap-6 xl:grid-cols-[1.38fr_0.62fr]">
        {/* Diagramme simple par offre d'emploi */}
        <RecruitmentAnalyticsChart
          mode="OFFRES"
          candidatures={companyCandidatures}
          offres={companyJobs}
          title="Candidatures reçues par offre d'emploi"
          subtitle={`Volume réel de candidatures déposées sur les offres de ${currentEntNom}`}
        />

        {/* Anneau Donut Moderne & Interactif des Statuts */}
        <div className="relative overflow-hidden rounded-3xl border border-[#e6eaf4] bg-white p-6 shadow-xs flex flex-col justify-between">
          <div className="flex items-start justify-between gap-2 border-b border-[#f0f2f8] pb-4">
            <div>
              <h2 className="text-base font-extrabold text-[#171f33]">
                Synthèse des décisions
              </h2>
              <p className="mt-0.5 text-[11px] font-medium text-[#7d869d]">
                Survolez un segment pour isoler son poids
              </p>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#f0efff] px-2.5 py-1 text-[10px] font-extrabold text-[#594be0]">
              <Sparkles size={11} aria-hidden="true" /> {preselectionRate}% qualifiés
            </span>
          </div>

          <div className="my-5 flex flex-col items-center gap-5">
            {/* Anneau SVG avec segments espacés et centre dynamique */}
            <div className="relative grid size-44 shrink-0 place-items-center">
              <svg
                role="img"
                aria-labelledby={donutTitleId}
                viewBox="0 0 128 128"
                className="size-44 -rotate-90 overflow-visible"
              >
                <title id={donutTitleId}>
                  {`Répartition des ${companyCandidatures.length} candidatures par statut`}
                </title>

                {/* Piste circulaire douce */}
                <circle
                  cx="64"
                  cy="64"
                  r={radius}
                  fill="none"
                  stroke="#eef1f8"
                  strokeWidth="13"
                />

                {companyCandidatures.length > 0 &&
                  statusSegments.map((seg, idx) => {
                    if (seg.fraction <= 0) return null;
                    const rawArc = seg.fraction * circumference;
                    const visibleArc = Math.max(2, rawArc - gapLength);
                    const offset = -cumulativeFraction * circumference;
                    cumulativeFraction += seg.fraction;
                    const isHovered = hoveredStatusIdx === idx;

                    return (
                      <circle
                        key={seg.label}
                        cx="64"
                        cy="64"
                        r={radius}
                        fill="none"
                        stroke={seg.color}
                        strokeWidth={isHovered ? 16 : 13}
                        strokeDasharray={`${visibleArc} ${circumference - visibleArc}`}
                        strokeDashoffset={offset}
                        strokeLinecap="round"
                        className="cursor-pointer transition-all duration-200"
                        style={{
                          filter: isHovered
                            ? `drop-shadow(0 4px 8px ${seg.color}55)`
                            : 'none',
                        }}
                        onMouseEnter={() => setHoveredStatusIdx(idx)}
                        onMouseLeave={() => setHoveredStatusIdx(null)}
                      />
                    );
                  })}
              </svg>

              {/* Médaillon central interactif */}
              <div className="pointer-events-none absolute grid size-26 place-items-center rounded-full bg-white shadow-sm border border-[#eef1f8] text-center px-2">
                <div>
                  <div className="text-2xl font-black text-[#171f33] leading-none">
                    {focusedSegment ? focusedSegment.count : companyCandidatures.length}
                  </div>
                  <div className="mt-1 text-[10px] font-extrabold uppercase tracking-wider text-[#7d869d] truncate max-w-[84px]">
                    {focusedSegment ? `${focusedSegment.pct}%` : 'Dossiers'}
                  </div>
                </div>
              </div>
            </div>

            {/* Cartes légendes interactives */}
            <dl className="w-full space-y-2 text-xs">
              {statusSegments.map((seg, idx) => {
                const isHovered = hoveredStatusIdx === idx;
                return (
                  <div
                    key={seg.label}
                    onMouseEnter={() => setHoveredStatusIdx(idx)}
                    onMouseLeave={() => setHoveredStatusIdx(null)}
                    className={`flex items-center justify-between rounded-xl px-3 py-1.5 transition cursor-pointer ${
                      isHovered
                        ? 'bg-[#f6f7fc] ring-1 ring-[#dfe4f2]'
                        : 'bg-[#fbfcfe] hover:bg-[#f6f7fc]'
                    }`}
                  >
                    <dt className="flex items-center gap-2 font-semibold text-[#334155]">
                      <span
                        className="size-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: seg.color }}
                        aria-hidden="true"
                      />
                      <span>{seg.label}</span>
                    </dt>
                    <dd className="flex items-center gap-2">
                      <span className="font-black text-[#171f33]">{seg.count}</span>
                      <span
                        className={`rounded-md px-1.5 py-0.5 text-[10px] font-extrabold ${seg.softBg}`}
                      >
                        {seg.pct}%
                      </span>
                    </dd>
                  </div>
                );
              })}
            </dl>
          </div>
        </div>
      </div>

      {/* Bottom KPI Indicators (E7) */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#fafbfc] border border-[#e8ebf3] p-4 text-xs font-bold text-[#5c657a]">
        <div>
          Indicateurs réels : Taux de présélection :{' '}
          <span className="text-[#2b965f]">{preselectionRate} %</span> · Adéquation IA moyenne :{' '}
          <span className="text-[#594be0]">
            {avgScoreIA !== null ? `${avgScoreIA} %` : 'Non évaluée'}
          </span>
        </div>
        <div className="text-[11px] text-[#8a93a8]">
          Conforme au Règlement Intérieur &amp; RM8 (aucune décision automatique par l'IA)
        </div>
      </div>
    </div>
  );
}
