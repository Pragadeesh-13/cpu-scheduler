import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Process } from '../types/scheduling';
import { useSchedulingStore } from '../store/scheduling';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';

export const ProcessFormSimple: React.FC = () => {
  const { processes, addProcess, removeProcess, updateProcess } = useSchedulingStore();
  
  const [formData, setFormData] = useState({
    name: '',
    arrivalTime: 0,
    burstTime: 1,
    priority: 0,
  });

  const handleInputChange = (field: keyof typeof formData, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;
    
    const newProcess: Process = {
      id: Date.now().toString(),
      ...formData,
    };
    addProcess(newProcess);
    setFormData({ name: '', arrivalTime: 0, burstTime: 1, priority: 0 });
  };

  const handleProcessUpdate = (processId: string, field: keyof Omit<Process, 'id'>, value: string | number) => {
    updateProcess(processId, { [field]: value });
  };

  return (
    <Card className="gradient-card backdrop-blur-md shadow-2xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-black">
          <Plus className="h-5 w-5 text-cyan-400" />
          Process Management
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Add Process Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-black">Process Name</label>
              <Input
                value={formData.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                placeholder="e.g., P1"
                required
                className="bg-white border-cyan-400/30 text-black placeholder:text-gray-500"
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">Arrival Time</label>
              <Input
                type="number"
                min="0"
                value={formData.arrivalTime}
                onChange={(e) => handleInputChange('arrivalTime', parseInt(e.target.value) || 0)}
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">Burst Time</label>
              <Input
                type="number"
                min="1"
                value={formData.burstTime}
                onChange={(e) => handleInputChange('burstTime', parseInt(e.target.value) || 1)}
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">Priority</label>
              <Input
                type="number"
                min="0"
                value={formData.priority}
                onChange={(e) => handleInputChange('priority', parseInt(e.target.value) || 0)}
              />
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
                    className="glass-dark rounded-lg p-4 border border-white/10"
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
