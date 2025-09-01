import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { ProcessFormSchema, type Process } from '../types/scheduling';
import { useSchedulingStore } from '../store/scheduling';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { cn } from '../lib/utils';

export const ProcessForm: React.FC = () => {
  const { processes, addProcess, removeProcess, updateProcess } = useSchedulingStore();
  
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(ProcessFormSchema),
    defaultValues: {
      name: '',
      arrivalTime: 0,
      burstTime: 1,
      priority: 0,
    },
  });

  const onSubmit = (data: any) => {
    const newProcess: Process = {
      id: Date.now().toString(),
      ...data,
    };
    addProcess(newProcess);
    reset();
  };

  const handleProcessUpdate = (processId: string, field: keyof Omit<Process, 'id'>, value: string | number) => {
    updateProcess(processId, { [field]: value });
  };

  return (
    <Card className="glass">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Plus className="h-5 w-5" />
          Process Management
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Add Process Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Process Name</label>
              <Input
                {...register('name')}
                placeholder="e.g., P1"
                className={cn(errors.name && 'border-destructive')}
              />
              {errors.name && (
                <p className="text-sm text-destructive">{errors.name.message}</p>
              )}
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">Arrival Time</label>
              <Input
                type="number"
                min="0"
                {...register('arrivalTime', { valueAsNumber: true })}
                className={cn(errors.arrivalTime && 'border-destructive')}
              />
              {errors.arrivalTime && (
                <p className="text-sm text-destructive">{errors.arrivalTime.message}</p>
              )}
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">Burst Time</label>
              <Input
                type="number"
                min="1"
                {...register('burstTime', { valueAsNumber: true })}
                className={cn(errors.burstTime && 'border-destructive')}
              />
              {errors.burstTime && (
                <p className="text-sm text-destructive">{errors.burstTime.message}</p>
              )}
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">Priority</label>
              <Input
                type="number"
                min="0"
                {...register('priority', { valueAsNumber: true })}
                className={cn(errors.priority && 'border-destructive')}
              />
              {errors.priority && (
                <p className="text-sm text-destructive">{errors.priority.message}</p>
              )}
            </div>
          </div>
          
          <Button type="submit" className="w-full">
            <Plus className="h-4 w-4 mr-2" />
            Add Process
          </Button>
        </form>

        {/* Process List */}
        {processes.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-lg font-semibold">Current Processes</h3>
            <div className="space-y-2 max-h-80 overflow-y-auto">
              <AnimatePresence>
                {processes.map((process) => (
                  <motion.div
                    key={process.id}
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className="glass-dark rounded-lg p-4"
                  >
                    <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-center">
                      <div className="space-y-1">
                        <label className="text-xs text-muted-foreground">Name</label>
                        <Input
                          value={process.name}
                          onChange={(e) => handleProcessUpdate(process.id, 'name', e.target.value)}
                          className="h-8"
                        />
                      </div>
                      
                      <div className="space-y-1">
                        <label className="text-xs text-muted-foreground">Arrival Time</label>
                        <Input
                          type="number"
                          min="0"
                          value={process.arrivalTime}
                          onChange={(e) => handleProcessUpdate(process.id, 'arrivalTime', parseInt(e.target.value) || 0)}
                          className="h-8"
                        />
                      </div>
                      
                      <div className="space-y-1">
                        <label className="text-xs text-muted-foreground">Burst Time</label>
                        <Input
                          type="number"
                          min="1"
                          value={process.burstTime}
                          onChange={(e) => handleProcessUpdate(process.id, 'burstTime', parseInt(e.target.value) || 1)}
                          className="h-8"
                        />
                      </div>
                      
                      <div className="space-y-1">
                        <label className="text-xs text-muted-foreground">Priority</label>
                        <Input
                          type="number"
                          min="0"
                          value={process.priority}
                          onChange={(e) => handleProcessUpdate(process.id, 'priority', parseInt(e.target.value) || 0)}
                          className="h-8"
                        />
                      </div>
                      
                      <div className="flex justify-center">
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => removeProcess(process.id)}
                          className="h-8 w-8 p-0"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
