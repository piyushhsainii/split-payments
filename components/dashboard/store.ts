import { create } from 'zustand';

export type ViewType = 
  | 'overview' 
  | 'groups' 
  | 'expenses'
  | 'balance-engine'
  | 'settlements'
  | 'live-transaction'
  | 'payouts'
  | 'analytics'
  | 'activity'
  | 'edge-cases'
  | 'settings';

interface DashboardState {
  currentView: ViewType;
  setView: (view: ViewType) => void;
  isSidebarCollapsed: boolean;
  setSidebarCollapsed: (collapsed: boolean) => void;
}

export const useDashboardStore = create<DashboardState>((set) => ({
  currentView: 'overview',
  setView: (view) => set({ currentView: view }),
  isSidebarCollapsed: false,
  setSidebarCollapsed: (collapsed) => set({ isSidebarCollapsed: collapsed }),
}));
