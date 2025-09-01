import { z } from 'zod';

// Process data structure
export const ProcessSchema = z.object({
  id: z.string(),
  name: z.string().min(1, "Process name is required"),
  arrivalTime: z.number().min(0, "Arrival time must be non-negative"),
  burstTime: z.number().min(1, "Burst time must be positive"),
  priority: z.number().min(0, "Priority must be non-negative"),
});

export type Process = z.infer<typeof ProcessSchema>;

// Gantt chart entry
export interface GanttEntry {
  processId: string;
  processName: string;
  startTime: number;
  endTime: number;
  isContextSwitch?: boolean;
  isIdle?: boolean;
}

// Process execution result
export interface ProcessResult {
  process: Process;
  completionTime: number;
  turnaroundTime: number;
  waitingTime: number;
  responseTime: number;
}

// Scheduling result
export interface SchedulingResult {
  ganttChart: GanttEntry[];
  processResults: ProcessResult[];
  averageTurnaroundTime: number;
  averageWaitingTime: number;
  averageResponseTime: number;
  totalTime: number;
  contextSwitches: number;
}

// Scheduling algorithms
export const SchedulingAlgorithm = {
  FCFS: 'FCFS',
  SJF: 'SJF',
  SRTF: 'SRTF',
  PRIORITY_NON_PREEMPTIVE: 'PRIORITY_NON_PREEMPTIVE',
  PRIORITY_PREEMPTIVE: 'PRIORITY_PREEMPTIVE',
  ROUND_ROBIN: 'ROUND_ROBIN',
} as const;

export type SchedulingAlgorithm = typeof SchedulingAlgorithm[keyof typeof SchedulingAlgorithm];

// Algorithm configuration
export interface AlgorithmConfig {
  algorithm: SchedulingAlgorithm;
  timeQuantum?: number; // for Round Robin
  contextSwitchTime?: number; // optional context switch overhead
}

// Form validation schemas
export const ProcessFormSchema = z.object({
  name: z.string().min(1, "Process name is required"),
  arrivalTime: z.coerce.number().min(0, "Arrival time must be non-negative"),
  burstTime: z.coerce.number().min(1, "Burst time must be positive"),
  priority: z.coerce.number().min(0, "Priority must be non-negative"),
});

export const AlgorithmConfigSchema = z.object({
  algorithm: z.enum([
    SchedulingAlgorithm.FCFS,
    SchedulingAlgorithm.SJF,
    SchedulingAlgorithm.SRTF,
    SchedulingAlgorithm.PRIORITY_NON_PREEMPTIVE,
    SchedulingAlgorithm.PRIORITY_PREEMPTIVE,
    SchedulingAlgorithm.ROUND_ROBIN,
  ]),
  timeQuantum: z.coerce.number().min(1).optional(),
  contextSwitchTime: z.coerce.number().min(0).default(0),
});

export type ProcessFormData = z.infer<typeof ProcessFormSchema>;
export type AlgorithmConfigData = z.infer<typeof AlgorithmConfigSchema>;
