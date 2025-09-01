import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Process, SchedulingResult, AlgorithmConfig } from '../types/scheduling';
import { SchedulingAlgorithm } from '../types/scheduling';

interface SchedulingStore {
  // Processes
  processes: Process[];
  addProcess: (process: Process) => void;
  removeProcess: (id: string) => void;
  updateProcess: (id: string, process: Partial<Process>) => void;
  clearProcesses: () => void;
  
  // Algorithm configuration
  algorithmConfig: AlgorithmConfig;
  setAlgorithmConfig: (config: AlgorithmConfig) => void;
  
  // Scheduling result
  result: SchedulingResult | null;
  setResult: (result: SchedulingResult | null) => void;
  
  // UI state
  isSimulating: boolean;
  setIsSimulating: (simulating: boolean) => void;
  
  // Animation state
  currentTime: number;
  setCurrentTime: (time: number | ((prev: number) => number)) => void;
  isAnimating: boolean;
  setIsAnimating: (animating: boolean) => void;
  animationSpeed: number;
  setAnimationSpeed: (speed: number) => void;
}

export const useSchedulingStore = create<SchedulingStore>()(
  persist(
    (set) => ({
      // Initial state
      processes: [
        { id: '1', name: 'P1', arrivalTime: 0, burstTime: 5, priority: 2 },
        { id: '2', name: 'P2', arrivalTime: 1, burstTime: 3, priority: 1 },
        { id: '3', name: 'P3', arrivalTime: 2, burstTime: 8, priority: 3 },
        { id: '4', name: 'P4', arrivalTime: 3, burstTime: 6, priority: 2 },
      ],
      
      algorithmConfig: {
        algorithm: SchedulingAlgorithm.FCFS,
        timeQuantum: 4,
        contextSwitchTime: 0,
      },
      
      result: null,
      isSimulating: false,
      currentTime: 0,
      isAnimating: false,
      animationSpeed: 1,
      
      // Actions
      addProcess: (process) =>
        set((state) => ({
          processes: [...state.processes, process],
        })),
      
      removeProcess: (id) =>
        set((state) => ({
          processes: state.processes.filter((p) => p.id !== id),
        })),
      
      updateProcess: (id, updates) =>
        set((state) => ({
          processes: state.processes.map((p) =>
            p.id === id ? { ...p, ...updates } : p
          ),
        })),
      
      clearProcesses: () =>
        set({ processes: [] }),
      
      setAlgorithmConfig: (config) =>
        set({ algorithmConfig: config }),
      
      setResult: (result) =>
        set({ result }),
      
      setIsSimulating: (simulating) =>
        set({ isSimulating: simulating }),
      
      setCurrentTime: (time) =>
        set((state) => ({
          currentTime: typeof time === 'function' ? time(state.currentTime) : time,
        })),
      
      setIsAnimating: (animating) =>
        set({ isAnimating: animating }),
      
      setAnimationSpeed: (speed) =>
        set({ animationSpeed: speed }),
    }),
    {
      name: 'cpu-scheduling-store',
      partialize: (state) => ({
        processes: state.processes,
        algorithmConfig: state.algorithmConfig,
        animationSpeed: state.animationSpeed,
      }),
    }
  )
);
