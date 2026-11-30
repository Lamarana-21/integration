'use client';

import React from 'react';
import {
  Bell,
  BriefcaseBusiness,
  Building2,
  Calendar,
  FileText,
  Heart,
  LayoutDashboard,
  MessageSquare,
  Search,
  ShieldCheck,
  Sliders,
  UserCheck2,
  Users,
} from 'lucide-react';
import { RoleName } from '@/lib/types';

interface SidebarProps {
  currentRole: RoleName;
  activeScreen: string;
  onNavigate: (screen: string) => void;
  favorisCount?: number;
  unreadMessagesCount?: number;
  offresCount?: number;
  entretiensCount?: number;
  isOpenMobile?: boolean;
  onCloseMobile?: () => void;
}

const itemsByRole: Record<RoleName, { label: string; screen: string; icon: React.ElementType; badgeKey?: 'favoris' | 'messages' | 'offres' | 'entretiens' }[]> = {
  VISITEUR: [
    { label: 'Explorer les offres', screen: 'E1', icon: Search, badgeKey: 'offres' },
    { label: 'Entreprises', screen: 'E11', icon: Building2 },
  ],
  CANDIDAT: [
    { label: 'Tableau de bord', screen: 'E_CANDIDAT_DASHBOARD', icon: LayoutDashboard },
    { label: 'Explorer les offres', screen: 'E1', icon: Search, badgeKey: 'offres' },
    { label: 'Offres favorites', screen: 'E_FAVORIS', icon: Heart, badgeKey: 'favoris' },
    { label: 'Mes candidatures', screen: 'E5', icon: FileText },
    { label: 'Entretiens & Convocations', screen: 'E_ENTRETIENS', icon: Calendar, badgeKey: 'entretiens' },
    { label: 'Messagerie', screen: 'E_MESSAGES', icon: MessageSquare, badgeKey: 'messages' },
    { label: 'Mon profil', screen: 'E6_PROFIL', icon: UserCheck2 },
    { label: 'Mes CV', screen: 'E6_CV', icon: FileText },
    { label: 'Entreprises', screen: 'E11', icon: Building2 },
    { label: 'Paramètres', screen: 'E_SETTINGS', icon: Sliders },
  ],
  RECRUTEUR: [
    { label: 'Tableau de bord', screen: 'E7', icon: LayoutDashboard },
    { label: 'Mes offres', screen: 'E8', icon: BriefcaseBusiness, badgeKey: 'offres' },
    { label: 'Candidatures et analyse IA', screen: 'E9', icon: Users },
    { label: 'Mes entretiens', screen: 'E_RECRUTEUR_ENTRETIENS', icon: Calendar, badgeKey: 'entretiens' },
    { label: 'Messagerie', screen: 'E_MESSAGES', icon: MessageSquare, badgeKey: 'messages' },
    { label: 'Mon profil', screen: 'E_RECRUTEUR_PROFIL', icon: UserCheck2 },
    { label: 'Paramètres', screen: 'E_SETTINGS', icon: Sliders },
  ],
  ADMIN: [
    { label: 'Tableau de bord', screen: 'E_ADMIN_DASHBOARD', icon: LayoutDashboard },
    { label: "Offres d'emploi", screen: 'E1', icon: BriefcaseBusiness, badgeKey: 'offres' },
    { label: 'Toutes les candidatures', screen: 'E9', icon: FileText },
    { label: 'Entreprises', screen: 'E14', icon: Building2 },
    { label: 'Utilisateurs', screen: 'E12', icon: Users },
    { label: 'Rôles et permissions', screen: 'E13', icon: ShieldCheck },
    { label: 'Notifications', screen: 'E15', icon: Bell },
    { label: 'Mon profil', screen: 'E_ADMIN_PROFIL', icon: UserCheck2 },
    { label: 'Paramètres', screen: 'E_SETTINGS', icon: Sliders },
  ],
};

export function Sidebar({
  currentRole,
  activeScreen,
  onNavigate,
  favorisCount = 0,
  unreadMessagesCount = 0,
  offresCount = 0,
  entretiensCount = 0,
  isOpenMobile = false,
  onCloseMobile,
}: SidebarProps) {
  const handleItemClick = (screen: string) => {
    onNavigate(screen);
    if (onCloseMobile) {
      onCloseMobile();
    }
  };

  const navContent = (
    <div className="flex min-h-full flex-col p-4">
      <div className="mb-2 px-3 text-[10px] font-bold uppercase tracking-widest text-[#9aa2b5]">
        Navigation
      </div>
      <nav className="space-y-1">
        {itemsByRole[currentRole].map(({ label, screen, icon: Icon, badgeKey }) => {
          const selected =
            activeScreen === screen ||
            (screen === 'E6_PROFIL' && (activeScreen === 'E6' || activeScreen === 'E6_PROFIL')) ||
            (screen === 'E1' && activeScreen === 'E3') ||
            (screen === 'E9' && activeScreen === 'E10');

          const badgeValue =
            badgeKey === 'favoris'
              ? favorisCount
              : badgeKey === 'messages'
              ? unreadMessagesCount
              : badgeKey === 'offres'
              ? offresCount
              : badgeKey === 'entretiens'
              ? entretiensCount
              : 0;

          return (
            <button
              key={screen}
              onClick={() => handleItemClick(screen)}
              className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-xs font-semibold transition ${
                selected
                  ? 'bg-[#efedff] text-[#5547d7]'
                  : 'text-[#687188] hover:bg-[#f6f7fb] hover:text-[#242b3c]'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon size={16} />
                <span>{label}</span>
              </div>
              {badgeValue > 0 && (
                <span
                  className={`grid h-5 min-w-5 place-items-center rounded-full px-1.5 text-[10px] font-black ${
                    badgeKey === 'favoris'
                      ? 'bg-[#ffe4e6] text-[#e11d48]'
                      : badgeKey === 'offres'
                      ? 'bg-[#edeaff] text-[#5547d7]'
                      : badgeKey === 'entretiens'
                      ? 'bg-[#dcfce7] text-[#15803d]'
                      : 'bg-[#594be0] text-white'
                  }`}
                >
                  {badgeValue}
                </span>
              )}
            </button>
          );
        })}
      </nav>
    </div>
  );

  return (
    <>
      {/* Sidebar Desktop fixe */}
      <aside className="fixed inset-y-0 left-0 top-16 z-30 hidden w-64 h-[calc(100vh-4rem)] overflow-y-auto border-r border-[#e8ebf3] bg-white lg:block select-none">
        {navContent}
      </aside>

      {/* Drawer Mobile plein écran / glissant avec fondu d'arrière-plan */}
      {isOpenMobile && (
        <div className="fixed inset-0 z-50 lg:hidden">
          {/* Overlay sombre avec clic pour fermer */}
          <div
            onClick={onCloseMobile}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
          />

          {/* Panneau latéral mobile */}
          <aside className="fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] bg-white shadow-2xl flex flex-col animate-in slide-in-from-left duration-250 border-r border-[#e8ebf3]">
            <div className="h-16 flex items-center justify-between px-5 border-b border-[#f0f2f8]">
              <div className="flex items-center gap-2.5">
                <div className="grid size-8 place-items-center rounded-lg bg-gradient-to-br from-[#6253e8] to-[#4838d2] text-white shadow-sm">
                  <span className="text-xs font-black">T</span>
                </div>
                <span className="font-extrabold text-sm text-[#161d2d]">Menu Talenta</span>
              </div>
              <button
                type="button"
                onClick={onCloseMobile}
                className="grid size-8 place-items-center rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
              >
                ✕
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">
              {navContent}
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
