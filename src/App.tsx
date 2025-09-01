import { motion } from 'framer-motion';
import { ProcessFormSimple } from './components/ProcessFormSimple';
import { AlgorithmConfigComponent } from './components/AlgorithmConfig';
import { GanttChart } from './components/GanttChart';
import { ResultsTable } from './components/ResultsTable';
import { Cpu, Github, Settings } from 'lucide-react';

function App() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-teal-900 to-slate-900">
      {/* Background Elements */}
      <div className="fixed inset-0 bg-gradient-to-br from-cyan-400/10 via-teal-400/10 to-blue-400/10" />
      <div className="fixed inset-0 opacity-30" style={{ 
        backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.05'%3E%3Ccircle cx='30' cy='30' r='1.5'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")` 
      }} />
      
      <div className="relative z-10">
        {/* Header */}
        <motion.header 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="container mx-auto px-6 py-8"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <motion.div
                whileHover={{ rotate: 180, scale: 1.1 }}
                transition={{ type: "spring", stiffness: 200 }}
                className="p-3 bg-gradient-to-br from-cyan-500/20 to-teal-500/20 backdrop-blur-sm border border-cyan-400/30 rounded-2xl"
              >
                <Cpu className="h-8 w-8 text-cyan-400" />
              </motion.div>
              <div>
                <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-cyan-400 via-blue-400 to-teal-400 bg-clip-text text-transparent">
                  CPU Scheduler
                </h1>
                <p className="text-cyan-100 mt-1">
                  Visualize CPU scheduling algorithms with live animated Gantt charts
                </p>
              </div>
            </div>
            
            <motion.a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              className="p-3 bg-gradient-to-br from-teal-500/20 to-blue-500/20 backdrop-blur-sm border border-teal-400/30 rounded-xl hover:from-teal-500/30 hover:to-blue-500/30 transition-all duration-300"
            >
              <Github className="h-6 w-6 text-teal-300" />
            </motion.a>
          </div>
        </motion.header>

        {/* Main Content */}
        <main className="container mx-auto px-6 pb-12 space-y-8">
          {/* Configuration Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="grid grid-cols-1 lg:grid-cols-2 gap-8"
          >
            <ProcessFormSimple />
            <AlgorithmConfigComponent />
          </motion.div>

          {/* Visualization Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <GanttChart />
          </motion.div>

          {/* Results Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            <ResultsTable />
          </motion.div>
        </main>

        {/* Footer */}
        <motion.footer 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="container mx-auto px-6 py-8 text-center text-cyan-200/80"
        >
          <div className="flex items-center justify-center gap-2 mb-4">
            <Settings className="h-4 w-4 text-teal-400" />
            <span className="text-sm">
              Built with React, TypeScript, Tailwind CSS, and Framer Motion
            </span>
          </div>
          <p className="text-xs text-cyan-300/60">
            Supports FCFS, SJF, SRTF, Priority (Preemptive & Non-Preemptive), and Round Robin algorithms
          </p>
        </motion.footer>
      </div>
    </div>
  );
}

export default App;
