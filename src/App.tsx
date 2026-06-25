/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  Users, 
  Briefcase, 
  Cpu, 
  BookOpen, 
  Github, 
  GraduationCap 
} from 'lucide-react';
import StatsDashboard from './components/StatsDashboard';
import CandidatePortal from './components/CandidatePortal';
import RecruiterPortal from './components/RecruiterPortal';
import GraphVisualizer from './components/GraphVisualizer';
import AcademicsReport from './components/AcademicsReport';
import { Candidate, Job } from './types';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [recruiters, setRecruiters] = useState<any[]>([]);
  const [stats, setStats] = useState({
    totalCandidates: 0,
    totalRecruiters: 0,
    totalJobs: 0,
    bipartiteMatches: 0,
    greedyMatches: 0,
    unmatchedJobs: 0,
    averageBipartiteScore: 0
  });

  const fetchData = async () => {
    try {
      const [candRes, jobRes, recRes, statsRes] = await Promise.all([
        fetch('/api/candidates'),
        fetch('/api/jobs'),
        fetch('/api/recruiters'),
        fetch('/api/admin/stats')
      ]);

      const [cands, jbs, recs, statistics] = await Promise.all([
        candRes.json(),
        jobRes.json(),
        recRes.json(),
        statsRes.json()
      ]);

      setCandidates(cands);
      setJobs(jbs);
      setRecruiters(recs);
      setStats(statistics);
    } catch (err) {
      console.error("Error loading application state:", err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleUpdateCandidate = async (updatedCand: Candidate) => {
    try {
      const res = await fetch(`/api/candidates/${updatedCand.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedCand)
      });
      if (res.ok) {
        await fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddCandidate = async (newCand: Omit<Candidate, 'id'>) => {
    try {
      const res = await fetch('/api/candidates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newCand)
      });
      if (res.ok) {
        await fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddJob = async (newJob: Omit<Job, 'id' | 'recruiterName' | 'recruiterCompany' | 'createdAt'>) => {
    try {
      const res = await fetch('/api/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newJob)
      });
      if (res.ok) {
        await fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="flex flex-col lg:flex-row h-screen w-full bg-slate-50 font-sans text-slate-900 overflow-hidden" id="jobmatcher-root-app">
      
      {/* 1. Left Sidebar Navigation Container */}
      <aside className="w-full lg:w-64 bg-slate-900 flex flex-col border-b lg:border-b-0 lg:border-r border-slate-800 shrink-0 select-none">
        
        {/* Brand Header */}
        <div className="p-5 lg:p-6 flex items-center justify-between lg:justify-start gap-3">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-indigo-500 rounded flex items-center justify-center">
              <Cpu className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-white font-bold tracking-tight text-lg leading-none">
                GraphMatch <span className="text-indigo-400">Pro</span>
              </h1>
              <span className="text-[9px] text-slate-400 font-mono tracking-widest leading-none block uppercase mt-1">
                Bipartite Skill Matcher
              </span>
            </div>
          </div>
          
          {/* Academic Badge for mobile */}
          <div className="lg:hidden flex items-center gap-1 bg-slate-800 text-slate-300 font-semibold text-[9px] uppercase tracking-wider px-2 py-1 rounded-full">
            <GraduationCap size={11} className="text-slate-400" />
            <span>DAA Core</span>
          </div>
        </div>

        {/* Navigation Tab Links (Dynamic Highlight) */}
        <nav className="flex lg:flex-col lg:flex-1 px-3 lg:px-4 py-2 lg:py-0 space-x-1 lg:space-x-0 lg:space-y-1 overflow-x-auto lg:overflow-x-visible no-scrollbar">
          <button 
            onClick={() => setActiveTab('dashboard')}
            className={`flex items-center gap-3 px-4 py-3 text-xs font-semibold rounded-md transition-all duration-150 shrink-0 cursor-pointer w-auto lg:w-full text-left ${
              activeTab === 'dashboard' 
                ? 'bg-indigo-600 text-white shadow-sm' 
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <BarChart3 size={16} />
            <span>Dashboard</span>
          </button>
          
          <button 
            onClick={() => setActiveTab('candidates')}
            className={`flex items-center gap-3 px-4 py-3 text-xs font-semibold rounded-md transition-all duration-150 shrink-0 cursor-pointer w-auto lg:w-full text-left ${
              activeTab === 'candidates' 
                ? 'bg-indigo-600 text-white shadow-sm' 
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Users size={16} />
            <span>Candidates</span>
          </button>

          <button 
            onClick={() => setActiveTab('recruiter')}
            className={`flex items-center gap-3 px-4 py-3 text-xs font-semibold rounded-md transition-all duration-150 shrink-0 cursor-pointer w-auto lg:w-full text-left ${
              activeTab === 'recruiter' 
                ? 'bg-indigo-600 text-white shadow-sm' 
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Briefcase size={16} />
            <span>Jobs Portal</span>
          </button>

          <button 
            onClick={() => setActiveTab('visualizer')}
            className={`flex items-center gap-3 px-4 py-3 text-xs font-semibold rounded-md transition-all duration-150 shrink-0 cursor-pointer w-auto lg:w-full text-left ${
              activeTab === 'visualizer' 
                ? 'bg-indigo-600 text-white shadow-sm' 
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Cpu size={16} />
            <span>Visualizer</span>
          </button>

          <button 
            onClick={() => setActiveTab('academics')}
            className={`flex items-center gap-3 px-4 py-3 text-xs font-semibold rounded-md transition-all duration-150 shrink-0 cursor-pointer w-auto lg:w-full text-left ${
              activeTab === 'academics' 
                ? 'bg-indigo-600 text-white shadow-sm' 
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <BookOpen size={16} />
            <span>DAA Docs</span>
          </button>
        </nav>

        {/* Matching Engine Core active status sticker panel */}
        <div className="hidden lg:block mt-auto p-4">
          <div className="p-4 bg-slate-850/50 border border-slate-800 rounded-lg">
            <p className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold">Matching Engine</p>
            <div className="flex items-center gap-2 mt-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <p className="text-xs text-slate-300">DAA Core Active</p>
            </div>
            <div className="text-[9px] text-slate-500 font-mono mt-1">
              v1.0.42 • Ford-Fulkerson
            </div>
          </div>
        </div>
      </aside>

      {/* 2. Right Main Layout Area */}
      <main className="flex-1 flex flex-col h-full overflow-hidden">
        
        {/* Right Header Navigation Panel */}
        <header className="h-16 bg-white border-b border-slate-200 px-6 lg:px-8 flex items-center justify-between shadow-sm shrink-0">
          <div className="flex items-center gap-2 text-xs lg:text-sm font-semibold select-none">
            <span className="text-slate-400 font-medium">Dashboard</span>
            <span className="text-slate-300">/</span>
            <span className="text-slate-900 font-bold capitalize">
              {activeTab === 'academics' ? 'DAA Thesis Documentation' : `${activeTab} interface`}
            </span>
          </div>

          <div className="flex items-center gap-4">
            {/* Academic Capstone center token pill */}
            <div className="hidden md:flex items-center gap-1.5 bg-slate-100 border border-slate-200 rounded-full py-1 px-3">
              <GraduationCap size={13} className="text-slate-500" />
              <span className="text-[9px] text-slate-500 font-semibold uppercase tracking-wider">
                DAA Capstone Center
              </span>
            </div>
            
            {/* Run Algorithm Quick trigger indicator */}
            <button 
              onClick={() => setActiveTab('visualizer')}
              className="px-3.5 py-1.5 bg-indigo-50 text-indigo-700 text-xs font-semibold rounded-md border border-indigo-100 hover:bg-indigo-100 transition duration-150 cursor-pointer"
            >
              Analyze Graph Visuals
            </button>
            <div className="w-8 h-8 rounded-full bg-slate-200 border-2 border-indigo-500 shrink-0 shadow-inner flex items-center justify-center font-bold text-xs text-slate-700 select-none" title="Evaluator Profile">
              EV
            </div>
          </div>
        </header>

        {/* 3. Outer Workspace Scrollable Frame inside Main */}
        <div className="flex-1 overflow-y-auto p-4 lg:p-6 space-y-6">
          
          {/* Render Active Segment */}
          <div className="max-w-7xl mx-auto">
            {activeTab === 'dashboard' && (
              <StatsDashboard 
                stats={stats} 
                onNavigate={(tab) => setActiveTab(tab)} 
              />
            )}
            
            {activeTab === 'candidates' && (
              <CandidatePortal 
                candidates={candidates} 
                onUpdateCandidate={handleUpdateCandidate}
                onAddCandidate={handleAddCandidate}
                jobs={jobs}
              />
            )}

            {activeTab === 'recruiter' && (
              <RecruiterPortal 
                jobs={jobs}
                candidates={candidates}
                onAddJob={handleAddJob}
                recruiters={recruiters}
              />
            )}

            {activeTab === 'visualizer' && (
              <GraphVisualizer 
                candidates={candidates}
                jobs={jobs}
              />
            )}

            {activeTab === 'academics' && (
              <AcademicsReport />
            )}
          </div>

          {/* Golden DAA Live Console feed at bottom of workspace */}
          <div className="max-w-7xl mx-auto pt-2">
            <div className="bg-slate-900 rounded-xl p-4 font-mono text-[10px] text-emerald-400 shadow-lg border border-slate-800 overflow-hidden flex flex-col sm:flex-row items-center justify-between gap-2.5">
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-4 w-full sm:w-auto">
                <span className="text-slate-500 font-semibold shrink-0">[09:42:01] DAA MATCH LOGS:</span>
                <div className="flex flex-wrap gap-2 text-emerald-400">
                  <span className="bg-slate-850 px-1.5 py-0.5 rounded text-emerald-300">Total vertices: {candidates.length + jobs.length}</span>
                  <span className="bg-slate-850 px-1.5 py-0.5 rounded text-emerald-300">Matching algorithm: Maximum Bipartite Flow</span>
                  <span className="text-indigo-400 animate-pulse font-bold">• Active status computation live</span>
                </div>
              </div>
              <div className="text-slate-500 text-right w-full sm:w-auto shrink-0 font-sans text-[9px] uppercase tracking-wider font-semibold">
                DAA Senior Evaluation Engine • v1.0.42
              </div>
            </div>
          </div>

          {/* Simple Footer inside main scroll area */}
          <footer className="pt-6 pb-2 text-center text-slate-400 text-xs border-t border-slate-200">
            <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-2">
              <span>
                © 2026 GraphMatch Pro. Created as a senior-tier DAA Academic Capstone Project.
              </span>
              <span className="font-mono text-[10px] text-slate-400 bg-slate-150 px-2 py-0.5 rounded">
                System build: v2.4.0 • Node React Express Architecture
              </span>
            </div>
          </footer>

        </div>
      </main>

    </div>
  );
}
