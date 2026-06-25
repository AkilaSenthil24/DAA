/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Terminal, 
  Database, 
  Code, 
  Copy, 
  Check, 
  BookOpen, 
  Layers, 
  Award,
  ChevronDown,
  Activity
} from 'lucide-react';

export default function AcademicsReport() {
  const [academicsData, setAcademicsData] = useState<{ mysqlSchema: string; pythonFlaskCode: string } | null>(null);
  const [copyStatus, setCopyStatus] = useState<'none' | 'sql' | 'python'>('none');

  useEffect(() => {
    fetch('/api/admin/academics')
      .then(res => res.json())
      .then(data => setAcademicsData(data))
      .catch(err => console.error(err));
  }, []);

  const handleCopy = (code: string, type: 'sql' | 'python') => {
    navigator.clipboard.writeText(code);
    setCopyStatus(type);
    setTimeout(() => {
      setCopyStatus('none');
    }, 2000);
  };

  return (
    <div className="space-y-6" id="academics-theory-report">
      {/* 1. Algorithmic Deep-Dive DAA Thesis Section */}
      <div className="bg-white rounded-xl border border-slate-100 p-6 shadow-sm space-y-6">
        <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
          <div className="bg-indigo-50 text-indigo-600 p-2.5 rounded-xl">
            <BookOpen size={20} />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-800">Design & Analysis of Algorithms (DAA) Report</h2>
            <p className="text-xs text-slate-500 font-mono">Academic explanation & performance proof of Bipartite Matching vs Greedy Matching</p>
          </div>
        </div>

        {/* Theoretical cards grids */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
          
          {/* Card A: Max Cardinality Bipartite Matching */}
          <div className="border border-slate-150 rounded-xl p-5 bg-slate-50/50 space-y-3">
            <h3 className="font-bold text-indigo-600 flex items-center gap-2 text-sm">
              <Layers size={16} /> Max Bipartite Matching (Cardinality Optimizer)
            </h3>
            <p className="text-slate-600 leading-relaxed">
              <strong>Objective:</strong> Given a Bipartite Graph <code className="font-mono bg-white px-1 py-0.5 border rounded">G = (L ∪ R, E)</code> where <code className="font-mono bg-white px-1 py-0.5 border rounded">L</code> is a set of Candidates, <code className="font-mono bg-white px-1 py-0.5 border rounded">R</code> is a set of Jobs, and edges represent skill compatibilities ≥ 50%. The goal is to find a matching <code className="font-mono bg-white px-1 py-0.5 border rounded">M</code> of maximum cardinality.
            </p>
            <p className="text-slate-600 leading-relaxed">
              <strong>Algorithmic Mechanism (Augmenting Paths):</strong> By implementing DFS-based path augmentation (augmenting paths), the algorithm searches for a pathway starting at an unmatched Candidate and ending at an unmatched Job. An augmenting path allows the engine to recursively reassign existing assignments.
            </p>
            <div className="p-3 bg-white rounded border border-slate-100 font-mono text-[11px] text-slate-500">
              <p className="font-bold text-slate-800">Complexity Analysis:</p>
              <p className="mt-1"> • Time Complexity: O(V * E) using DFS augmentation</p>
              <p> • Space Complexity: O(V) to cache matching and visit grids</p>
              <p> • Optimality: Mathematical guarantee of maximum cardinality</p>
            </div>
          </div>

          {/* Card B: Greedy Local-Weight Optimization */}
          <div className="border border-slate-150 rounded-xl p-5 bg-slate-50/50 space-y-3">
            <h3 className="font-bold text-cyan-600 flex items-center gap-2 text-sm">
              <Activity size={16} /> Greedy Ranking Heuristic (Score Optimizer)
            </h3>
            <p className="text-slate-600 leading-relaxed">
              <strong>Objective:</strong> Sort all compatible job-placement edges in descending order of skill compatibility score and greedily match nodes, preventing subsequent matches on other edges once paired.
            </p>
            <p className="text-slate-600 leading-relaxed">
              <strong>DAA Defect Proof:</strong> Greedy algorithms make decisions purely on local criteria (highest compatibility weight first) without looking globally. This can lead to a *lower* cardinality matching! 
            </p>
            <p className="text-slate-600 leading-relaxed">
              For example: If Candidacy A matches Job 1 (95%) and Job 2 (80%), and Candidacy B matches Job 1 ONLY (65%).
              A Greedy option pairs Candidate A + Job 1, leaving Job 2 unfilled and Candidate B unmatched (Total matched: 1). Bipartite matching matches A + Job 2 and B + Job 1 (Total matched: 2).
            </p>
            <div className="p-3 bg-white rounded border border-slate-100 font-mono text-[11px] text-slate-500">
              <p className="font-bold text-slate-800">Complexity Analysis:</p>
              <p className="mt-1"> • Sorting: O(E log E) where E = |L| * |R|</p>
              <p> • Matching: O(E) linear iteration scan</p>
              <p> • Total Time: O(E log E)</p>
              <p> • Optimality: Fails total global cardinality guarantee</p>
            </div>
          </div>

        </div>
      </div>

      {/* 2. SQL Schema Download Blueprint Section */}
      <div className="bg-white rounded-xl border border-slate-100 p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <Database size={18} className="text-indigo-600" />
            <h3 className="font-bold text-slate-800 text-sm">MySQL Database Schema</h3>
          </div>
          {academicsData && (
            <button 
              onClick={() => handleCopy(academicsData.mysqlSchema, 'sql')}
              className="text-xs border border-slate-200 hover:bg-slate-50 rounded px-2.5 py-1 flex items-center gap-1.5 transition text-slate-600 font-semibold cursor-pointer"
            >
              {copyStatus === 'sql' ? <Check size={12} className="text-emerald-500" /> : <Copy size={12} />}
              {copyStatus === 'sql' ? "Copied SQL!" : "Copy SQL Script"}
            </button>
          )}
        </div>
        <p className="text-xs text-slate-500 leading-relaxed">
          Standard relational schema utilizing candidates, recruiters, jobs andmatches. Perfect structure to load into MySQL instances for lab deployments.
        </p>
        <div className="bg-slate-900 rounded-xl p-4 overflow-x-auto max-h-[250px] border border-slate-850">
          <pre className="text-white text-[10px] font-mono leading-relaxed">
            {academicsData?.mysqlSchema || "-- Fetching SQL schema..."}
          </pre>
        </div>
      </div>

      {/* 3. Python Flask Controller Download Blueprint Section */}
      <div className="bg-white rounded-xl border border-slate-100 p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <Code size={18} className="text-emerald-600" />
            <h3 className="font-bold text-slate-800 text-sm">Python Flask Algorithmic Controller</h3>
          </div>
          {academicsData && (
            <button 
              onClick={() => handleCopy(academicsData.pythonFlaskCode, 'python')}
              className="text-xs border border-slate-200 hover:bg-slate-50 rounded px-2.5 py-1 flex items-center gap-1.5 transition text-slate-600 font-semibold cursor-pointer"
            >
              {copyStatus === 'python' ? <Check size={12} className="text-emerald-500" /> : <Copy size={12} />}
              {copyStatus === 'python' ? "Copied Code!" : "Copy Python Sript"}
            </button>
          )}
        </div>
        <p className="text-xs text-slate-500 leading-relaxed">
          Python Flask controller implementing DFS path augmentation matching algorithm. Ready-made to execute alongside the React frontend for full local Python setups!
        </p>
        <div className="bg-slate-900 rounded-xl p-4 overflow-x-auto max-h-[250px] border border-slate-850">
          <pre className="text-white text-[10px] font-mono leading-relaxed font-semibold">
            {academicsData?.pythonFlaskCode || "# Fetching Python source..."}
          </pre>
        </div>
      </div>
    </div>
  );
}
