import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface SavedAccount {
  id: string;
  email: string;
  displayName: string;
  avatarUrl?: string;
  organizationName: string;
  organizationShortName: string;
  primaryColor: string;
  accessToken: string;
  refreshToken: string;
  roles: string[];
  addedAt: string;
}

interface AccountState {
  accounts: SavedAccount[];
  activeAccountId: string | null;
  addOrUpdateAccount: (account: Omit<SavedAccount, 'addedAt'>) => void;
  removeAccount: (id: string) => void;
  setActiveAccount: (id: string) => void;
  getActiveAccount: () => SavedAccount | null;
}

export const useAccountStore = create<AccountState>()(
  persist(
    (set, get) => ({
      accounts: [],
      activeAccountId: null,

      addOrUpdateAccount: (account) =>
        set((state) => {
          const existing = state.accounts.findIndex((a) => a.id === account.id);
          if (existing >= 0) {
            const updated = [...state.accounts];
            updated[existing] = { ...account, addedAt: state.accounts[existing].addedAt };
            return { accounts: updated };
          }
          return {
            accounts: [
              ...state.accounts,
              { ...account, addedAt: new Date().toISOString() },
            ],
            activeAccountId: state.activeAccountId ?? account.id,
          };
        }),

      removeAccount: (id) =>
        set((state) => {
          const remaining = state.accounts.filter((a) => a.id !== id);
          return {
            accounts: remaining,
            activeAccountId:
              state.activeAccountId === id
                ? remaining[0]?.id ?? null
                : state.activeAccountId,
          };
        }),

      setActiveAccount: (id) => set({ activeAccountId: id }),

      getActiveAccount: () => {
        const { accounts, activeAccountId } = get();
        return accounts.find((a) => a.id === activeAccountId) ?? null;
      },
    }),
    {
      name: 'florilan-accounts',
      // Only persist account list + active id, not derived state
      partialize: (state) => ({
        accounts: state.accounts,
        activeAccountId: state.activeAccountId,
      }),
    }
  )
);
