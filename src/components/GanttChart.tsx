import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, RotateCcw, BarChart3 } from 'lucide-react';
import type { GanttEntry } from '../types/scheduling';
import { useSchedulingStore } from '../store/scheduling';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';

const COLORS = [
  'bg-blue-500',
  'bg-green-500', 
  'bg-teal-500',
  'bg-orange-500',
  'bg-pink-500',
  'bg-cyan-500',
  'bg-yellow-500',
  'bg-red-500',
  'bg-indigo-500',
  'bg-slate-500',
];

const IDLE_COLOR = 'bg-gray-400';
const CONTEXT_SWITCH_COLOR = 'bg-gray-600';

interface AnimatedGanttBarProps {
  entry: GanttEntry;
  color: string;
  scale: number;
  currentTime: number;
  isAnimating: boolean;
  index: number;
}

const AnimatedGanttBar: React.FC<AnimatedGanttBarProps> = ({
  entry,
  color,
  scale,
  currentTime,
  isAnimating,
  index,
}) => {
  const width = (entry.endTime - entry.startTime) * scale;
  const left = entry.startTime * scale;
  
  // Calculate visible width based on current animation time
  const visibleWidth = isAnimating 
    ? Math.max(0, Math.min(width, (currentTime - entry.startTime) * scale))
    : width;

  const shouldShow = !isAnimating || currentTime >= entry.startTime;

  return (
    <AnimatePresence>
      {shouldShow && (
        <motion.div
          initial={{ opacity: 0, scaleX: 0 }}
          animate={{ 
            opacity: 1, 
            scaleX: 1,
            width: visibleWidth
          }}
          exit={{ opacity: 0, scaleX: 0 }}
          transition={{ 
            duration: 0.3,
            delay: index * 0.05,
            ease: "easeOut"
          }}
          className={`absolute h-12 ${color} rounded-md border border-white/20 flex items-center justify-center text-white text-sm font-medium shadow-lg transform-gpu`}
          style={{
            left: `${left}px`,
            width: `${visibleWidth}px`,
            transformOrigin: 'left center'
          }}
        >
          <div className="px-2 py-1 truncate">
            {entry.processName}
          </div>
          
          {/* Time labels */}
          <div className="absolute -bottom-6 left-0 text-xs text-muted-foreground">
            {entry.startTime}
          </div>
          <div className="absolute -bottom-6 right-0 text-xs text-muted-foreground">
            {entry.endTime}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export const GanttChart: React.FC = () => {
  const { 
    result, 
    currentTime, 
    setCurrentTime, 
    isAnimating, 
    setIsAnimating, 
    animationSpeed 
  } = useSchedulingStore();

  const [intervalId, setIntervalId] = useState<number | null>(null);

  useEffect(() => {
    if (isAnimating && result) {
      const id = setInterval(() => {
        setCurrentTime((prev: number) => {
          const next = prev + 0.1 * animationSpeed;
          if (next >= result.totalTime) {
            setIsAnimating(false);
            return result.totalTime;
          }
          return next;
        });
      }, 100);
      setIntervalId(id);
      
      return () => clearInterval(id);
    } else if (intervalId) {
      clearInterval(intervalId);
      setIntervalId(null);
    }
  }, [isAnimating, result, animationSpeed, setCurrentTime, setIsAnimating, intervalId]);

  if (!result) {
    return (
      <Card className="gradient-card backdrop-blur-md shadow-2xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-black">
            <BarChart3 className="h-5 w-5 text-blue-400" />
            Gantt Chart
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-32 text-muted-foreground">
            Run a simulation to see the Gantt chart
          </div>
        </CardContent>
      </Card>
    );
  }

  const scale = Math.max(20, Math.min(40, 800 / result.totalTime));
  const chartWidth = result.totalTime * scale;

  const getProcessColor = (processId: string): string => {
    if (processId === 'idle') return IDLE_COLOR;
    if (processId === 'context-switch') return CONTEXT_SWITCH_COLOR;
    
    // Hash process ID to get consistent color
    let hash = 0;
    for (let i = 0; i < processId.length; i++) {
      hash = processId.charCodeAt(i) + ((hash << 5) - hash);
    }
    return COLORS[Math.abs(hash) % COLORS.length];
  };

  const handlePlayPause = () => {
    if (currentTime >= result.totalTime) {
      setCurrentTime(0);
    }
    setIsAnimating(!isAnimating);
  };

  const handleReset = () => {
    setIsAnimating(false);
    setCurrentTime(0);
  };

  const progressPercentage = (currentTime / result.totalTime) * 100;

  return (
    <Card className="gradient-card backdrop-blur-md shadow-2xl">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-black">
            <BarChart3 className="h-5 w-5 text-blue-400" />
            Gantt Chart
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleReset}
              disabled={currentTime === 0}
            >
              <RotateCcw className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handlePlayPause}
            >
              {isAnimating ? (
                <Pause className="h-4 w-4" />
              ) : (
                <Play className="h-4 w-4" />
              )}
            </Button>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Progress Bar */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm text-muted-foreground">
            <span>Current Time: {currentTime.toFixed(1)}</span>
            <span>Total Time: {result.totalTime}</span>
          </div>
          <div className="h-2 bg-muted rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-primary rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${progressPercentage}%` }}
              transition={{ duration: 0.1 }}
            />
          </div>
        </div>

        {/* Gantt Chart */}
        <div className="relative overflow-x-auto">
          <div 
            className="relative h-20 bg-muted/20 rounded-lg p-4 min-w-full"
            style={{ width: `${Math.max(chartWidth + 100, 600)}px` }}
          >
            {/* Time grid lines */}
            {Array.from({ length: Math.ceil(result.totalTime) + 1 }, (_, i) => (
              <div
                key={i}
                className="absolute top-0 bottom-0 border-l border-muted-foreground/20"
                style={{ left: `${i * scale}px` }}
              />
            ))}
            
            {/* Gantt bars */}
            {result.ganttChart.map((entry, index) => (
              <AnimatedGanttBar
                key={`${entry.processId}-${entry.startTime}-${index}`}
                entry={entry}
                color={getProcessColor(entry.processId)}
                scale={scale}
                currentTime={currentTime}
                isAnimating={isAnimating}
                index={index}
              />
            ))}
            
            {/* Current time indicator */}
            {isAnimating && (
              <motion.div
                className="absolute top-0 bottom-0 w-1 bg-red-500 z-10"
                style={{ left: `${currentTime * scale}px` }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <div className="absolute -top-2 -left-2 w-4 h-4 bg-red-500 rounded-full" />
              </motion.div>
            )}
          </div>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap gap-3 text-sm">
          {Array.from(new Set(result.ganttChart.map(entry => entry.processId))).map(processId => {
            const entry = result.ganttChart.find(e => e.processId === processId);
            return (
              <div key={processId} className="flex items-center gap-2">
                <div className={`w-3 h-3 rounded ${getProcessColor(processId)}`} />
                <span>{entry?.processName || processId}</span>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
};
