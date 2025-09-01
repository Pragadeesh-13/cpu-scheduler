import React from 'react';
import { motion } from 'framer-motion';
import { BarChart, Clock, Timer, Zap } from 'lucide-react';
import { useSchedulingStore } from '../store/scheduling';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';

export const ResultsTable: React.FC = () => {
  const { result } = useSchedulingStore();

  if (!result) {
    return (
      <Card className="gradient-card backdrop-blur-md shadow-2xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-black">
            <BarChart className="h-5 w-5 text-teal-400" />
            Results
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-32 text-muted-foreground">
            Run a simulation to see the results
          </div>
        </CardContent>
      </Card>
    );
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.3
      }
    }
  };

  return (
    <Card className="glass backdrop-blur-md">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BarChart className="h-5 w-5" />
          Scheduling Results
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Summary Statistics */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"
        >
          <motion.div variants={itemVariants} className="glass-dark rounded-lg p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-500/20 rounded-lg">
                <Clock className="h-4 w-4 text-blue-400" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Avg Turnaround</p>
                <p className="text-lg font-semibold">{result.averageTurnaroundTime.toFixed(2)}</p>
              </div>
            </div>
          </motion.div>

          <motion.div variants={itemVariants} className="glass-dark rounded-lg p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-500/20 rounded-lg">
                <Timer className="h-4 w-4 text-green-400" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Avg Waiting</p>
                <p className="text-lg font-semibold">{result.averageWaitingTime.toFixed(2)}</p>
              </div>
            </div>
          </motion.div>

          <motion.div variants={itemVariants} className="glass-dark rounded-lg p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-teal-500/20 rounded-lg">
                <Zap className="h-4 w-4 text-teal-400" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Avg Response</p>
                <p className="text-lg font-semibold">{result.averageResponseTime.toFixed(2)}</p>
              </div>
            </div>
          </motion.div>

          <motion.div variants={itemVariants} className="glass-dark rounded-lg p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-orange-500/20 rounded-lg">
                <BarChart className="h-4 w-4 text-orange-400" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Context Switches</p>
                <p className="text-lg font-semibold">{result.contextSwitches}</p>
              </div>
            </div>
          </motion.div>
        </motion.div>

        {/* Process Details Table */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.3 }}
          className="space-y-3"
        >
          <h3 className="text-lg font-semibold">Process Details</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-2 px-3 text-sm font-medium text-muted-foreground">Process</th>
                  <th className="text-left py-2 px-3 text-sm font-medium text-muted-foreground">Arrival</th>
                  <th className="text-left py-2 px-3 text-sm font-medium text-muted-foreground">Burst</th>
                  <th className="text-left py-2 px-3 text-sm font-medium text-muted-foreground">Priority</th>
                  <th className="text-left py-2 px-3 text-sm font-medium text-muted-foreground">Completion</th>
                  <th className="text-left py-2 px-3 text-sm font-medium text-muted-foreground">Turnaround</th>
                  <th className="text-left py-2 px-3 text-sm font-medium text-muted-foreground">Waiting</th>
                  <th className="text-left py-2 px-3 text-sm font-medium text-muted-foreground">Response</th>
                </tr>
              </thead>
              <tbody>
                {result.processResults.map((processResult, index) => (
                  <motion.tr
                    key={processResult.process.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.5 + index * 0.1, duration: 0.3 }}
                    className="border-b border-border/50 hover:bg-accent/50 transition-colors"
                  >
                    <td className="py-3 px-3 font-medium">{processResult.process.name}</td>
                    <td className="py-3 px-3 text-sm">{processResult.process.arrivalTime}</td>
                    <td className="py-3 px-3 text-sm">{processResult.process.burstTime}</td>
                    <td className="py-3 px-3 text-sm">{processResult.process.priority}</td>
                    <td className="py-3 px-3 text-sm">{processResult.completionTime}</td>
                    <td className="py-3 px-3 text-sm">{processResult.turnaroundTime}</td>
                    <td className="py-3 px-3 text-sm">{processResult.waitingTime}</td>
                    <td className="py-3 px-3 text-sm">{processResult.responseTime}</td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>

        {/* Additional Metrics */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.3 }}
          className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-border"
        >
          <div className="space-y-2">
            <h4 className="font-medium">Performance Metrics</h4>
            <div className="space-y-1 text-sm text-muted-foreground">
              <p>Total Execution Time: <span className="font-medium text-foreground">{result.totalTime} units</span></p>
              <p>Number of Processes: <span className="font-medium text-foreground">{result.processResults.length}</span></p>
              <p>CPU Utilization: <span className="font-medium text-foreground">
                {((result.processResults.reduce((sum, p) => sum + p.process.burstTime, 0) / result.totalTime) * 100).toFixed(1)}%
              </span></p>
            </div>
          </div>
          
          <div className="space-y-2">
            <h4 className="font-medium">Efficiency Analysis</h4>
            <div className="space-y-1 text-sm text-muted-foreground">
              <p>Context Switch Overhead: <span className="font-medium text-foreground">{result.contextSwitches} switches</span></p>
              <p>Throughput: <span className="font-medium text-foreground">
                {(result.processResults.length / result.totalTime).toFixed(3)} processes/unit
              </span></p>
            </div>
          </div>
        </motion.div>
      </CardContent>
    </Card>
  );
};
