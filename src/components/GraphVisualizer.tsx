/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  ArrowRight, 
  ArrowLeft, 
  Cpu, 
  Zap, 
  Info, 
  CheckCircle,
  HelpCircle,
  AlertTriangle
} from 'lucide-react';
import { Candidate, Job, MatchResult } from '../types';

interface GraphVisualizerProps {
  candidates: Candidate[];
  jobs: Job[];
}

export default function GraphVisualizer({ candidates, jobs }: GraphVisualizerProps) {
  const [threshold, setThreshold] = useState(50);
  const [selectedAlgo, setSelectedAlgo] = useState<'bipartite' | 'greedy'>('bipartite');
  const [matchResult, setMatchResult] = useState<MatchResult | null>(null);
  const [loading, setLoading] = useState(false);

  // Stepper state for algorithmic tracing
  const [traceIndex, setTraceIndex] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hoveredNode, setHoveredNode] = useState<{ id: string; type: 'cand' | 'job' } | null>(null);

  // Fetch match outputs
  const fetchMatching = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/matching/${selectedAlgo}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ threshold })
      });
      const data = await response.json();
      setMatchResult(data);
      setTraceIndex(-1); // Reset tracing
      setIsPlaying(false);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMatching();
  }, [selectedAlgo, threshold, candidates, jobs]);

  // Autoplay intervals
  useEffect(() => {
    let interval: any = null;
    if (isPlaying && matchResult) {
      interval = setInterval(() => {
        setTraceIndex(prev => {
          if (prev >= matchResult.trace.length - 1) {
            setIsPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, 1400); // Elegant pace
    }
    return () => clearInterval(interval);
  }, [isPlaying, matchResult]);

  // SVG Dimension positions
  const height = 480;
  const width = 640;
  const paddingY = 50;

  // Compute node coordinates dynamically
  const candCount = candidates.length;
  const jobCount = jobs.length;

  const candYInterval = candCount > 1 ? (height - 2 * paddingY) / (candCount - 1) : 0;
  const jobYInterval = jobCount > 1 ? (height - 2 * paddingY) / (jobCount - 1) : 0;

  const candidateNodes = candidates.map((cand, idx) => ({
    id: cand.id,
    name: cand.name,
    skills: cand.skills,
    x: 100,
    y: paddingY + idx * (candCount === 1 ? (height - 2 * paddingY) / 2 : candYInterval)
  }));

  const jobNodes = jobs.map((jb, idx) => ({
    id: jb.id,
    title: jb.title,
    requiredSkills: jb.requiredSkills,
    company: jb.recruiterCompany,
    x: width - 100,
    y: paddingY + idx * (jobCount === 1 ? (height - 2 * paddingY) / 2 : jobYInterval)
  }));

  // Match score pre-checking logic helper
  const getScore = (cId: string, jId: string) => {
    const c = candidates.find(cand => cand.id === cId);
    const j = jobs.find(jb => jb.id === jId);
    if (!c || !j) return 0;
    
    const cs = c.skills.map(s => s.toLowerCase().trim());
    const js = j.requiredSkills.map(s => s.toLowerCase().trim());
    const matching = js.filter(s => cs.includes(s));
    return js.length > 0 ? Math.round((matching.length / js.length) * 100) : 0;
  };

  // Extract the matching state at the current trace step index
  const getCurrentPairs = () => {
    if (!matchResult || traceIndex === -1) {
      return matchResult ? matchResult.pairs.map(p => ({ cId: p.candidateId, jId: p.jobId })) : [];
    }
    const currentStep = matchResult.trace[traceIndex];
    if (!currentStep || !currentStep.state) return [];
    
    const pairs: { cId: string; jId: string }[] = [];
    const stateMatching = currentStep.state.matching || currentStep.state; // Handles different key schemas in outputs

    Object.keys(stateMatching).forEach(key => {
      // Key can be jobId or candidateId. In our server Bipartite traces, matchJob stores mapped candidateIds.
      // E.g., matchJob[jId] = cId
      if (key.startsWith('job-')) {
        const cId = (stateMatching as any)[key];
        if (cId) pairs.push({ cId, jId: key });
      } else if (key.startsWith('cand-')) {
        const jId = (stateMatching as any)[key];
        if (jId) pairs.push({ cId: key, jId });
      }
    });
    return pairs;
  };

  const activePairs = getCurrentPairs();
  const currentTraceStep = matchResult && traceIndex >= 0 ? matchResult.trace[traceIndex] : null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="algorithm-matching-visualizer">
      
      {/* LEFT COLUMN: controls & stats breakdown (5 cols) */}
      <div className="lg:col-span-5 space-y-5">
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <h3 className="font-bold text-slate-800 text-sm">Algorithmic Settings</h3>
            <span className="bg-slate-100 text-slate-600 font-bold px-2 py-0.5 rounded font-mono text-[9px]">
              Active Threshold: {threshold}%
            </span>
          </div>

          {/* Selector */}
          <div className="space-y-2">
            <label className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Algorithm Heuristic</label>
            <div className="grid grid-cols-2 gap-2">
              <button 
                onClick={() => setSelectedAlgo('bipartite')}
                className={`py-2 px-3 text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 cursor-pointer border ${
                  selectedAlgo === 'bipartite' 
                    ? 'bg-slate-900 border-slate-900 text-white shadow-md' 
                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Cpu size={14} /> Maximum Bipartite
              </button>
              <button 
                onClick={() => setSelectedAlgo('greedy')}
                className={`py-2 px-3 text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 cursor-pointer border ${
                  selectedAlgo === 'greedy' 
                    ? 'bg-slate-900 border-slate-900 text-white shadow-md' 
                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Zap size={14} /> Greedy Ranking
              </button>
            </div>
          </div>

          {/* Threshold controller slider */}
          <div className="space-y-1">
            <div className="flex justify-between text-xs text-slate-600">
              <span className="font-semibold">Minimum Compatibility Edge Weight:</span>
              <span className="font-mono font-bold text-indigo-600">{threshold}%</span>
            </div>
            <input 
              type="range" 
              min="30" 
              max="90" 
              step="10"
              className="w-full accent-slate-900 h-1 bg-slate-100 rounded-lg cursor-pointer"
              value={threshold}
              onChange={e => setThreshold(Number(e.target.value))}
            />
            <p className="text-[9px] text-slate-400">
              Bipartite graph edges are dynamically created only between candidates and jobs with a score ≥ than this.
            </p>
          </div>
        </div>

        {/* Trace Controller panel */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="font-bold text-slate-800 text-sm">Algorithmic Search Trace</h3>
              <p className="text-[10px] text-slate-400">Chronological step-by-step execution path</p>
            </div>
            <div className="flex items-center gap-1">
              <button 
                disabled={traceIndex <= -1}
                onClick={() => setTraceIndex(prev => prev - 1)}
                className="p-1 rounded border border-slate-200 hover:bg-slate-50 disabled:opacity-30 cursor-pointer"
                title="Previous step"
              >
                <ArrowLeft size={14} />
              </button>

              <button 
                onClick={() => setIsPlaying(!isPlaying)}
                className="p-1.5 rounded bg-slate-900 text-white hover:bg-slate-800 flex items-center gap-1 text-[10px] uppercase font-bold cursor-pointer"
                title={isPlaying ? "Pause simulation" : "Play simulation"}
              >
                {isPlaying ? <Pause size={10} /> : <Play size={10} />}
                {isPlaying ? "Pause" : "Trace"}
              </button>

              <button 
                disabled={!matchResult || traceIndex >= matchResult.trace.length - 1}
                onClick={() => setTraceIndex(prev => prev + 1)}
                className="p-1 rounded border border-slate-200 hover:bg-slate-50 disabled:opacity-30 cursor-pointer"
                title="Next step"
              >
                <ArrowRight size={14} />
              </button>

              <button 
                onClick={() => {
                  setTraceIndex(-1);
                  setIsPlaying(false);
                }}
                className="p-1 rounded border border-slate-200 hover:bg-slate-50 cursor-pointer"
                title="Reset Matchings"
              >
                <RotateCcw size={14} />
              </button>
            </div>
          </div>

          {/* Stepper progress indicator bar */}
          {matchResult && (
            <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
              <div 
                className="bg-indigo-600 h-full transition-all duration-300"
                style={{ width: `${((traceIndex + 1) / matchResult.trace.length) * 100}%` }}
              />
            </div>
          )}

          {/* Active Step readout */}
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 min-h-[100px] flex items-start gap-2.5">
            <Info size={16} className="text-indigo-600 shrink-0 mt-0.5" />
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">
                {traceIndex === -1 ? "Initialization State" : `Tracing Step ${traceIndex + 1} of ${matchResult?.trace.length}`}
              </p>
              <p className="text-xs font-semibold text-slate-700 leading-relaxed mt-1">
                {traceIndex === -1 
                  ? "Graph fully set. Hover any node to analyze skill overlays and candidate options. Click 'Trace' or the forward arrow to run the algorithm!" 
                  : currentTraceStep?.description}
              </p>
            </div>
          </div>

          {/* Results Summary banner */}
          {matchResult && traceIndex === -1 && (
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 flex items-center justify-between text-xs">
              <div>
                <span className="text-slate-500">Solve Cardinality:</span>
                <span className="font-bold text-slate-800 ml-1.5 font-mono">{matchResult.cardinality} Matching couples</span>
              </div>
              <div>
                <span className="text-slate-500">Average Fit:</span>
                <span className="font-bold text-slate-800 ml-1.5 font-mono">{matchResult.averageScore}%</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* RIGHT COLUMN: GRAPH CANVAS (7 cols) */}
      <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-4 shadow-sm flex flex-col justify-between h-[650px]">
        <div className="flex justify-between items-center text-xs pb-2 border-b border-slate-200">
          <span className="font-bold text-slate-800">Bipartite Visual Layout (C $\iff$ J)</span>
          <div className="flex items-center gap-3 text-[10px] font-semibold text-slate-400">
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-indigo-500"></span> Candidates</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> Jobs</span>
          </div>
        </div>

        {/* SVG Drawing Area */}
        <div className="flex-1 flex items-center justify-center relative overflow-hidden bg-slate-50/50 rounded-xl my-4 border border-slate-200 shadow-inner">
          <svg 
            viewBox={`0 0 ${width} ${height}`} 
            className="w-full h-full max-h-[480px]"
          >
            {/* DEFINE HOVER FILTER GLOOM */}
            <defs>
              <filter id="glow-bipartite">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* DRAW COMPATIBLE PATHWAY EDGES */}
            {candidateNodes.map(cNode => {
              return jobNodes.map(jNode => {
                const score = getScore(cNode.id, jNode.id);
                if (score < threshold) return null; // No edge exists!

                // Determine if this edge is active in current matching state
                const isMatched = activePairs.some(p => p.cId === cNode.id && p.jId === jNode.id);
                
                // Determine step status highlights
                const isStepActive = currentTraceStep && 
                  currentTraceStep.state && 
                  ((currentTraceStep.state.currentCandidate === cNode.id && currentTraceStep.state.currentJob === jNode.id) ||
                   (currentTraceStep.state.currentCandidate === cNode.id && isMatched));

                // Determine opacity during hover focus
                let strokeOpacity = 0.15;
                if (isMatched) strokeOpacity = 0.85;
                
                if (hoveredNode) {
                  if (hoveredNode.type === 'cand' && hoveredNode.id === cNode.id) {
                    strokeOpacity = 0.95;
                  } else if (hoveredNode.type === 'job' && hoveredNode.id === jNode.id) {
                    strokeOpacity = 0.95;
                  } else {
                    strokeOpacity = 0.05; // Fade out other edges
                  }
                }

                // Stroke colors
                let strokeColor = "#cbd5e1"; // default slate
                if (isMatched) {
                  strokeColor = selectedAlgo === 'bipartite' ? "#10b981" : "#06b6d4"; // emerald vs cyan
                }
                if (isStepActive) {
                  strokeColor = "#f59e0b"; // glowing warning amber
                }

                return (
                  <g key={`${cNode.id}-${jNode.id}`}>
                    <line 
                      x1={cNode.x} 
                      y1={cNode.y} 
                      x2={jNode.x} 
                      y2={jNode.y} 
                      stroke={strokeColor}
                      strokeWidth={isMatched ? 3.5 : isStepActive ? 4 : 1.5}
                      strokeOpacity={strokeOpacity}
                      className="transition-all duration-300"
                      filter={isMatched || isStepActive ? "url(#glow-bipartite)" : ""}
                    />
                    {/* Tiny text box describing score on edge if hovered */}
                    {hoveredNode && (
                      (hoveredNode.type === 'cand' && hoveredNode.id === cNode.id) || 
                      (hoveredNode.type === 'job' && hoveredNode.id === jNode.id)
                    ) && (
                      <g transform={`translate(${(cNode.x + jNode.x)/2}, ${(cNode.y + jNode.y)/2})`}>
                        <rect 
                          x={-20} y={-10} width={40} height={16} rx={4} 
                          fill="#1e293b" opacity={0.9} 
                        />
                        <text 
                          fill="#ffffff" fontSize="9" fontWeight="bold" 
                          textAnchor="middle" y={1} fontStyle="mono"
                        >
                          {score}%
                        </text>
                      </g>
                    )}
                  </g>
                );
              });
            })}

            {/* DRAW CANDIDATE NODES (LEFT SIDE) */}
            {candidateNodes.map(cNode => {
              const isNodeActive = currentTraceStep && currentTraceStep.state && currentTraceStep.state.currentCandidate === cNode.id;
              
              const isHovered = hoveredNode?.id === cNode.id;
              const belongsToMatched = activePairs.some(p => p.cId === cNode.id);

              return (
                <g 
                  key={cNode.id}
                  transform={`translate(${cNode.x}, ${cNode.y})`}
                  className="cursor-pointer transition-all duration-300"
                  onMouseEnter={() => setHoveredNode({ id: cNode.id, type: 'cand' })}
                  onMouseLeave={() => setHoveredNode(null)}
                >
                  <circle 
                    r={isNodeActive ? 18 : isHovered ? 15 : 12} 
                    fill={isNodeActive ? "#f59e0b" : belongsToMatched ? "#6366f1" : "#94a3b8"}
                    stroke="#ffffff"
                    strokeWidth={2}
                    className="transition-all duration-300"
                    filter={isNodeActive || isHovered ? "url(#glow-bipartite)" : ""}
                  />
                  {/* Outer circle rings */}
                  <circle 
                    r={isNodeActive ? 23 : 16}
                    fill="none"
                    stroke={isNodeActive ? "#f59e0b" : belongsToMatched ? "#818cf8" : "#cbd5e1"}
                    strokeWidth={1}
                    strokeDasharray={isNodeActive ? "4,4" : ""}
                    opacity={isNodeActive || isHovered ? 1 : 0}
                    className="animate-spin-slow"
                  />
                  {/* Human Node Label text */}
                  <text 
                    x={-18} 
                    y={4} 
                    textAnchor="end" 
                    fill="#334155" 
                    fontSize={isHovered ? "11" : "10"} 
                    fontWeight={isHovered ? "bold" : "600"}
                  >
                    {cNode.name}
                  </text>
                </g>
              );
            })}

            {/* DRAW JOB NODES (RIGHT SIDE) */}
            {jobNodes.map(jNode => {
              const isNodeActive = currentTraceStep && currentTraceStep.state && currentTraceStep.state.currentJob === jNode.id;
              
              const isHovered = hoveredNode?.id === jNode.id;
              const belongsToMatched = activePairs.some(p => p.jId === jNode.id);

              return (
                <g 
                  key={jNode.id}
                  transform={`translate(${jNode.x}, ${jNode.y})`}
                  className="cursor-pointer transition-all duration-300"
                  onMouseEnter={() => setHoveredNode({ id: jNode.id, type: 'job' })}
                  onMouseLeave={() => setHoveredNode(null)}
                >
                  <rect 
                    x={isNodeActive ? -16 : isHovered ? -14 : -11} 
                    y={isNodeActive ? -16 : isHovered ? -14 : -11}
                    width={isNodeActive ? 32 : isHovered ? 28 : 22} 
                    height={isNodeActive ? 32 : isHovered ? 28 : 22}
                    rx={6}
                    fill={isNodeActive ? "#f59e0b" : belongsToMatched ? "#10b981" : "#475569"}
                    stroke="#ffffff"
                    strokeWidth={2}
                    className="transition-all duration-300"
                    filter={isNodeActive || isHovered ? "url(#glow-bipartite)" : ""}
                  />
                  {/* Label */}
                  <text 
                    x={18} 
                    y={4} 
                    textAnchor="start" 
                    fill="#334155" 
                    fontSize={isHovered ? "11" : "10"} 
                    fontWeight={isHovered ? "bold" : "600"}
                  >
                    {jNode.title}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Legend block guides */}
        <div className="border border-slate-200 rounded-lg p-3 bg-slate-50 text-[10px] text-slate-500 grid grid-cols-1 md:grid-cols-2 gap-2 mt-2 font-mono">
          <div>
            <span className="font-bold text-slate-700 uppercase">Interactive nodes:</span> Hover any bubble on left or square on right. Highlight compatibility percentages and explore possible matching pathways.
          </div>
          <div>
            <span className="font-bold text-slate-700 uppercase">Highlighted Edges:</span> Thick green edges demonstrate the Max Cardiac Bipartite pairings, while glowing orange elements follow active step trace!
          </div>
        </div>
      </div>
    </div>
  );
}
