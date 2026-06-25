/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  Users, 
  Briefcase, 
  Cpu, 
  Zap, 
  TrendingUp, 
  ArrowRight,
  Sparkles,
  Search
} from 'lucide-react';

interface Stats {
  totalCandidates: number;
  totalRecruiters: number;
  totalJobs: number;
  bipartiteMatches: number;
  greedyMatches: number;
  unmatchedJobs: number;
  averageBipartiteScore: number;
}

interface StatsDashboardProps {
  stats: Stats;
  onNavigate: (tab: string) => void;
}

export default function StatsDashboard({ stats, onNavigate }: StatsDashboardProps) {
  // Let's calculate nice mock percentages for visual charts
  const matchRatio = stats.totalJobs > 0 
    ? Math.round((stats.bipartiteMatches / stats.totalJobs) * 100) 
    : 0;

  return (
    <div className="space-y-6" id="stats-dashboard-container">
      {/* Hero Welcome banner */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 rounded-2xl p-6 text-white shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <span className="bg-indigo-500/20 text-indigo-300 text-xs px-2.5 py-1 rounded-full font-mono font-semibold uppercase tracking-wider">
            DAA Academic Capstone Project
          </span>
          <h1 className="text-2xl font-bold tracking-tight mt-2 text-white">
            Dynamic Skill-Based Job Matcher
          </h1>
          <p className="text-slate-300 text-sm mt-1 max-w-2xl">
            Intelligent career pairing engine combining Bipartite Graph Max Cardinality Augmentation 
            (Ford-Fulkerson) and Greedy Local-Weight Optimization with interactive visualization.
          </p>
        </div>
        <button 
          onClick={() => onNavigate('visualizer')}
          className="bg-white text-slate-900 font-semibold text-sm px-4 py-2.5 rounded-xl hover:bg-slate-100 transition shadow-lg flex items-center gap-2 cursor-pointer"
        >
          <Cpu size={16} />
          Visualize Graph Matching
          <ArrowRight size={14} className="text-slate-600" />
        </button>
      </div>

      {/* Bento Grid Analytics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-200 transition hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500 font-semibold uppercase tracking-wide">Candidates</span>
            <div className="bg-indigo-50 text-indigo-600 p-2 rounded-lg">
              <Users size={16} />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-bold text-slate-900">{stats.totalCandidates}</h3>
            <p className="text-xs text-slate-400 mt-1 flex items-center gap-1">
              Active student & dev pool
            </p>
          </div>
        </div>

        <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-200 transition hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500 font-semibold uppercase tracking-wide">Jobs Posted</span>
            <div className="bg-emerald-50 text-emerald-600 p-2 rounded-lg">
              <Briefcase size={16} />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-bold text-slate-900">{stats.totalJobs}</h3>
            <p className="text-xs text-slate-400 mt-1 flex items-center gap-1">
              Requiring specific skill-sets
            </p>
          </div>
        </div>

        <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-200 transition hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500 font-semibold uppercase tracking-wide">Max Matching (DAA)</span>
            <div className="bg-purple-50 text-purple-600 p-2 rounded-lg">
              <Cpu size={16} />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-bold text-slate-900">{stats.bipartiteMatches} Pairs</h3>
            <p className="text-xs text-purple-500 font-semibold mt-1 flex items-center gap-1">
              <Sparkles size={12} /> Optimization: 100% Cardinality
            </p>
          </div>
        </div>

        <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-200 transition hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500 font-semibold uppercase tracking-wide">Greedy Matches</span>
            <div className="bg-cyan-50 text-cyan-600 p-2 rounded-lg">
              <Zap size={16} />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-bold text-slate-900">{stats.greedyMatches} Pairs</h3>
            <p className="text-xs text-cyan-600 font-semibold mt-1">
              Sorted heuristic weight pairing
            </p>
          </div>
        </div>
      </div>

      {/* Algorithmic Comparison Panel */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Left Card: Cardinality Comparison */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
          <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <TrendingUp className="text-indigo-600" size={18} />
            Algorithmic Cardinality Analysis
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            DAA Theory Proof: Greedily matching local maximum weights can steal edges from nearby candidates, reducing total global matches compared to Max Bipartite matching.
          </p>

          <div className="mt-6 space-y-4">
            {/* Bipartite Graph bar */}
            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                <span>Maximum Bipartite (Ford-Fulkerson)</span>
                <span>{stats.bipartiteMatches} of {stats.totalJobs} jobs filled ({matchRatio}%)</span>
              </div>
              <div className="w-full bg-slate-100 h-3.5 rounded-full overflow-hidden">
                <div 
                  className="bg-emerald-500 h-full rounded-full transition-all duration-500" 
                  style={{ width: `${stats.totalJobs > 0 ? (stats.bipartiteMatches / stats.totalJobs) * 100 : 0}%` }}
                />
              </div>
              <span className="text-[10px] text-emerald-600 font-mono mt-1 block">
                ✓ Guarantees maximum possible unique placements. Time Complexity: O(V·E)
              </span>
            </div>

            {/* Greedy bar */}
            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                <span>Greedy Ranking Heuristic</span>
                <span>{stats.greedyMatches} of {stats.totalJobs} jobs filled ({stats.totalJobs > 0 ? Math.round((stats.greedyMatches / stats.totalJobs) * 100) : 0}%)</span>
              </div>
              <div className="w-full bg-slate-100 h-3.5 rounded-full overflow-hidden">
                <div 
                  className="bg-cyan-500 h-full rounded-full transition-all duration-500" 
                  style={{ width: `${stats.totalJobs > 0 ? (stats.greedyMatches / stats.totalJobs) * 100 : 0}%` }}
                />
              </div>
              <span className="text-[10px] text-cyan-600 font-mono mt-1 block">
                ⚠ Sub-optimal cardinalities possible. Time Complexity: O(E log E)
              </span>
            </div>
          </div>

          <div className="mt-6 bg-slate-50 rounded-lg p-3.5 border border-slate-200">
            <h4 className="text-xs font-bold text-slate-800">Mathematical Observation</h4>
            <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
              When a unique candidate shares overlap splits, the **Bipartite Matching** uses augmenting paths to reassign matched resources dynamically, while **Greedy** remains locked into its initial highest choice, demonstrating suboptimal cardinality in dense match models.
            </p>
          </div>
        </div>

        {/* Right Card: Dynamic Skill Gap Heatmap Overview */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Sparkles className="text-indigo-600" size={18} />
              Optimization metrics and Match Fit
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Current index of active fit percentages computed dynamically across database.
            </p>

            <div className="grid grid-cols-2 gap-4 mt-6">
              <div className="bg-slate-50 rounded-xl p-4 text-center border border-slate-200">
                <div className="text-slate-500 text-[10px] font-semibold uppercase tracking-wider">Average Skill Fit</div>
                <div className="text-3xl font-extrabold text-indigo-600 mt-1">{stats.averageBipartiteScore}%</div>
                <div className="text-[10px] text-slate-400 mt-1">Across all matching edges</div>
              </div>

              <div className="bg-slate-50 rounded-xl p-4 text-center border border-slate-200">
                <div className="text-slate-500 text-[10px] font-semibold uppercase tracking-wider">Unmatched Jobs</div>
                <div className="text-3xl font-extrabold text-amber-600 mt-1">{stats.unmatchedJobs}</div>
                <div className="text-[10px] text-slate-400 mt-1">Due to skill deficiencies</div>
              </div>
            </div>
          </div>

          <div className="mt-6 border-t border-slate-200 pt-4 flex gap-4 text-xs font-semibold">
            <button 
              onClick={() => onNavigate('candidates')}
              className="flex-1 text-center bg-indigo-50 text-indigo-600 py-2.5 rounded-lg hover:bg-indigo-100 transition cursor-pointer"
            >
              Candidate List
            </button>
            <button 
              onClick={() => onNavigate('recruiter')}
              className="flex-1 text-center bg-emerald-50 text-emerald-600 py-2.5 rounded-lg hover:bg-emerald-100 transition cursor-pointer"
            >
              Post a New Job
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
