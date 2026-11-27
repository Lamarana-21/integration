'use client';

import React, { useId, useMemo } from 'react';
import { BarChart3, BriefcaseBusiness } from 'lucide-react';
import { Candidature, Offre } from '@/lib/types';

interface RecruitmentAnalyticsChartProps {
  candidatures: Candidature[];
  offres?: Offre[];
  mode?: 'STATUTS' | 'OFFRES';
  title?: string;
  subtitle?: string;
}

export function RecruitmentAnalyticsChart({
  candidatures,
  offres = [],
  mode = 'STATUTS',
  title,
  subtitle,
}: RecruitmentAnalyticsChartProps) {
  const uid = useId().replace(/:/g, '');
  const chartTitleId = `chart-title-${uid}`;

  // ── Mode 1 (Admin) : Diagramme en barres verticales par statut ───────────
  const statusItems = useMemo(() => {
    const total = candidatures.length;
    const base = Math.max(total, 1);

    const raw = [
      {
        label: 'Reçues',
        count: candidatures.filter((c) => c.statut === 'RECUE').length,
        from: '#6366f1',
        to: '#4f46e5',
        dot: 'bg-[#4f46e5]',
      },
      {
        label: 'En examen',
        count: candidatures.filter((c) => c.statut === 'EN_EXAMEN').length,
        from: '#38bdf8',
        to: '#0284c7',
        dot: 'bg-[#0284c7]',
      },
      {
        label: 'Présélection',
        count: candidatures.filter((c) => c.statut === 'PRESELECTIONNEE').length,
        from: '#a78bfa',
        to: '#7c3aed',
        dot: 'bg-[#7c3aed]',
      },
      {
        label: 'Entretien',
        count: candidatures.filter(
          (c) => c.statut === 'ENTRETIEN' || Boolean(c.date_entretien)
        ).length,
        from: '#fbbf24',
        to: '#d97706',
        dot: 'bg-[#d97706]',
      },
      {
        label: 'Acceptées',
        count: candidatures.filter((c) => c.statut === 'ACCEPTEE').length,
        from: '#34d399',
        to: '#059669',
        dot: 'bg-[#059669]',
      },
      {
        label: 'Refusées',
        count: candidatures.filter((c) => c.statut === 'REFUSEE').length,
        from: '#fb7185',
        to: '#e11d48',
        dot: 'bg-[#e11d48]',
      },
    ];

    return raw.map((item) => ({
      ...item,
      pct: total > 0 ? Math.round((item.count / base) * 100) : 0,
    }));
  }, [candidatures]);

  // ── Mode 2 (Recruteur) : Diagramme en barres horizontales par offre ──────
  const offerItems = useMemo(() => {
    const countsByOffre = new Map<string, number>();
    for (const c of candidatures) {
      countsByOffre.set(c.offre_id, (countsByOffre.get(c.offre_id) || 0) + 1);
    }

    const activeList = offres
      .filter((o) => !o.supprimee)
      .map((o) => ({
        id: o.id,
        titre: o.titre,
        contrat: o.type_contrat,
        statut: o.statut,
        count: countsByOffre.get(o.id) || 0,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);

    const maxOfferCount = Math.max(...activeList.map((o) => o.count), 1);
    return { list: activeList, maxOfferCount };
  }, [offres, candidatures]);

  if (mode === 'OFFRES') {
    const resolvedTitle = title || "Candidatures reçues par offre d'emploi";
    const resolvedSubtitle =
      subtitle || "Nombre réel de candidatures déposées sur chacune de vos offres";

    const barPalette = [
      'from-[#594be0] to-[#7c3aed]',
      'from-[#0284c7] to-[#38bdf8]',
      'from-[#059669] to-[#34d399]',
      'from-[#d97706] to-[#fbbf24]',
      'from-[#7c3aed] to-[#a78bfa]',
      'from-[#4f46e5] to-[#818cf8]',
    ];

    return (
      <div className="rounded-3xl border border-[#e8ebf3] bg-white p-6 shadow-xs flex flex-col justify-between">
        <div className="flex items-center justify-between gap-3 border-b border-[#f0f2f7] pb-4">
          <div>
            <h2 className="text-base font-extrabold text-[#171f33] flex items-center gap-2">
              <BriefcaseBusiness size={18} className="text-[#594be0]" aria-hidden="true" />
              <span>{resolvedTitle}</span>
            </h2>
            <p className="mt-0.5 text-xs text-[#7d869d]">{resolvedSubtitle}</p>
          </div>
          <span className="shrink-0 rounded-full bg-[#f0efff] px-3 py-1 text-xs font-extrabold text-[#594be0]">
            {candidatures.length} au total
          </span>
        </div>

        {offerItems.list.length === 0 ? (
          <div className="my-10 text-center text-xs text-[#8a93a8]">
            Aucune offre créée pour le moment. Publiez une offre pour suivre ses candidatures ici.
          </div>
        ) : (
          <dl className="my-5 space-y-4">
            {offerItems.list.map((item, idx) => {
              const widthPct =
                item.count > 0
                  ? Math.max(8, Math.round((item.count / offerItems.maxOfferCount) * 100))
                  : 0;
              const grad = barPalette[idx % barPalette.length];

              return (
                <div key={item.id} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-3 text-xs">
                    <dt className="flex items-center gap-2 min-w-0">
                      <span className="font-bold text-[#171f33] truncate">{item.titre}</span>
                      <span className="shrink-0 rounded-md bg-[#f4f6fb] px-2 py-0.5 text-[10px] font-bold text-[#647087]">
                        {item.contrat}
                      </span>
                    </dt>
                    <dd className="shrink-0 font-black text-[#171f33]">
                      {item.count}{' '}
                      <span className="text-[11px] font-medium text-[#8a93a8]">
                        candidature{item.count > 1 ? 's' : ''}
                      </span>
                    </dd>
                  </div>

                  <div className="h-3 w-full overflow-hidden rounded-full bg-[#f1f3f9]">
                    {widthPct > 0 && (
                      <div
                        style={{ width: `${widthPct}%` }}
                        className={`h-full rounded-full bg-gradient-to-r ${grad} transition-all duration-500`}
                      />
                    )}
                  </div>
                </div>
              );
            })}
          </dl>
        )}

        <div className="border-t border-[#f2f4f9] pt-3 flex items-center justify-between text-xs text-[#7d869d]">
          <span>Offres affichées : {offerItems.list.length}</span>
          <span>Données synchronisées en direct</span>
        </div>
      </div>
    );
  }

  // ── Rendu par défaut (STATUTS) : Diagramme en barres verticales simple ───
  const resolvedTitle = title || 'Répartition des candidatures par statut';
  const resolvedSubtitle =
    subtitle || 'État d’avancement réel de l’ensemble des dossiers déposés';

  const svgW = 640;
  const svgH = 230;
  const padL = 36;
  const padR = 16;
  const padT = 24;
  const padB = 34;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;
  const baseY = padT + plotH;

  const rawMax = Math.max(...statusItems.map((s) => s.count), 0);
  const yStep = rawMax <= 4 ? 1 : Math.ceil(rawMax / 4);
  const yMax = yStep * 4;
  const yTicks = [0, yStep, yStep * 2, yStep * 3, yMax];

  return (
    <div className="rounded-3xl border border-[#e8ebf3] bg-white p-6 shadow-xs">
      <div className="flex items-center justify-between gap-3 border-b border-[#f0f2f7] pb-4">
        <div>
          <h2 className="text-base font-extrabold text-[#171f33] flex items-center gap-2">
            <BarChart3 size={18} className="text-[#594be0]" aria-hidden="true" />
            <span>{resolvedTitle}</span>
          </h2>
          <p className="mt-0.5 text-xs text-[#7d869d]">{resolvedSubtitle}</p>
        </div>
        <span className="shrink-0 rounded-full bg-[#f0efff] px-3 py-1 text-xs font-extrabold text-[#594be0]">
          {candidatures.length} candidature{candidatures.length > 1 ? 's' : ''}
        </span>
      </div>

      <figure className="mt-5">
        <svg
          role="img"
          aria-labelledby={chartTitleId}
          viewBox={`0 0 ${svgW} ${svgH}`}
          className="w-full h-auto select-none"
        >
          <title id={chartTitleId}>
            {`${resolvedTitle} (${candidatures.length} candidatures au total)`}
          </title>

          <defs>
            {statusItems.map((item, idx) => (
              <linearGradient
                key={item.label}
                id={`status-bar-${uid}-${idx}`}
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop offset="0%" stopColor={item.from} />
                <stop offset="100%" stopColor={item.to} />
              </linearGradient>
            ))}
          </defs>

          {/* Grille horizontale propre + graduations entières */}
          {yTicks.map((tick) => {
            const y = baseY - (tick / yMax) * plotH;
            return (
              <g key={tick}>
                <line
                  x1={padL}
                  y1={y}
                  x2={svgW - padR}
                  y2={y}
                  stroke={tick === 0 ? '#dce2ef' : '#eff2f8'}
                  strokeWidth={1}
                  strokeDasharray={tick === 0 ? undefined : '4 4'}
                />
                <text
                  x={padL - 10}
                  y={y + 3.5}
                  textAnchor="end"
                  className="fill-[#8a93a8] text-[10px] font-bold"
                >
                  {tick}
                </text>
              </g>
            );
          })}

          {/* Barres verticales par statut */}
          {statusItems.map((item, idx) => {
            const slotW = plotW / statusItems.length;
            const cx = padL + slotW * idx + slotW / 2;
            const barW = Math.min(44, slotW * 0.5);
            const barH = item.count > 0 ? Math.max(8, (item.count / yMax) * plotH) : 3;
            const barY = baseY - barH;

            return (
              <g key={item.label}>
                {/* Fond léger de piste */}
                <rect
                  x={cx - barW / 2}
                  y={padT}
                  width={barW}
                  height={plotH}
                  rx={10}
                  fill="#f7f8fc"
                />

                {/* Barre colorée */}
                <rect
                  x={cx - barW / 2}
                  y={barY}
                  width={barW}
                  height={barH}
                  rx={10}
                  fill={item.count > 0 ? `url(#status-bar-${uid}-${idx})` : '#dfe4f0'}
                />

                {/* Nombre exact au-dessus de la barre */}
                <text
                  x={cx}
                  y={barY - 7}
                  textAnchor="middle"
                  className="fill-[#171f33] text-[11px] font-black"
                >
                  {item.count}
                </text>

                {/* Libellé du statut en bas */}
                <text
                  x={cx}
                  y={svgH - 10}
                  textAnchor="middle"
                  className="fill-[#5c657a] text-[10.5px] font-bold"
                >
                  {item.label}
                </text>
              </g>
            );
          })}
        </svg>

        <table className="sr-only">
          <caption>{resolvedTitle}</caption>
          <thead>
            <tr>
              <th scope="col">Statut</th>
              <th scope="col">Nombre de candidatures</th>
              <th scope="col">Pourcentage</th>
            </tr>
          </thead>
          <tbody>
            {statusItems.map((s) => (
              <tr key={s.label}>
                <th scope="row">{s.label}</th>
                <td>{s.count}</td>
                <td>{s.pct}%</td>
              </tr>
            ))}
          </tbody>
        </table>

        <figcaption className="mt-3 flex flex-wrap items-center justify-center gap-4 border-t border-[#f2f4f9] pt-3 text-[11px] font-semibold text-[#647087]">
          {statusItems.map((s) => (
            <span key={s.label} className="flex items-center gap-1.5">
              <span className={`size-2.5 rounded-full ${s.dot}`} aria-hidden="true" />
              <span>
                {s.label} ({s.pct}%)
              </span>
            </span>
          ))}
        </figcaption>
      </figure>
    </div>
  );
}
