import type { Process, GanttEntry, ProcessResult, SchedulingResult, AlgorithmConfig } from '../types/scheduling';
import { SchedulingAlgorithm } from '../types/scheduling';

// Helper function to create an idle entry
const createIdleEntry = (startTime: number, endTime: number): GanttEntry => ({
  processId: 'idle',
  processName: 'IDLE',
  startTime,
  endTime,
  isIdle: true,
});

// Helper function to create a context switch entry
const createContextSwitchEntry = (time: number, duration: number): GanttEntry => ({
  processId: 'context-switch',
  processName: 'CS',
  startTime: time,
  endTime: time + duration,
  isContextSwitch: true,
});

// Helper function to sort processes by tie-breaking rules
const sortProcesses = (processes: Process[]): Process[] => {
  return [...processes].sort((a, b) => {
    // First by arrival time
    if (a.arrivalTime !== b.arrivalTime) {
      return a.arrivalTime - b.arrivalTime;
    }
    // Then by process ID (natural ordering)
    return a.id.localeCompare(b.id);
  });
};

// First Come First Served (FCFS)
export const fcfs = (processes: Process[], config: AlgorithmConfig): SchedulingResult => {
  const sortedProcesses = sortProcesses(processes);
  const ganttChart: GanttEntry[] = [];
  const processResults: ProcessResult[] = [];
  let currentTime = 0;
  let contextSwitches = 0;
  
  for (let i = 0; i < sortedProcesses.length; i++) {
    const process = sortedProcesses[i];
    
    // Handle idle time
    if (currentTime < process.arrivalTime) {
      ganttChart.push(createIdleEntry(currentTime, process.arrivalTime));
      currentTime = process.arrivalTime;
    }
    
    // Add context switch if not the first process
    if (i > 0 && config.contextSwitchTime! > 0) {
      ganttChart.push(createContextSwitchEntry(currentTime, config.contextSwitchTime!));
      currentTime += config.contextSwitchTime!;
      contextSwitches++;
    }
    
    const startTime = currentTime;
    const endTime = currentTime + process.burstTime;
    
    ganttChart.push({
      processId: process.id,
      processName: process.name,
      startTime,
      endTime,
    });
    
    currentTime = endTime;
    
    const completionTime = currentTime;
    const turnaroundTime = completionTime - process.arrivalTime;
    const waitingTime = turnaroundTime - process.burstTime;
    const responseTime = startTime - process.arrivalTime;
    
    processResults.push({
      process,
      completionTime,
      turnaroundTime,
      waitingTime,
      responseTime,
    });
  }
  
  // Calculate averages
  const avgTurnaround = processResults.reduce((sum, result) => sum + result.turnaroundTime, 0) / processResults.length;
  const avgWaiting = processResults.reduce((sum, result) => sum + result.waitingTime, 0) / processResults.length;
  const avgResponse = processResults.reduce((sum, result) => sum + result.responseTime, 0) / processResults.length;
  
  return {
    ganttChart,
    processResults,
    averageTurnaroundTime: avgTurnaround,
    averageWaitingTime: avgWaiting,
    averageResponseTime: avgResponse,
    totalTime: currentTime,
    contextSwitches,
  };
};

// Shortest Job First (Non-preemptive)
export const sjf = (processes: Process[], config: AlgorithmConfig): SchedulingResult => {
  const ganttChart: GanttEntry[] = [];
  const processResults: ProcessResult[] = [];
  const readyQueue: Process[] = [];
  const remainingProcesses = [...processes];
  let currentTime = 0;
  let contextSwitches = 0;
  let lastProcessId: string | null = null;
  
  while (remainingProcesses.length > 0 || readyQueue.length > 0) {
    // Add newly arrived processes to ready queue
    const arrivedProcesses = remainingProcesses.filter(p => p.arrivalTime <= currentTime);
    arrivedProcesses.forEach(p => {
      readyQueue.push(p);
      remainingProcesses.splice(remainingProcesses.indexOf(p), 1);
    });
    
    if (readyQueue.length === 0) {
      // Find next arrival time
      const nextArrival = Math.min(...remainingProcesses.map(p => p.arrivalTime));
      ganttChart.push(createIdleEntry(currentTime, nextArrival));
      currentTime = nextArrival;
      continue;
    }
    
    // Sort ready queue by burst time, then by arrival time, then by process ID
    readyQueue.sort((a, b) => {
      if (a.burstTime !== b.burstTime) return a.burstTime - b.burstTime;
      if (a.arrivalTime !== b.arrivalTime) return a.arrivalTime - b.arrivalTime;
      return a.id.localeCompare(b.id);
    });
    
    const process = readyQueue.shift()!;
    
    // Add context switch if switching to different process
    if (lastProcessId && lastProcessId !== process.id && config.contextSwitchTime! > 0) {
      ganttChart.push(createContextSwitchEntry(currentTime, config.contextSwitchTime!));
      currentTime += config.contextSwitchTime!;
      contextSwitches++;
    }
    
    const startTime = currentTime;
    const endTime = currentTime + process.burstTime;
    
    ganttChart.push({
      processId: process.id,
      processName: process.name,
      startTime,
      endTime,
    });
    
    currentTime = endTime;
    lastProcessId = process.id;
    
    const completionTime = currentTime;
    const turnaroundTime = completionTime - process.arrivalTime;
    const waitingTime = turnaroundTime - process.burstTime;
    const responseTime = startTime - process.arrivalTime;
    
    processResults.push({
      process,
      completionTime,
      turnaroundTime,
      waitingTime,
      responseTime,
    });
  }
  
  const avgTurnaround = processResults.reduce((sum, result) => sum + result.turnaroundTime, 0) / processResults.length;
  const avgWaiting = processResults.reduce((sum, result) => sum + result.waitingTime, 0) / processResults.length;
  const avgResponse = processResults.reduce((sum, result) => sum + result.responseTime, 0) / processResults.length;
  
  return {
    ganttChart,
    processResults,
    averageTurnaroundTime: avgTurnaround,
    averageWaitingTime: avgWaiting,
    averageResponseTime: avgResponse,
    totalTime: currentTime,
    contextSwitches,
  };
};

// Shortest Remaining Time First (Preemptive SJF)
export const srtf = (processes: Process[], _config: AlgorithmConfig): SchedulingResult => {
  const ganttChart: GanttEntry[] = [];
  const processResults: ProcessResult[] = [];
  const readyQueue: { process: Process; remainingTime: number; responseTime?: number }[] = [];
  const remainingProcesses = [...processes];
  let currentTime = 0;
  let contextSwitches = 0;
  let currentProcess: { process: Process; remainingTime: number; responseTime?: number } | null = null;
  
  while (remainingProcesses.length > 0 || readyQueue.length > 0 || currentProcess) {
    // Add newly arrived processes to ready queue
    const arrivedProcesses = remainingProcesses.filter(p => p.arrivalTime <= currentTime);
    arrivedProcesses.forEach(p => {
      readyQueue.push({ process: p, remainingTime: p.burstTime });
      remainingProcesses.splice(remainingProcesses.indexOf(p), 1);
    });
    
    // Check for preemption
    if (currentProcess && readyQueue.length > 0) {
      readyQueue.sort((a, b) => {
        if (a.remainingTime !== b.remainingTime) return a.remainingTime - b.remainingTime;
        if (a.process.arrivalTime !== b.process.arrivalTime) return a.process.arrivalTime - b.process.arrivalTime;
        return a.process.id.localeCompare(b.process.id);
      });
      
      const shortestJob = readyQueue[0];
      if (shortestJob.remainingTime < currentProcess.remainingTime ||
          (shortestJob.remainingTime === currentProcess.remainingTime && 
           shortestJob.process.arrivalTime < currentProcess.process.arrivalTime) ||
          (shortestJob.remainingTime === currentProcess.remainingTime && 
           shortestJob.process.arrivalTime === currentProcess.process.arrivalTime &&
           shortestJob.process.id < currentProcess.process.id)) {
        // Preempt current process
        readyQueue.push(currentProcess);
        currentProcess = readyQueue.shift()!;
        contextSwitches++;
      }
    }
    
    // If no current process, get one from ready queue
    if (!currentProcess && readyQueue.length > 0) {
      readyQueue.sort((a, b) => {
        if (a.remainingTime !== b.remainingTime) return a.remainingTime - b.remainingTime;
        if (a.process.arrivalTime !== b.process.arrivalTime) return a.process.arrivalTime - b.process.arrivalTime;
        return a.process.id.localeCompare(b.process.id);
      });
      currentProcess = readyQueue.shift()!;
    }
    
    if (!currentProcess) {
      // Find next arrival time
      const nextArrival = Math.min(...remainingProcesses.map(p => p.arrivalTime));
      ganttChart.push(createIdleEntry(currentTime, nextArrival));
      currentTime = nextArrival;
      continue;
    }
    
    // Set response time if first time running
    if (currentProcess.responseTime === undefined) {
      currentProcess.responseTime = currentTime - currentProcess.process.arrivalTime;
    }
    
    // Find next event time (arrival or completion)
    const nextArrivalTime = remainingProcesses.length > 0 
      ? Math.min(...remainingProcesses.map(p => p.arrivalTime))
      : Infinity;
    const completionTime = currentTime + currentProcess.remainingTime;
    const nextEventTime = Math.min(nextArrivalTime, completionTime);
    
    const executionTime = nextEventTime - currentTime;
    
    ganttChart.push({
      processId: currentProcess.process.id,
      processName: currentProcess.process.name,
      startTime: currentTime,
      endTime: nextEventTime,
    });
    
    currentProcess.remainingTime -= executionTime;
    currentTime = nextEventTime;
    
    if (currentProcess.remainingTime === 0) {
      // Process completed
      const completionTime = currentTime;
      const turnaroundTime = completionTime - currentProcess.process.arrivalTime;
      const waitingTime = turnaroundTime - currentProcess.process.burstTime;
      const responseTime = currentProcess.responseTime!;
      
      processResults.push({
        process: currentProcess.process,
        completionTime,
        turnaroundTime,
        waitingTime,
        responseTime,
      });
      
      currentProcess = null;
    }
  }
  
  const avgTurnaround = processResults.reduce((sum, result) => sum + result.turnaroundTime, 0) / processResults.length;
  const avgWaiting = processResults.reduce((sum, result) => sum + result.waitingTime, 0) / processResults.length;
  const avgResponse = processResults.reduce((sum, result) => sum + result.responseTime, 0) / processResults.length;
  
  return {
    ganttChart,
    processResults,
    averageTurnaroundTime: avgTurnaround,
    averageWaitingTime: avgWaiting,
    averageResponseTime: avgResponse,
    totalTime: currentTime,
    contextSwitches,
  };
};

// Priority Scheduling (Non-preemptive)
export const priorityNonPreemptive = (processes: Process[], config: AlgorithmConfig): SchedulingResult => {
  const ganttChart: GanttEntry[] = [];
  const processResults: ProcessResult[] = [];
  const readyQueue: Process[] = [];
  const remainingProcesses = [...processes];
  let currentTime = 0;
  let contextSwitches = 0;
  let lastProcessId: string | null = null;
  
  while (remainingProcesses.length > 0 || readyQueue.length > 0) {
    // Add newly arrived processes to ready queue
    const arrivedProcesses = remainingProcesses.filter(p => p.arrivalTime <= currentTime);
    arrivedProcesses.forEach(p => {
      readyQueue.push(p);
      remainingProcesses.splice(remainingProcesses.indexOf(p), 1);
    });
    
    if (readyQueue.length === 0) {
      // Find next arrival time
      const nextArrival = Math.min(...remainingProcesses.map(p => p.arrivalTime));
      ganttChart.push(createIdleEntry(currentTime, nextArrival));
      currentTime = nextArrival;
      continue;
    }
    
    // Sort ready queue by priority (lower number = higher priority), then arrival time, then process ID
    readyQueue.sort((a, b) => {
      if (a.priority !== b.priority) return a.priority - b.priority;
      if (a.arrivalTime !== b.arrivalTime) return a.arrivalTime - b.arrivalTime;
      return a.id.localeCompare(b.id);
    });
    
    const process = readyQueue.shift()!;
    
    // Add context switch if switching to different process
    if (lastProcessId && lastProcessId !== process.id && config.contextSwitchTime! > 0) {
      ganttChart.push(createContextSwitchEntry(currentTime, config.contextSwitchTime!));
      currentTime += config.contextSwitchTime!;
      contextSwitches++;
    }
    
    const startTime = currentTime;
    const endTime = currentTime + process.burstTime;
    
    ganttChart.push({
      processId: process.id,
      processName: process.name,
      startTime,
      endTime,
    });
    
    currentTime = endTime;
    lastProcessId = process.id;
    
    const completionTime = currentTime;
    const turnaroundTime = completionTime - process.arrivalTime;
    const waitingTime = turnaroundTime - process.burstTime;
    const responseTime = startTime - process.arrivalTime;
    
    processResults.push({
      process,
      completionTime,
      turnaroundTime,
      waitingTime,
      responseTime,
    });
  }
  
  const avgTurnaround = processResults.reduce((sum, result) => sum + result.turnaroundTime, 0) / processResults.length;
  const avgWaiting = processResults.reduce((sum, result) => sum + result.waitingTime, 0) / processResults.length;
  const avgResponse = processResults.reduce((sum, result) => sum + result.responseTime, 0) / processResults.length;
  
  return {
    ganttChart,
    processResults,
    averageTurnaroundTime: avgTurnaround,
    averageWaitingTime: avgWaiting,
    averageResponseTime: avgResponse,
    totalTime: currentTime,
    contextSwitches,
  };
};

// Priority Scheduling (Preemptive)
export const priorityPreemptive = (processes: Process[], _config: AlgorithmConfig): SchedulingResult => {
  const ganttChart: GanttEntry[] = [];
  const processResults: ProcessResult[] = [];
  const readyQueue: { process: Process; remainingTime: number; responseTime?: number }[] = [];
  const remainingProcesses = [...processes];
  let currentTime = 0;
  let contextSwitches = 0;
  let currentProcess: { process: Process; remainingTime: number; responseTime?: number } | null = null;
  
  while (remainingProcesses.length > 0 || readyQueue.length > 0 || currentProcess) {
    // Add newly arrived processes to ready queue
    const arrivedProcesses = remainingProcesses.filter(p => p.arrivalTime <= currentTime);
    arrivedProcesses.forEach(p => {
      readyQueue.push({ process: p, remainingTime: p.burstTime });
      remainingProcesses.splice(remainingProcesses.indexOf(p), 1);
    });
    
    // Check for preemption
    if (currentProcess && readyQueue.length > 0) {
      readyQueue.sort((a, b) => {
        if (a.process.priority !== b.process.priority) return a.process.priority - b.process.priority;
        if (a.process.arrivalTime !== b.process.arrivalTime) return a.process.arrivalTime - b.process.arrivalTime;
        return a.process.id.localeCompare(b.process.id);
      });
      
      const highestPriorityJob = readyQueue[0];
      if (highestPriorityJob.process.priority < currentProcess.process.priority ||
          (highestPriorityJob.process.priority === currentProcess.process.priority && 
           highestPriorityJob.process.arrivalTime < currentProcess.process.arrivalTime) ||
          (highestPriorityJob.process.priority === currentProcess.process.priority && 
           highestPriorityJob.process.arrivalTime === currentProcess.process.arrivalTime &&
           highestPriorityJob.process.id < currentProcess.process.id)) {
        // Preempt current process
        readyQueue.push(currentProcess);
        currentProcess = readyQueue.shift()!;
        contextSwitches++;
      }
    }
    
    // If no current process, get one from ready queue
    if (!currentProcess && readyQueue.length > 0) {
      readyQueue.sort((a, b) => {
        if (a.process.priority !== b.process.priority) return a.process.priority - b.process.priority;
        if (a.process.arrivalTime !== b.process.arrivalTime) return a.process.arrivalTime - b.process.arrivalTime;
        return a.process.id.localeCompare(b.process.id);
      });
      currentProcess = readyQueue.shift()!;
    }
    
    if (!currentProcess) {
      // Find next arrival time
      const nextArrival = Math.min(...remainingProcesses.map(p => p.arrivalTime));
      ganttChart.push(createIdleEntry(currentTime, nextArrival));
      currentTime = nextArrival;
      continue;
    }
    
    // Set response time if first time running
    if (currentProcess.responseTime === undefined) {
      currentProcess.responseTime = currentTime - currentProcess.process.arrivalTime;
    }
    
    // Find next event time (arrival or completion)
    const nextArrivalTime = remainingProcesses.length > 0 
      ? Math.min(...remainingProcesses.map(p => p.arrivalTime))
      : Infinity;
    const completionTime = currentTime + currentProcess.remainingTime;
    const nextEventTime = Math.min(nextArrivalTime, completionTime);
    
    const executionTime = nextEventTime - currentTime;
    
    ganttChart.push({
      processId: currentProcess.process.id,
      processName: currentProcess.process.name,
      startTime: currentTime,
      endTime: nextEventTime,
    });
    
    currentProcess.remainingTime -= executionTime;
    currentTime = nextEventTime;
    
    if (currentProcess.remainingTime === 0) {
      // Process completed
      const completionTime = currentTime;
      const turnaroundTime = completionTime - currentProcess.process.arrivalTime;
      const waitingTime = turnaroundTime - currentProcess.process.burstTime;
      const responseTime = currentProcess.responseTime!;
      
      processResults.push({
        process: currentProcess.process,
        completionTime,
        turnaroundTime,
        waitingTime,
        responseTime,
      });
      
      currentProcess = null;
    }
  }
  
  const avgTurnaround = processResults.reduce((sum, result) => sum + result.turnaroundTime, 0) / processResults.length;
  const avgWaiting = processResults.reduce((sum, result) => sum + result.waitingTime, 0) / processResults.length;
  const avgResponse = processResults.reduce((sum, result) => sum + result.responseTime, 0) / processResults.length;
  
  return {
    ganttChart,
    processResults,
    averageTurnaroundTime: avgTurnaround,
    averageWaitingTime: avgWaiting,
    averageResponseTime: avgResponse,
    totalTime: currentTime,
    contextSwitches,
  };
};

// Round Robin
export const roundRobin = (processes: Process[], config: AlgorithmConfig): SchedulingResult => {
  const timeQuantum = config.timeQuantum || 4;
  const ganttChart: GanttEntry[] = [];
  const processResults: ProcessResult[] = [];
  const readyQueue: { process: Process; remainingTime: number; responseTime?: number }[] = [];
  const remainingProcesses = sortProcesses(processes);
  let currentTime = 0;
  let contextSwitches = 0;
  
  // Add initial processes that arrive at time 0
  const initialProcesses = remainingProcesses.filter(p => p.arrivalTime === 0);
  initialProcesses.forEach(p => {
    readyQueue.push({ process: p, remainingTime: p.burstTime });
    remainingProcesses.splice(remainingProcesses.indexOf(p), 1);
  });
  
  while (readyQueue.length > 0 || remainingProcesses.length > 0) {
    // If ready queue is empty, fast forward to next arrival
    if (readyQueue.length === 0 && remainingProcesses.length > 0) {
      const nextArrival = Math.min(...remainingProcesses.map(p => p.arrivalTime));
      if (nextArrival > currentTime) {
        ganttChart.push(createIdleEntry(currentTime, nextArrival));
        currentTime = nextArrival;
      }
      
      // Add newly arrived processes
      const arrivedProcesses = remainingProcesses.filter(p => p.arrivalTime <= currentTime);
      arrivedProcesses.forEach(p => {
        readyQueue.push({ process: p, remainingTime: p.burstTime });
        remainingProcesses.splice(remainingProcesses.indexOf(p), 1);
      });
    }
    
    if (readyQueue.length === 0) continue;
    
    const currentProcessData = readyQueue.shift()!;
    
    // Set response time if first time running
    if (currentProcessData.responseTime === undefined) {
      currentProcessData.responseTime = currentTime - currentProcessData.process.arrivalTime;
    }
    
    // Calculate execution time (minimum of time quantum and remaining time)
    const executionTime = Math.min(timeQuantum, currentProcessData.remainingTime);
    const startTime = currentTime;
    const endTime = startTime + executionTime;
    
    ganttChart.push({
      processId: currentProcessData.process.id,
      processName: currentProcessData.process.name,
      startTime,
      endTime,
    });
    
    currentTime = endTime;
    currentProcessData.remainingTime -= executionTime;
    
    // Add newly arrived processes during this time slice
    const arrivedDuringExecution = remainingProcesses.filter(p => 
      p.arrivalTime > startTime && p.arrivalTime <= endTime
    );
    arrivedDuringExecution.forEach(p => {
      readyQueue.push({ process: p, remainingTime: p.burstTime });
      remainingProcesses.splice(remainingProcesses.indexOf(p), 1);
    });
    
    if (currentProcessData.remainingTime > 0) {
      // Process not completed, add back to ready queue
      readyQueue.push(currentProcessData);
      if (readyQueue.length > 1 || arrivedDuringExecution.length > 0) {
        contextSwitches++;
      }
    } else {
      // Process completed
      const completionTime = currentTime;
      const turnaroundTime = completionTime - currentProcessData.process.arrivalTime;
      const waitingTime = turnaroundTime - currentProcessData.process.burstTime;
      const responseTime = currentProcessData.responseTime!;
      
      processResults.push({
        process: currentProcessData.process,
        completionTime,
        turnaroundTime,
        waitingTime,
        responseTime,
      });
      
      if (readyQueue.length > 0) {
        contextSwitches++;
      }
    }
    
    // Add any remaining processes that arrived at current time
    const arrivedAtCurrentTime = remainingProcesses.filter(p => p.arrivalTime === currentTime);
    arrivedAtCurrentTime.forEach(p => {
      readyQueue.push({ process: p, remainingTime: p.burstTime });
      remainingProcesses.splice(remainingProcesses.indexOf(p), 1);
    });
  }
  
  const avgTurnaround = processResults.reduce((sum, result) => sum + result.turnaroundTime, 0) / processResults.length;
  const avgWaiting = processResults.reduce((sum, result) => sum + result.waitingTime, 0) / processResults.length;
  const avgResponse = processResults.reduce((sum, result) => sum + result.responseTime, 0) / processResults.length;
  
  return {
    ganttChart,
    processResults,
    averageTurnaroundTime: avgTurnaround,
    averageWaitingTime: avgWaiting,
    averageResponseTime: avgResponse,
    totalTime: currentTime,
    contextSwitches,
  };
};

// Main scheduler function
export const scheduleProcesses = (processes: Process[], config: AlgorithmConfig): SchedulingResult => {
  if (processes.length === 0) {
    return {
      ganttChart: [],
      processResults: [],
      averageTurnaroundTime: 0,
      averageWaitingTime: 0,
      averageResponseTime: 0,
      totalTime: 0,
      contextSwitches: 0,
    };
  }
  
  switch (config.algorithm) {
    case SchedulingAlgorithm.FCFS:
      return fcfs(processes, config);
    case SchedulingAlgorithm.SJF:
      return sjf(processes, config);
    case SchedulingAlgorithm.SRTF:
      return srtf(processes, config);
    case SchedulingAlgorithm.PRIORITY_NON_PREEMPTIVE:
      return priorityNonPreemptive(processes, config);
    case SchedulingAlgorithm.PRIORITY_PREEMPTIVE:
      return priorityPreemptive(processes, config);
    case SchedulingAlgorithm.ROUND_ROBIN:
      return roundRobin(processes, config);
    default:
      throw new Error(`Unknown algorithm: ${config.algorithm}`);
  }
};
