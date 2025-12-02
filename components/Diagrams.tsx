
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence, useSpring, useTransform } from 'framer-motion';
import { Play, RotateCcw, Activity, Cpu, BarChart2, ArrowUp, Link2 } from 'lucide-react';

// --- ENTANGLEMENT DIAGRAM ---
export const EntanglementDiagram: React.FC = () => {
  const [entangled, setEntangled] = useState(false);
  const [q1, setQ1] = useState<'0' | '1'>('0');
  const [q2, setQ2] = useState<'0' | '1'>('1');

  // Sync effect when entanglement starts
  useEffect(() => {
    if (entangled) {
      setQ2(q1);
    }
  }, [entangled]);

  const toggleQ1 = () => {
    const newVal = q1 === '0' ? '1' : '0';
    setQ1(newVal);
    if (entangled) setQ2(newVal);
  };

  const toggleQ2 = () => {
    const newVal = q2 === '0' ? '1' : '0';
    setQ2(newVal);
    if (entangled) setQ1(newVal);
  };

  return (
    <div className="flex flex-col items-center p-8 bg-white rounded-xl shadow-sm border border-stone-200 my-8 w-full max-w-xl mx-auto">
      <div className="flex items-center justify-between w-full mb-8 border-b border-stone-100 pb-4">
        <h3 className="font-serif text-xl text-stone-800">Interactive: Entanglement</h3>
        <div className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider transition-colors duration-300 ${entangled ? 'bg-nobel-gold/10 text-nobel-gold' : 'bg-stone-100 text-stone-400'}`}>
            {entangled ? 'System Coupled' : 'Independent'}
        </div>
      </div>
      
      <div className="flex items-center justify-between w-full px-4 sm:px-12 relative h-48">
        
        {/* Connection Visual */}
        <div className="absolute top-1/2 left-20 right-20 h-0.5 bg-stone-200 -z-10"></div>
        
        <AnimatePresence>
            {entangled && (
            <motion.div
                initial={{ scaleX: 0, opacity: 0 }}
                animate={{ scaleX: 1, opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.4 }}
                className="absolute top-1/2 left-20 right-20 h-0.5 bg-nobel-gold -z-10 shadow-[0_0_15px_rgba(197,160,89,0.8)]"
            />
            )}
        </AnimatePresence>
        
        {/* Qubit 1 */}
        <div className="flex flex-col items-center gap-4 z-10">
            <button
                onClick={toggleQ1}
                className="w-20 h-20 rounded-full bg-white shadow-lg border-2 border-stone-100 flex items-center justify-center transition-all duration-300 hover:scale-105 active:scale-95 group relative overflow-hidden"
            >
                <div className={`absolute inset-0 opacity-10 transition-colors duration-300 ${q1 === '0' ? 'bg-blue-500' : 'bg-red-500'}`}></div>
                <motion.div
                    animate={{ 
                        rotate: q1 === '0' ? 0 : 180,
                        color: q1 === '0' ? '#0284C7' : '#DC2626'
                    }}
                    transition={{ type: "spring", stiffness: 200, damping: 15 }}
                    className="w-16 h-16 rounded-full flex items-center justify-center"
                >
                    <ArrowUp size={32} strokeWidth={2.5} />
                </motion.div>
            </button>
            <div className="text-xs font-mono font-medium text-stone-500">QUBIT A</div>
        </div>

        {/* Control */}
        <div className="z-10 flex flex-col items-center">
             <button
                onClick={() => setEntangled(!entangled)}
                className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 shadow-md border ${entangled ? 'bg-nobel-gold border-nobel-gold text-white scale-110' : 'bg-white border-stone-200 text-stone-400 hover:border-stone-400 hover:text-stone-600'}`}
            >
                <Link2 size={20} />
            </button>
        </div>

        {/* Qubit 2 */}
        <div className="flex flex-col items-center gap-4 z-10">
            <button
                onClick={toggleQ2}
                className="w-20 h-20 rounded-full bg-white shadow-lg border-2 border-stone-100 flex items-center justify-center transition-all duration-300 hover:scale-105 active:scale-95 group relative overflow-hidden"
            >
                <div className={`absolute inset-0 opacity-10 transition-colors duration-300 ${q2 === '0' ? 'bg-blue-500' : 'bg-red-500'}`}></div>
                <motion.div
                    animate={{ 
                        rotate: q2 === '0' ? 0 : 180,
                        color: q2 === '0' ? '#0284C7' : '#DC2626'
                    }}
                    transition={{ type: "spring", stiffness: 200, damping: 15 }}
                    className="w-16 h-16 rounded-full flex items-center justify-center"
                >
                    <ArrowUp size={32} strokeWidth={2.5} />
                </motion.div>
            </button>
             <div className="text-xs font-mono font-medium text-stone-500">QUBIT B</div>
        </div>

      </div>

      <p className="mt-6 text-stone-500 text-sm text-center max-w-sm leading-relaxed">
         Click the center <Link2 size={12} className="inline"/> button to entangle. When coupled, measuring (flipping) one qubit instantaneously determines the state of the other.
      </p>
    </div>
  );
};

// --- SURFACE CODE DIAGRAM ---
export const SurfaceCodeDiagram: React.FC = () => {
  // 3x3 grid of data qubits (9 total)
  // Interspersed with 4 stabilizers (checkers)
  const [errors, setErrors] = useState<number[]>([]);
  
  // Map data qubit indices (0-8) to affected stabilizers (0-3)
  // Layout:
  // D0  S0  D1
  // S1  D4  S2
  // D3  S3  D5
  // (Simplified layout for viz)
  
  // Adjacency list: DataQubit Index -> Stabilizer Indices
  const adjacency: Record<number, number[]> = {
    0: [0, 1],
    1: [0, 2],
    2: [1, 3],
    3: [2, 3],
    4: [0, 1, 2, 3], // Center affects all in this simplified tightly packed model
  };

  const toggleError = (id: number) => {
    setErrors(prev => prev.includes(id) ? prev.filter(e => e !== id) : [...prev, id]);
  };

  // Calculate active stabilizers based on parity (even errors = off, odd errors = on)
  const activeStabilizers = [0, 1, 2, 3].filter(stabId => {
    let errorCount = 0;
    Object.entries(adjacency).forEach(([dataId, stabs]) => {
        if (errors.includes(parseInt(dataId)) && stabs.includes(stabId)) {
            errorCount++;
        }
    });
    return errorCount % 2 !== 0;
  });

  return (
    <div className="flex flex-col items-center p-8 bg-white rounded-xl shadow-sm border border-stone-200 my-8">
      <h3 className="font-serif text-xl mb-4 text-stone-800">Interactive: Surface Code Detection</h3>
      <p className="text-sm text-stone-500 mb-6 text-center max-w-md">
        Click the grey <strong>Data Qubits</strong> to inject errors. Watch the colored <strong>Stabilizers</strong> light up when they detect an odd number of errors.
      </p>
      
      <div className="relative w-64 h-64 bg-[#F5F4F0] rounded-lg border border-stone-200 p-4 flex flex-wrap justify-between content-between relative">
         {/* Grid Lines */}
         <div className="absolute inset-0 pointer-events-none flex items-center justify-center opacity-20">
            <div className="w-2/3 h-2/3 border border-stone-400"></div>
            <div className="absolute w-full h-[1px] bg-stone-400"></div>
            <div className="absolute h-full w-[1px] bg-stone-400"></div>
         </div>

         {/* Stabilizers (Z=Blue, X=Red) - positioned absolutely for control */}
         {[
             {id: 0, x: '50%', y: '20%', type: 'Z', color: 'bg-blue-500'},
             {id: 1, x: '20%', y: '50%', type: 'X', color: 'bg-red-500'},
             {id: 2, x: '80%', y: '50%', type: 'X', color: 'bg-red-500'},
             {id: 3, x: '50%', y: '80%', type: 'Z', color: 'bg-blue-500'},
         ].map(stab => (
             <motion.div
                key={`stab-${stab.id}`}
                className={`absolute w-10 h-10 -ml-5 -mt-5 flex items-center justify-center text-white text-xs font-bold rounded-sm shadow-sm transition-all duration-300 ${activeStabilizers.includes(stab.id) ? stab.color + ' opacity-100 scale-110 ring-4 ring-offset-2 ring-stone-200' : 'bg-stone-300 opacity-40'}`}
                style={{ left: stab.x, top: stab.y }}
             >
                 {stab.type}
             </motion.div>
         ))}

         {/* Data Qubits */}
         {[
             {id: 0, x: '20%', y: '20%'}, {id: 1, x: '80%', y: '20%'},
             {id: 4, x: '50%', y: '50%'}, // Center
             {id: 2, x: '20%', y: '80%'}, {id: 3, x: '80%', y: '80%'},
         ].map(q => (
             <button
                key={`data-${q.id}`}
                onClick={() => toggleError(q.id)}
                className={`absolute w-8 h-8 -ml-4 -mt-4 rounded-full border-2 flex items-center justify-center transition-all duration-200 z-10 ${errors.includes(q.id) ? 'bg-stone-800 border-stone-900 text-nobel-gold' : 'bg-white border-stone-300 hover:border-stone-500'}`}
                style={{ left: q.x, top: q.y }}
             >
                {errors.includes(q.id) && <Activity size={14} />}
             </button>
         ))}
      </div>

      <div className="mt-6 flex items-center gap-4 text-xs font-mono text-stone-500">
          <div className="flex items-center gap-1"><div className="w-3 h-3 rounded-full bg-stone-800"></div> Error</div>
          <div className="flex items-center gap-1"><div className="w-3 h-3 rounded-sm bg-blue-500"></div> Z-Check</div>
          <div className="flex items-center gap-1"><div className="w-3 h-3 rounded-sm bg-red-500"></div> X-Check</div>
      </div>
      
      <div className="mt-4 h-6 text-sm font-serif italic text-stone-600">
        {errors.length === 0 ? "System is stable." : `Detected ${activeStabilizers.length} parity violations.`}
      </div>
    </div>
  );
};

// --- TRANSFORMER DECODER DIAGRAM ---
export const TransformerDecoderDiagram: React.FC = () => {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
        setStep(s => (s + 1) % 4);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col items-center p-8 bg-[#F5F4F0] rounded-xl border border-stone-200 my-8">
      <h3 className="font-serif text-xl mb-4 text-stone-900">AlphaQubit Architecture</h3>
      <p className="text-sm text-stone-600 mb-6 text-center max-w-md">
        The model processes syndrome history using a recurrent transformer, attending to spatial and temporal correlations.
      </p>

      <div className="relative w-full max-w-lg h-56 bg-white rounded-lg shadow-inner overflow-hidden mb-6 border border-stone-200 flex items-center justify-center gap-8 p-4">
        
        {/* Input Stage */}
        <div className="flex flex-col items-center gap-2">
            <div className={`w-16 h-16 rounded-lg border-2 flex flex-col items-center justify-center transition-colors duration-500 ${step === 0 ? 'border-nobel-gold bg-nobel-gold/10' : 'border-stone-200 bg-stone-50'}`}>
                <div className="grid grid-cols-3 gap-1">
                    {[...Array(9)].map((_, i) => <div key={i} className={`w-2 h-2 rounded-full ${Math.random() > 0.7 ? 'bg-stone-800' : 'bg-stone-300'}`}></div>)}
                </div>
            </div>
            <span className="text-[10px] uppercase font-bold tracking-wider text-stone-500">Syndrome</span>
        </div>

        {/* Arrows */}
        <motion.div animate={{ opacity: step >= 1 ? 1 : 0.3, x: step >= 1 ? 0 : -5 }}>→</motion.div>

        {/* Transformer Stage */}
        <div className="flex flex-col items-center gap-2">
             <div className={`w-24 h-24 rounded-xl border-2 flex flex-col items-center justify-center gap-2 transition-colors duration-500 relative overflow-hidden ${step === 1 || step === 2 ? 'border-stone-800 bg-stone-900 text-white' : 'border-stone-200 bg-stone-50'}`}>
                <Cpu size={24} className={step === 1 || step === 2 ? 'text-nobel-gold animate-pulse' : 'text-stone-300'} />
                {step === 1 && (
                    <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-full h-[1px] bg-nobel-gold absolute top-1/3 animate-ping"></div>
                        <div className="w-full h-[1px] bg-nobel-gold absolute top-2/3 animate-ping delay-75"></div>
                    </div>
                )}
             </div>
             <span className="text-[10px] uppercase font-bold tracking-wider text-stone-500">Transformer</span>
        </div>

        {/* Arrows */}
        <motion.div animate={{ opacity: step >= 3 ? 1 : 0.3, x: step >= 3 ? 0 : -5 }}>→</motion.div>

        {/* Output Stage */}
        <div className="flex flex-col items-center gap-2">
            <div className={`w-16 h-16 rounded-lg border-2 flex flex-col items-center justify-center transition-colors duration-500 ${step === 3 ? 'border-green-500 bg-green-50' : 'border-stone-200 bg-stone-50'}`}>
                {step === 3 ? (
                    <span className="text-2xl font-serif text-green-600">X</span>
                ) : (
                    <span className="text-2xl font-serif text-stone-300">?</span>
                )}
            </div>
            <span className="text-[10px] uppercase font-bold tracking-wider text-stone-500">Correction</span>
        </div>

      </div>

      <div className="flex gap-2">
          {[0, 1, 2, 3].map(s => (
              <div key={s} className={`h-1 rounded-full transition-all duration-300 ${step === s ? 'w-8 bg-nobel-gold' : 'w-2 bg-stone-300'}`}></div>
          ))}
      </div>
    </div>
  );
};

const AnimatedValue = ({ value, color }: { value: number; color: string }) => {
    const spring = useSpring(value, { stiffness: 60, damping: 20 });

    useEffect(() => {
        spring.set(value);
    }, [value, spring]);

    const display = useTransform(spring, (latest) => {
         if (latest < 0.01) return latest.toFixed(4) + '%';
         return latest.toFixed(2) + '%';
    });

    return (
        <motion.div 
            className={`text-sm font-mono font-bold py-1 px-2 rounded backdrop-blur-sm shadow-sm border ${color}`}
        >
            {display}
        </motion.div>
    );
};

// --- PERFORMANCE CHART ---
export const PerformanceMetricDiagram: React.FC = () => {
    const [distance, setDistance] = useState<3 | 5 | 11>(5);
    
    // Values represent Logical Error Rate (approx %).
    const data = {
        3: { mwpm: 3.5, alpha: 2.9 },
        5: { mwpm: 3.6, alpha: 2.75 },
        11: { mwpm: 0.0041, alpha: 0.0009 } 
    };

    const currentData = data[distance];
    // Normalize to max value of current set to visually fill the chart, with some headroom
    const maxVal = Math.max(currentData.mwpm, currentData.alpha) * 1.25;

    return (
        <div className="flex flex-col md:flex-row gap-8 items-center p-8 bg-stone-900 text-stone-100 rounded-xl my-8 border border-stone-800 shadow-lg">
            <div className="flex-1 min-w-[240px]">
                <h3 className="font-serif text-xl mb-2 text-nobel-gold">Performance vs Standard</h3>
                <p className="text-stone-400 text-sm mb-4 leading-relaxed">
                    AlphaQubit consistently achieves lower logical error rates (LER) than the standard Minimum-Weight Perfect Matching (MWPM) decoder.
                </p>
                <div className="flex gap-2 mt-6">
                    {[3, 5, 11].map((d) => (
                        <button 
                            key={d}
                            onClick={() => setDistance(d as any)} 
                            className={`px-3 py-1.5 rounded text-sm font-medium transition-all duration-200 border ${distance === d ? 'bg-nobel-gold text-stone-900 border-nobel-gold' : 'bg-transparent text-stone-400 border-stone-700 hover:border-stone-500 hover:text-stone-200'}`}
                        >
                            Distance {d}
                        </button>
                    ))}
                </div>
                <div className="mt-6 font-mono text-xs text-stone-500 flex items-center gap-2">
                    <BarChart2 size={14} className="text-nobel-gold" /> 
                    <span>LOGICAL ERROR RATE (LOWER IS BETTER)</span>
                </div>
            </div>
            
            <div className="relative w-64 h-72 bg-stone-800/50 rounded-xl border border-stone-700/50 p-6 flex justify-around items-end">
                {/* Background Grid Lines */}
                <div className="absolute inset-0 p-6 flex flex-col justify-between pointer-events-none opacity-10">
                   <div className="w-full h-[1px] bg-stone-400"></div>
                   <div className="w-full h-[1px] bg-stone-400"></div>
                   <div className="w-full h-[1px] bg-stone-400"></div>
                   <div className="w-full h-[1px] bg-stone-400"></div>
                </div>

                {/* MWPM Bar */}
                <div className="w-20 flex flex-col justify-end items-center h-full z-10 relative">
                    {/* Inner container to stack Label on Bar */}
                    <div className="w-full flex flex-col justify-end items-center h-full">
                        <div className="mb-2 z-20">
                            <AnimatedValue value={currentData.mwpm} color="bg-stone-900/90 text-stone-400 border-stone-700/50" />
                        </div>
                        <motion.div 
                            className="w-full bg-stone-600 rounded-t-md border-t border-x border-stone-500/30"
                            initial={{ height: 0 }}
                            animate={{ height: `${(currentData.mwpm / maxVal) * 100}%` }}
                            transition={{ type: "spring", stiffness: 60, damping: 15 }}
                        />
                    </div>
                    <div className="absolute -bottom-8 h-6 flex items-center text-xs font-bold text-stone-500 uppercase tracking-wider">Standard</div>
                </div>

                {/* AlphaQubit Bar */}
                <div className="w-20 flex flex-col justify-end items-center h-full z-10 relative">
                     <div className="w-full flex flex-col justify-end items-center h-full">
                        <div className="mb-2 z-20">
                            <AnimatedValue value={currentData.alpha} color="bg-stone-900/90 text-nobel-gold border-nobel-gold/30" />
                        </div>
                        <motion.div 
                            className="w-full bg-nobel-gold rounded-t-md shadow-[0_0_20px_rgba(197,160,89,0.25)] relative overflow-hidden"
                            initial={{ height: 0 }}
                            animate={{ height: Math.max(1, (currentData.alpha / maxVal) * 100) + '%' }}
                            transition={{ type: "spring", stiffness: 60, damping: 15, delay: 0.1 }}
                        >
                           <div className="absolute inset-0 bg-gradient-to-tr from-transparent to-white/20"></div>
                        </motion.div>
                    </div>
                     <div className="absolute -bottom-8 h-6 flex items-center text-xs font-bold text-nobel-gold uppercase tracking-wider">AlphaQubit</div>
                </div>
            </div>
        </div>
    )
}
