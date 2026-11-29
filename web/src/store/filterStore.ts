import { create } from 'zustand';

interface FilterState {
  district: string;
  start: string;
  end: string;
  minDate: string;
  maxDate: string;
  initialized: boolean;
  setDistrict: (district: string) => void;
  setDateRange: (start: string, end: string) => void;
  initBounds: (minDate: string, maxDate: string) => void;
  resetFilters: () => void;
}

export const useFilterStore = create<FilterState>((set, get) => ({
  district: 'All Districts',
  start: '',
  end: '',
  minDate: '',
  maxDate: '',
  initialized: false,
  setDistrict: (district) => set({ district }),
  setDateRange: (start, end) => set({ start, end }),
  initBounds: (minDate, maxDate) => {
    const state = get();
    if (!state.initialized) {
      set({
        minDate,
        maxDate,
        start: minDate,
        end: maxDate,
        initialized: true,
      });
    } else {
      set({ minDate, maxDate });
    }
  },
  resetFilters: () => {
    const { minDate, maxDate } = get();
    set({
      district: 'All Districts',
      start: minDate,
      end: maxDate,
    });
  },
}));
