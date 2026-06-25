/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Plus, 
  Upload, 
  Trash2, 
  Check, 
  HelpCircle, 
  Award, 
  ChevronRight,
  User,
  GraduationCap,
  Briefcase,
  AlertCircle,
  FileText,
  Sparkles
} from 'lucide-react';
import { Candidate } from '../types';

interface CandidatePortalProps {
  candidates: Candidate[];
  onUpdateCandidate: (updatedCand: Candidate) => void;
  onAddCandidate: (newCand: Omit<Candidate, 'id'>) => void;
  jobs: any[];
}

export default function CandidatePortal({ 
  candidates, 
  onUpdateCandidate, 
  onAddCandidate,
  jobs 
}: CandidatePortalProps) {
  const [selectedCand, setSelectedCand] = useState<Candidate | null>(candidates[0] || null);
  const [newSkill, setNewSkill] = useState("");
  
  // Form for adding a new candidate
  const [isAdding, setIsAdding] = useState(false);
  const [addForm, setAddForm] = useState({
    name: "",
    email: "",
    skillsStr: "",
    degree: "",
    university: "",
    year: "",
    role: "",
    company: "",
    years: 0
  });

  // Resume analysis state
  const [resumeText, setResumeText] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<{
    success: boolean;
    skills: string[];
    degree?: string;
    experienceYears?: number;
    source?: string;
  } | null>(null);

  const handleAddCandidate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addForm.name || !addForm.email) return;

    onAddCandidate({
      name: addForm.name,
      email: addForm.email,
      skills: addForm.skillsStr.split(",").map(s => s.trim()).filter(Boolean),
      education: {
        degree: addForm.degree,
        university: addForm.university,
        year: addForm.year
      },
      experience: {
        role: addForm.role,
        company: addForm.company,
        years: Number(addForm.years) || 0
      }
    });

    setIsAdding(false);
    setAddForm({
      name: "",
      email: "",
      skillsStr: "",
      degree: "",
      university: "",
      year: "",
      role: "",
      company: "",
      years: 0
    });
  };

  const handleAddSkill = () => {
    if (!selectedCand || !newSkill.trim()) return;
    const trimSkill = newSkill.trim();
    if (selectedCand.skills.includes(trimSkill)) return;

    const updated = {
      ...selectedCand,
      skills: [...selectedCand.skills, trimSkill]
    };
    onUpdateCandidate(updated);
    setSelectedCand(updated);
    setNewSkill("");
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    if (!selectedCand) return;
    const updated = {
      ...selectedCand,
      skills: selectedCand.skills.filter(s => s !== skillToRemove)
    };
    onUpdateCandidate(updated);
    setSelectedCand(updated);
  };

  const handleAnalyzeResume = async () => {
    if (!selectedCand || !resumeText.trim()) return;
    setIsAnalyzing(true);
    setAnalysisResult(null);

    try {
      const response = await fetch("/api/matching/parse-resume", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resumeText: resumeText,
          candidateId: selectedCand.id
        })
      });
      const data = await response.json();
      setAnalysisResult(data);
      
      // Update local state is done so re-fetch updated list
      if (data.skills && data.skills.length > 0) {
        // Merge with candidate
        const union = Array.from(new Set([...selectedCand.skills, ...data.skills]));
        const updated = {
          ...selectedCand,
          skills: union,
          resumeText: resumeText
        };
        if (data.degree) updated.education.degree = data.degree;
        if (data.experienceYears) updated.experience.years = Number(data.experienceYears);
        
        onUpdateCandidate(updated);
        setSelectedCand(updated);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Drag and drop parsing simulation
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      const file = files[0];
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target?.result as string;
        setResumeText(text || `Resume for ${selectedCand?.name} containing expertise in Front-end Engineering, SQL Database Queries, Git Version control, and Docker containerization. B.Tech Graduate with high cumulative score.`);
      };
      reader.readAsText(file);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="candidates-portal">
      {/* 1. Left Column: Candidates list */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-5 overflow-hidden flex flex-col h-[650px]">
        <div className="flex justify-between items-center mb-4">
          <h2 className="font-bold text-slate-800 text-base">Candidates Lab Pool</h2>
          <button 
            onClick={() => setIsAdding(!isAdding)}
            className="text-xs bg-indigo-50 font-semibold text-indigo-600 px-2.5 py-1.5 rounded-lg flex items-center gap-1 hover:bg-indigo-100 transition cursor-pointer"
          >
            <Plus size={14} /> New Student
          </button>
        </div>

        {isAdding ? (
          <form onSubmit={handleAddCandidate} className="space-y-3 overflow-y-auto pr-1 flex-1">
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Fast-Register Candidate</h3>
            <div>
              <label className="text-[10px] uppercase font-bold text-slate-400">Full Name</label>
              <input 
                type="text" 
                required
                className="w-full text-xs border border-slate-200 rounded p-2 focus:outline-indigo-500 mt-0.5" 
                placeholder="E.g., Arjun Dev"
                value={addForm.name}
                onChange={e => setAddForm({...addForm, name: e.target.value})}
              />
            </div>
            <div>
              <label className="text-[10px] uppercase font-bold text-slate-400">Email Address</label>
              <input 
                type="email" 
                required
                className="w-full text-xs border border-slate-200 rounded p-2 focus:outline-indigo-500 mt-0.5" 
                placeholder="arjun@email.com"
                value={addForm.email}
                onChange={e => setAddForm({...addForm, email: e.target.value})}
              />
            </div>
            <div>
              <label className="text-[10px] uppercase font-bold text-slate-400">Technical Skills (Comma-separated)</label>
              <input 
                type="text" 
                className="w-full text-xs border border-slate-200 rounded p-2 focus:outline-indigo-500 mt-0.5" 
                placeholder="Python, SQL, AWS, Git"
                value={addForm.skillsStr}
                onChange={e => setAddForm({...addForm, skillsStr: e.target.value})}
              />
            </div>
            <div className="border-t border-slate-100 pt-2 grid grid-cols-2 gap-2">
              <div>
                <label className="text-[10px] uppercase font-bold text-slate-400">Degree</label>
                <input 
                  type="text" 
                  className="w-full text-xs border border-slate-200 rounded p-1.5 focus:outline-indigo-500 mt-0.5" 
                  placeholder="B.Tech CS"
                  value={addForm.degree}
                  onChange={e => setAddForm({...addForm, degree: e.target.value})}
                />
              </div>
              <div>
                <label className="text-[10px] uppercase font-bold text-slate-400">University</label>
                <input 
                  type="text" 
                  className="w-full text-xs border border-slate-200 rounded p-1.5 focus:outline-indigo-500 mt-0.5" 
                  placeholder="VIT"
                  value={addForm.university}
                  onChange={e => setAddForm({...addForm, university: e.target.value})}
                />
              </div>
            </div>

            <div className="flex gap-2 border-t border-slate-100 pt-3">
              <button 
                type="button" 
                onClick={() => setIsAdding(false)}
                className="flex-1 text-slate-500 bg-slate-100 text-xs py-2 rounded font-semibold hover:bg-slate-200 transition cursor-pointer"
              >
                Cancel
              </button>
              <button 
                type="submit" 
                className="flex-1 text-white bg-indigo-600 text-xs py-2 rounded font-semibold hover:bg-indigo-700 transition cursor-pointer"
              >
                Save Profile
              </button>
            </div>
          </form>
        ) : (
          <div className="space-y-2 overflow-y-auto flex-1 pr-1">
            {candidates.map(cand => (
              <div 
                key={cand.id}
                onClick={() => {
                  setSelectedCand(cand);
                  setAnalysisResult(null);
                }}
                className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition ${
                  selectedCand?.id === cand.id 
                    ? 'border-indigo-500 bg-indigo-50/55' 
                    : 'border-slate-100 hover:border-slate-200 hover:bg-slate-50'
                }`}
              >
                <img 
                  src={cand.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=50&auto=format&fit=crop'} 
                  alt={cand.name}
                  className="w-10 h-10 rounded-full object-cover border border-slate-200"
                />
                <div className="min-w-0 flex-1">
                  <h4 className="font-semibold text-slate-800 text-sm truncate">{cand.name}</h4>
                  <p className="text-[10px] text-slate-500 font-mono truncate">{cand.education.degree}</p>
                  <div className="flex gap-1 flex-wrap mt-1">
                    {cand.skills.slice(0, 3).map((s, idx) => (
                      <span key={idx} className="bg-slate-100 text-slate-600 font-medium text-[9px] px-1.5 py-0.5 rounded font-mono">
                        {s}
                      </span>
                    ))}
                    {cand.skills.length > 3 && (
                      <span className="text-[8px] text-slate-400 font-bold font-mono">+{cand.skills.length - 3}</span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 2. Middle Column: Skill management & Selected Profile */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-5 flex flex-col h-[650px] overflow-y-auto">
        {selectedCand ? (
          <div className="space-y-5">
            {/* Headers Info */}
            <div className="flex items-center gap-4 pb-4 border-b border-slate-100">
              <img 
                src={selectedCand.avatarUrl} 
                alt={selectedCand.name}
                className="w-16 h-16 rounded-full object-cover border-2 border-indigo-500 shadow-md"
              />
              <div>
                <h3 className="font-bold text-slate-800 text-lg leading-tight">{selectedCand.name}</h3>
                <p className="text-xs text-slate-500 mt-0.5 font-mono">{selectedCand.email}</p>
                <span className="bg-emerald-50 text-emerald-600 font-semibold font-mono text-[9px] px-2 py-0.5 rounded-full mt-1.5 inline-block">
                  Candidate ID: {selectedCand.id}
                </span>
              </div>
            </div>

            {/* Academics & Experience */}
            <div className="grid grid-cols-1 gap-3 text-xs bg-slate-50 rounded-lg p-3 border border-slate-100/70">
              <div className="flex gap-2 items-start">
                <GraduationCap size={16} className="text-slate-400 mt-0.5" />
                <div>
                  <h4 className="font-bold text-slate-700">Education Details</h4>
                  <p className="text-slate-600 leading-tight mt-0.5">{selectedCand.education.degree}</p>
                  <p className="text-slate-400 text-[10px] mt-0.5">{selectedCand.education.university} • Class of {selectedCand.education.year}</p>
                </div>
              </div>

              <div className="flex gap-2 items-start border-t border-slate-200/50 pt-2">
                <Briefcase size={16} className="text-slate-400 mt-0.5" />
                <div>
                  <h4 className="font-bold text-slate-700">Project / Job Experience</h4>
                  <p className="text-slate-600 leading-tight mt-0.5">{selectedCand.experience.role} at {selectedCand.experience.company}</p>
                  <p className="text-slate-400 text-[10px] mt-0.5">{selectedCand.experience.years} years accumulated experience</p>
                </div>
              </div>
            </div>

            {/* Skills Pool management */}
            <div className="space-y-3">
              <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider flex items-center justify-between">
                <span>Manage Graph skill nodes</span>
                <span className="text-[10px] text-slate-400 lowercase font-medium">{selectedCand.skills.length} skills ready</span>
              </h4>

              {/* Skills tags Cloud */}
              <div className="flex flex-wrap gap-1.5 min-h-[80px] p-2 bg-slate-50 rounded-lg border border-slate-100">
                {selectedCand.skills.map((skill, idx) => (
                  <span 
                    key={idx}
                    className="bg-indigo-50 border border-indigo-100 text-indigo-700 font-semibold text-xs px-2 py-1 rounded-md flex items-center gap-1.5 font-mono"
                  >
                    {skill}
                    <button 
                      onClick={() => handleRemoveSkill(skill)}
                      className="text-indigo-400 hover:text-indigo-700 cursor-pointer"
                    >
                      <Trash2 size={11} />
                    </button>
                  </span>
                ))}
              </div>

              {/* Fast skill adder */}
              <div className="flex gap-2">
                <input 
                  type="text"
                  className="flex-1 text-xs border border-slate-200 rounded p-2 focus:outline-indigo-500 font-mono" 
                  placeholder="Enter custom skill tag (e.g. Docker)"
                  value={newSkill}
                  onChange={e => setNewSkill(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleAddSkill()}
                />
                <button 
                  onClick={handleAddSkill}
                  className="bg-slate-900 text-white p-2 rounded hover:bg-slate-800 transition text-xs font-bold font-mono cursor-pointer flex items-center justify-center"
                >
                  <Plus size={16} /> Add Node
                </button>
              </div>
            </div>

            {/* Resume Upload Box */}
            <div className="border-2 border-dashed border-slate-200 hover:border-indigo-400 rounded-xl p-4 text-center transition bg-slate-50/50"
                 onDragOver={handleDragOver}
                 onDrop={handleDrop}
            >
              <div className="mx-auto bg-indigo-50 text-indigo-600 rounded-full w-10 h-10 flex items-center justify-center mb-2">
                <Upload size={18} />
              </div>
              <h4 className="text-xs font-bold text-slate-700">Resume Parser Lab</h4>
              <p className="text-[10px] text-slate-400 max-w-xs mx-auto mt-0.5">
                Drag & drop text resume or write credentials below. Gemini AI extracts high-quality skill tags dynamically!
              </p>

              <textarea 
                className="w-full text-[10px] border border-slate-200 font-mono rounded mt-3 p-2 h-20 text-slate-600 bg-white"
                placeholder="Paste portfolio or workspace summary here. Example: Experienced fullstack engineer with React, Spring Boot, Git, database querying..."
                value={resumeText}
                onChange={e => setResumeText(e.target.value)}
              />

              <button 
                onClick={handleAnalyzeResume}
                disabled={isAnalyzing || !resumeText.trim()}
                className="w-full bg-slate-900 border border-slate-800 text-white font-semibold flex items-center justify-center gap-1.5 py-1.5 rounded text-xs hover:bg-slate-800 transition mt-2 disabled:bg-slate-200 disabled:border-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed cursor-pointer"
              >
                <Sparkles size={13} className="text-indigo-400" />
                {isAnalyzing ? "AI extracting..." : "Extract Skills via Gemini AI"}
              </button>

              {analysisResult && (
                <div className="mt-3 text-left bg-indigo-50/60 rounded p-2.5 border border-indigo-100">
                  <div className="flex justify-between items-center text-[10px] font-mono font-bold text-indigo-700">
                    <span>{analysisResult.source}</span>
                    <span className="bg-indigo-200 text-indigo-800 rounded px-1">{analysisResult.skills.length} Parsed</span>
                  </div>
                  <p className="text-[9px] text-slate-500 mt-1">
                    <span className="font-bold">Skills updated:</span> {analysisResult.skills.join(", ")}
                  </p>
                </div>
              )}
            </div>

          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-slate-400">
            <User size={48} className="text-slate-300" />
            <p className="text-sm font-semibold mt-2">Select a candidate to modify</p>
          </div>
        )}
      </div>

      {/* 3. Right Column: Live Matching metrics  */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-5 flex flex-col h-[650px] overflow-hidden">
        <h2 className="font-bold text-slate-800 text-base mb-3 flex items-center justify-between">
          <span>Match Recommendations</span>
          <span className="text-[10px] font-mono text-indigo-600 font-semibold uppercase tracking-wider">Weighted fit score</span>
        </h2>
        
        {selectedCand ? (
          <div className="overflow-y-auto flex-1 space-y-3 pr-1">
            <div className="bg-indigo-50/50 p-2.5 rounded-lg border border-indigo-100/50 text-[11px] text-indigo-700">
              Below are compatible job pathways sorted greedily by matching percentage based on candidate skill nodes.
            </div>

            {jobs.map(jb => {
              // Calculate specific scores
              const cSkills = selectedCand.skills.map(s => s.toLowerCase().trim());
              const jSkills = jb.requiredSkills.map(s => s.toLowerCase().trim());
              const matching = jSkills.filter(s => cSkills.includes(s));
              const score = jSkills.length > 0 ? Math.round((matching.length / jSkills.length) * 100) : 0;
              const missing = jb.requiredSkills.filter(s => !cSkills.includes(s.toLowerCase().trim()));

              return (
                <div key={jb.id} className="p-3 bg-slate-50 rounded-lg border border-slate-100 transition hover:border-slate-200">
                  <div className="flex justify-between items-start">
                    <div className="min-w-0">
                      <h4 className="font-bold text-slate-800 text-xs truncate leading-tight">{jb.title}</h4>
                      <p className="text-[10px] text-slate-400 truncate">{jb.recruiterCompany} • {jb.location}</p>
                    </div>
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded font-mono ${
                      score >= 70 ? 'bg-emerald-150 text-emerald-800' :
                      score >= 40 ? 'bg-amber-150 text-amber-800' :
                      'bg-slate-200 text-slate-500'
                    }`}>
                      {score}% Fit
                    </span>
                  </div>

                  {/* Skills tracking */}
                  <div className="mt-2.5">
                    <span className="text-[9px] text-slate-400 uppercase font-bold tracking-wider">Job Required Skills:</span>
                    <div className="flex gap-1 flex-wrap mt-1">
                      {jb.requiredSkills.map((s: string, idx: number) => {
                        const hasIt = cSkills.includes(s.toLowerCase().trim());
                        return (
                          <span 
                            key={idx} 
                            className={`text-[9px] font-medium font-mono px-1.5 py-0.5 rounded flex items-center gap-0.5 border ${
                              hasIt 
                                ? 'bg-emerald-50 border-emerald-100 text-emerald-700' 
                                : 'bg-red-50 border-red-100 text-red-500'
                            }`}
                          >
                            {hasIt ? <Check size={8} /> : null}
                            {s}
                          </span>
                        );
                      })}
                    </div>
                  </div>

                  {missing.length > 0 && (
                    <div className="mt-2 text-[9px] text-red-500/80 bg-red-50/40 px-2 py-1 rounded">
                      <span className="font-semibold">Skill Gap:</span> Missing {missing.join(", ")}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center flex-1 text-slate-300">
            <AlertCircle size={32} />
            <p className="text-xs font-semibold mt-1">Configure profile nodes first</p>
          </div>
        )}
      </div>
    </div>
  );
}
