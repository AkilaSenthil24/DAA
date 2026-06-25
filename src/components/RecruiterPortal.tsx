/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Building, 
  MapPin, 
  Briefcase, 
  Plus, 
  Search, 
  ChevronRight, 
  Star,
  Users,
  GitCommit,
  Sparkles
} from 'lucide-react';
import { Job, Candidate } from '../types';

interface RecruiterPortalProps {
  jobs: Job[];
  candidates: Candidate[];
  onAddJob: (newJob: Omit<Job, 'id' | 'recruiterName' | 'recruiterCompany' | 'createdAt'>) => void;
  recruiters: any[];
}

export default function RecruiterPortal({ 
  jobs, 
  candidates, 
  onAddJob,
  recruiters 
}: RecruiterPortalProps) {
  const [selectedJob, setSelectedJob] = useState<Job | null>(jobs[0] || null);
  const [isCreating, setIsCreating] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  
  // Job Creator form state
  const [form, setForm] = useState({
    title: "",
    recruiterId: recruiters[0]?.id || "rec-1",
    description: "",
    requiredSkillsStr: "",
    experienceLevel: "Mid",
    location: "Bengaluru",
    salary: "₹15,00,000 - ₹18,00,000"
  });

  const handlePostJob = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title || !form.requiredSkillsStr) return;

    onAddJob({
      title: form.title,
      recruiterId: form.recruiterId,
      description: form.description,
      requiredSkills: form.requiredSkillsStr.split(",").map(s => s.trim()).filter(Boolean),
      experienceLevel: form.experienceLevel,
      location: form.location,
      salary: form.salary
    });

    setIsCreating(false);
    // Reset form
    setForm({
      title: "",
      recruiterId: recruiters[0]?.id || "rec-1",
      description: "",
      requiredSkillsStr: "",
      experienceLevel: "Mid",
      location: "Bengaluru",
      salary: "₹15,00,000 - ₹18,00,000"
    });
  };

  const filteredJobs = jobs.filter(j => 
    j.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    j.recruiterCompany.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="recruiter-portal">
      {/* 1. Left Column: Jobs Feed with Posting option */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-5 flex flex-col h-[650px] overflow-hidden">
        <div className="flex justify-between items-center mb-4">
          <h2 className="font-bold text-slate-800 text-base">Active Postings</h2>
          <button 
            onClick={() => setIsCreating(!isCreating)}
            className="text-xs bg-emerald-50 text-emerald-600 font-semibold px-2.5 py-1.5 rounded-lg flex items-center gap-1 hover:bg-emerald-100 transition cursor-pointer"
          >
            <Plus size={14} /> Post Job
          </button>
        </div>

        {/* Search input to narrow down */}
        <div className="relative mb-3">
          <input 
            type="text" 
            placeholder="Search job postings..." 
            className="w-full text-xs border border-slate-200 pl-8 pr-3 py-2 rounded-lg bg-slate-50 focus:bg-white focus:outline-emerald-500 font-mono"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
          />
          <Search size={14} className="text-slate-400 absolute left-2.5 top-2.5" />
        </div>

        {isCreating ? (
          <form onSubmit={handlePostJob} className="space-y-3 shadow-inner rounded-xl p-0.5 overflow-y-auto pr-1 flex-1">
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1">
              <Building size={14} /> Establish Job Requirement
            </h3>
            
            <div>
              <label className="text-[10px] uppercase font-bold text-slate-400">Recruiting Officer</label>
              <select 
                className="w-full text-xs border border-slate-200 rounded p-2 bg-white mt-0.5"
                value={form.recruiterId}
                onChange={e => setForm({...form, recruiterId: e.target.value})}
              >
                {recruiters.map(r => (
                  <option key={r.id} value={r.id}>{r.name} ({r.company})</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[10px] uppercase font-bold text-slate-400">Job Role Title</label>
              <input 
                type="text" 
                required
                className="w-full text-xs border border-slate-200 rounded p-2 focus:outline-emerald-500 mt-0.5" 
                placeholder="E.g., Senior Node Developer"
                value={form.title}
                onChange={e => setForm({...form, title: e.target.value})}
              />
            </div>

            <div>
              <label className="text-[10px] uppercase font-bold text-slate-400">Required Skill Nodes (Comma-separated)</label>
              <input 
                type="text" 
                required
                className="w-full text-xs border border-slate-200 rounded p-2 focus:outline-emerald-500 mt-0.5 font-mono" 
                placeholder="Typescript, AWS, Docker"
                value={form.requiredSkillsStr}
                onChange={e => setForm({...form, requiredSkillsStr: e.target.value})}
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[10px] uppercase font-bold text-slate-400">Skill Level</label>
                <select 
                  className="w-full text-xs border border-slate-200 rounded p-2 bg-white mt-0.5"
                  value={form.experienceLevel}
                  onChange={e => setForm({...form, experienceLevel: e.target.value})}
                >
                  <option value="Junior">Junior Required</option>
                  <option value="Mid">Mid-Level Required</option>
                  <option value="Senior">Senior Lead</option>
                </select>
              </div>
              <div>
                <label className="text-[10px] uppercase font-bold text-slate-400">Salary Package</label>
                <input 
                  type="text" 
                  className="w-full text-xs border border-slate-200 rounded p-2 focus:outline-emerald-500 mt-0.5" 
                  placeholder="₹18,00,000 - ₹24,00,000"
                  value={form.salary}
                  onChange={e => setForm({...form, salary: e.target.value})}
                />
              </div>
            </div>

            <div>
              <label className="text-[10px] uppercase font-bold text-slate-400">Locations</label>
              <input 
                type="text" 
                className="w-full text-xs border border-slate-200 rounded p-2 focus:outline-emerald-500 mt-0.5" 
                placeholder="Bengaluru (Remote)"
                value={form.location}
                onChange={e => setForm({...form, location: e.target.value})}
              />
            </div>

            <div>
              <label className="text-[10px] uppercase font-bold text-slate-400">Job Description summary</label>
              <textarea 
                className="w-full text-xs border border-slate-200 rounded mt-0.5 p-2 h-16"
                placeholder="Key roles and tech stack details..."
                value={form.description}
                onChange={e => setForm({...form, description: e.target.value})}
              />
            </div>

            <div className="flex gap-2 border-t border-slate-100 pt-3">
              <button 
                type="button" 
                onClick={() => setIsCreating(false)}
                className="flex-1 text-slate-500 bg-slate-100 text-xs py-2 rounded font-semibold hover:bg-slate-200 transition cursor-pointer"
              >
                Cancel
              </button>
              <button 
                type="submit" 
                className="flex-1 text-white bg-emerald-600 text-xs py-2 rounded font-semibold hover:bg-emerald-700 transition cursor-pointer"
              >
                Post Job
              </button>
            </div>
          </form>
        ) : (
          <div className="space-y-2 overflow-y-auto flex-1 pr-1">
            {filteredJobs.map(jb => (
              <div 
                key={jb.id}
                onClick={() => setSelectedJob(jb)}
                className={`p-3 rounded-lg border cursor-pointer transition ${
                  selectedJob?.id === jb.id 
                    ? 'border-emerald-500 bg-emerald-50/50' 
                    : 'border-slate-100 hover:border-slate-200 hover:bg-slate-50'
                }`}
              >
                <div className="flex justify-between items-start">
                  <div className="min-w-0 flex-1">
                    <h4 className="font-semibold text-slate-800 text-xs truncate leading-tight">{jb.title}</h4>
                    <p className="text-[10px] font-medium text-slate-500 mt-0.5">{jb.recruiterCompany} • {jb.location}</p>
                  </div>
                  <span className="text-[9px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-mono font-bold">
                    {jb.experienceLevel}
                  </span>
                </div>
                <div className="flex gap-1 flex-wrap mt-2">
                  {jb.requiredSkills.map((s, idx) => (
                    <span key={idx} className="bg-slate-50 text-slate-500 font-semibold border border-slate-100 text-[8px] px-1 rounded font-mono">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 2. Middle Column: Job Specifications and Descriptions */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-5 flex flex-col h-[650px] overflow-y-auto">
        {selectedJob ? (
          <div className="space-y-4">
            <div className="flex justify-between items-start pb-3 border-b border-slate-100">
              <div>
                <h3 className="font-bold text-slate-800 text-base leading-tight">{selectedJob.title}</h3>
                <p className="text-xs text-slate-500 mt-1 flex items-center gap-1 font-mono">
                  <Building size={12} /> {selectedJob.recruiterCompany}
                </p>
                <p className="text-[10px] text-slate-400 mt-0.5 flex items-center gap-1 font-mono">
                  <MapPin size={12} /> {selectedJob.location} • {selectedJob.salary}
                </p>
              </div>
              <span className="bg-emerald-50 text-emerald-600 font-semibold font-mono text-[9px] px-2 py-0.5 rounded-full">
                ID: {selectedJob.id}
              </span>
            </div>

            <div className="space-y-2">
              <h4 className="font-bold text-slate-705 text-xs uppercase tracking-wider">Job description</h4>
              <p className="text-xs text-slate-600 leading-relaxed bg-slate-50/50 p-2.5 rounded-lg border border-slate-100">
                {selectedJob.description || "No specific roles outlined yet. Matching relies purely on essential skills nodes."}
              </p>
            </div>

            {/* Required Skills list */}
            <div>
              <h4 className="font-bold text-slate-705 text-xs uppercase tracking-wider mb-2">Technical stack nodes Required</h4>
              <div className="flex flex-wrap gap-1.5">
                {selectedJob.requiredSkills.map((s, idx) => (
                  <span key={idx} className="bg-emerald-50 border border-emerald-100 text-emerald-800 font-semibold text-xs px-2.5 py-1 rounded-md font-mono">
                    {s}
                  </span>
                ))}
              </div>
            </div>

            {/* Recruiter profile */}
            <div className="border border-slate-100 rounded-lg p-3 bg-slate-50 flex items-center gap-3">
              <div className="bg-indigo-100 text-indigo-700 rounded-full w-8 h-8 flex items-center justify-center font-bold text-xs uppercase">
                {selectedJob.recruiterName.slice(0, 2)}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-700 leading-tight">Posted by {selectedJob.recruiterName}</p>
                <p className="text-[10px] text-slate-400 truncate mt-0.5">Recruiting Officer • {selectedJob.recruiterCompany}</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-slate-400">
            <Briefcase size={40} className="text-slate-300" />
            <p className="text-sm font-semibold mt-2">Pick an active posting to read details</p>
          </div>
        )}
      </div>

      {/* 3. Right Column: Qualified Applicants according to skill fit */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-5 flex flex-col h-[650px] overflow-hidden">
        <h2 className="font-bold text-slate-800 text-base mb-3 flex items-center justify-between">
          <span>Matching Candidates</span>
          <span className="text-[10px] font-mono text-emerald-600 font-semibold uppercase tracking-wider">Candidate Fit</span>
        </h2>

        {selectedJob ? (
          <div className="overflow-y-auto flex-1 space-y-3.5 pr-1">
            <p className="text-[11px] text-slate-500 bg-emerald-50/40 p-2.5 rounded-lg border border-emerald-100/50">
              List of candidates who fulfill the minimum skill overlaps sorted in descending order of score.
            </p>

            {candidates.map(cand => {
              // Calculate overlap
              const jobSkills = selectedJob.requiredSkills.map(s => s.toLowerCase().trim());
              const candSkills = cand.skills.map(s => s.toLowerCase().trim());
              
              const matching = jobSkills.filter(s => candSkills.includes(s));
              const score = jobSkills.length > 0 ? Math.round((matching.length / jobSkills.length) * 100) : 0;
              const missing = selectedJob.requiredSkills.filter(s => !candSkills.includes(s.toLowerCase().trim()));

              return (
                <div key={cand.id} className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <img 
                        src={cand.avatarUrl} 
                        alt={cand.name}
                        className="w-7 h-7 rounded-full object-cover border border-slate-200" 
                      />
                      <div className="min-w-0">
                        <h4 className="font-bold text-slate-800 text-xs truncate leading-none">{cand.name}</h4>
                        <span className="text-[8px] text-slate-400 font-mono">{cand.education.degree}</span>
                      </div>
                    </div>
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded font-mono ${
                      score >= 60 ? 'bg-emerald-150 text-emerald-800' :
                      score >= 30 ? 'bg-amber-150 text-amber-800' :
                      'bg-slate-200 text-slate-500'
                    }`}>
                      {score}% Fit
                    </span>
                  </div>

                  <div className="mt-2.5">
                    <span className="text-[8px] text-slate-400 font-bold uppercase tracking-wider">Acquired overlaps:</span>
                    <div className="flex gap-1 flex-wrap mt-1">
                      {selectedJob.requiredSkills.map((s, idx) => {
                        const hasIt = candSkills.includes(s.toLowerCase().trim());
                        return (
                          <span 
                            key={idx} 
                            className={`text-[8.5px] font-mono px-1 py-0.5 rounded leading-none border ${
                              hasIt 
                                ? 'bg-emerald-50 border-emerald-100 text-emerald-700 font-semibold' 
                                : 'bg-slate-100 border-slate-200 text-slate-400'
                            }`}
                          >
                            {s}
                          </span>
                        );
                      })}
                    </div>
                  </div>

                  {missing.length > 0 && (
                    <div className="mt-2 text-[8px] text-slate-500 font-mono">
                      🚨 <span className="font-bold">Missing overlaps:</span> {missing.join(", ")}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center flex-1 text-slate-300">
            <Users size={32} />
            <p className="text-xs font-semibold mt-1">Select a job first</p>
          </div>
        )}
      </div>
    </div>
  );
}
