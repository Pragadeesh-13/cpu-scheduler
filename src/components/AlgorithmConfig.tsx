import React from 'react';
import { Settings, Play } from 'lucide-react';
import type { AlgorithmConfig as AlgorithmConfigType } from '../types/scheduling';
import { SchedulingAlgorithm } from '../types/scheduling';
import { useSchedulingStore } from '../store/scheduling';
import { scheduleProcesses } from '../lib/scheduling';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';

const algorithmOptions = [
  { value: SchedulingAlgorithm.FCFS, label: 'First Come First Served (FCFS)' },
  { value: SchedulingAlgorithm.SJF, label: 'Shortest Job First (SJF)' },
  { value: SchedulingAlgorithm.SRTF, label: 'Shortest Remaining Time First (SRTF)' },
  { value: SchedulingAlgorithm.PRIORITY_NON_PREEMPTIVE, label: 'Priority (Non-Preemptive)' },
  { value: SchedulingAlgorithm.PRIORITY_PREEMPTIVE, label: 'Priority (Preemptive)' },
  { value: SchedulingAlgorithm.ROUND_ROBIN, label: 'Round Robin' },
];

export const AlgorithmConfigComponent: React.FC = () => {
  const { 
    processes, 
    algorithmConfig, 
    setAlgorithmConfig, 
    setResult, 
    isSimulating, 
    setIsSimulating 
  } = useSchedulingStore();

  const handleAlgorithmChange = (algorithm: string) => {
    const newConfig: AlgorithmConfigType = {
      ...algorithmConfig,
      algorithm: algorithm as SchedulingAlgorithm,
    };
    setAlgorithmConfig(newConfig);
  };

  const handleTimeQuantumChange = (timeQuantum: number) => {
    setAlgorithmConfig({
      ...algorithmConfig,
      timeQuantum,
    });
  };

  const handleContextSwitchTimeChange = (contextSwitchTime: number) => {
    setAlgorithmConfig({
      ...algorithmConfig,
      contextSwitchTime,
    });
  };

  const handleSimulate = () => {
    if (processes.length === 0) return;
    
    setIsSimulating(true);
    try {
      const result = scheduleProcesses(processes, algorithmConfig);
      setResult(result);
    } catch (error) {
      console.error('Scheduling error:', error);
    } finally {
      setIsSimulating(false);
    }
  };

  const canSimulate = processes.length > 0 && !isSimulating;
  const needsTimeQuantum = algorithmConfig.algorithm === SchedulingAlgorithm.ROUND_ROBIN;

  return (
    <Card className="gradient-card backdrop-blur-md shadow-2xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-black">
          <Settings className="h-5 w-5 text-teal-400" />
          Algorithm Configuration
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Algorithm Selection */}
        <div className="space-y-2">
          <label className="text-sm font-medium">Scheduling Algorithm</label>
          <Select value={algorithmConfig.algorithm} onValueChange={handleAlgorithmChange}>
            <SelectTrigger>
              <SelectValue placeholder="Select an algorithm" />
            </SelectTrigger>
            <SelectContent>
              {algorithmOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Time Quantum (for Round Robin) */}
        {needsTimeQuantum && (
          <div className="space-y-2">
            <label className="text-sm font-medium">Time Quantum</label>
            <Input
              type="number"
              min="1"
              value={algorithmConfig.timeQuantum || 4}
              onChange={(e) => handleTimeQuantumChange(parseInt(e.target.value) || 4)}
              placeholder="4"
            />
            <p className="text-xs text-muted-foreground">
              The maximum time a process can run before being preempted
            </p>
          </div>
        )}

        {/* Context Switch Time */}
        <div className="space-y-2">
          <label className="text-sm font-medium">Context Switch Time (optional)</label>
          <Input
            type="number"
            min="0"
            value={algorithmConfig.contextSwitchTime || 0}
            onChange={(e) => handleContextSwitchTimeChange(parseInt(e.target.value) || 0)}
            placeholder="0"
          />
          <p className="text-xs text-muted-foreground">
            Additional time overhead for switching between processes
          </p>
        </div>

        {/* Simulate Button */}
        <Button 
          onClick={handleSimulate}
          disabled={!canSimulate}
          className="w-full"
          size="lg"
        >
          <Play className="h-4 w-4 mr-2" />
          {isSimulating ? 'Simulating...' : 'Run Simulation'}
        </Button>

        {/* Algorithm Info */}
        <div className="text-xs text-muted-foreground space-y-1">
          <p><strong>Current:</strong> {algorithmOptions.find(opt => opt.value === algorithmConfig.algorithm)?.label}</p>
          {needsTimeQuantum && (
            <p><strong>Time Quantum:</strong> {algorithmConfig.timeQuantum || 4} units</p>
          )}
          {algorithmConfig.contextSwitchTime! > 0 && (
            <p><strong>Context Switch:</strong> {algorithmConfig.contextSwitchTime} units</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
};
