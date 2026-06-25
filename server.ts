/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

// Initialize Gemini SDK with telemetry headers
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

const app = express();
const PORT = 3000;

app.use(express.json());

// In-Memory Database State
const DB = {
  candidates: [
    {
      id: "cand-1",
      name: "Amit Sharma",
      email: "amit.sharma@example.com",
      skills: ["React", "TypeScript", "Node.js", "Tailwind", "Git"],
      education: {
        degree: "B.Tech Computer Science",
        university: "IIT Delhi",
        year: "2024"
      },
      experience: {
        role: "Software Engineering Intern",
        company: "TechSolutions",
        years: 1
      },
      resumeText: "Amit is an enthusiastic developer specializing in React and Node.js. Experienced in state management.",
      avatarUrl: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop"
    },
    {
      id: "cand-2",
      name: "Priya Patel",
      email: "priya.patel@example.com",
      skills: ["Python", "SQL", "Machine Learning", "Pandas", "Tableau"],
      education: {
        degree: "M.Tech Data Science",
        university: "NIT Trichy",
        year: "2023"
      },
      experience: {
        role: "Associate Data Analyst",
        company: "MetricsCorp",
        years: 2
      },
      resumeText: "Experienced data analyst proficient in running SQL queries, Python modeling, and building Tableau metrics.",
      avatarUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop"
    },
    {
      id: "cand-3",
      name: "Rajesh Kumar",
      email: "rajesh.kumar@example.com",
      skills: ["Java", "Spring Boot", "MySQL", "Docker", "AWS"],
      education: {
        degree: "B.E. Information Technology",
        university: "Anna University",
        year: "2022"
      },
      experience: {
        role: "Backend Engineer",
        company: "CloudCore",
        years: 3
      },
      resumeText: "Backend Java systems engineering specialist with strong hands-on experiences in Kubernetes and AWS microservices.",
      avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop"
    },
    {
      id: "cand-4",
      name: "Sneha Reddy",
      email: "sneha.reddy@example.com",
      skills: ["Figma", "UI/UX", "Wireframing", "React", "CSS"],
      education: {
        degree: "B.Des Communication Design",
        university: "NID Ahmedabad",
        year: "2023"
      },
      experience: {
        role: "Junior Product Designer",
        company: "PixelCraft",
        years: 15
      },
      resumeText: "Designing interactive web systems, mockups, Figma prototyping, combined with lightweight front-end HTML/React coding.",
      avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop"
    },
    {
      id: "cand-5",
      name: "Vikram Malhotra",
      email: "vikram.malhotra@example.com",
      skills: ["TypeScript", "Node.js", "Express", "Docker", "Kubernetes", "AWS"],
      education: {
        degree: "B.Tech Computer Science",
        university: "BITS Pilani",
        year: "2021"
      },
      experience: {
        role: "DevOps Full-Stack dev",
        company: "ScaleSpeed",
        years: 4
      },
      resumeText: "Strong back-end background using TypeScript and Kubernetes. Loves optimizing servers and cloud automation systems.",
      avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop"
    }
  ],
  recruiters: [
    { id: "rec-1", name: "Siddharth Mehta", company: "Aether Systems", email: "sid@aether.com" },
    { id: "rec-2", name: "Anjali Gupta", company: "DataHive", email: "anjali@datahive.io" }
  ],
  jobs: [
    {
      id: "job-1",
      title: "React Front-end Developer",
      recruiterId: "rec-1",
      recruiterName: "Siddharth Mehta",
      recruiterCompany: "Aether Systems",
      description: "We are seeking a React developer to build high-fidelity interactive UIs using React, TypeScript, and Tailwind CSS. Basic Git operations required.",
      requiredSkills: ["React", "TypeScript", "Tailwind", "Git"],
      experienceLevel: "Junior",
      location: "Bengaluru (Hybrid)",
      salary: "₹12,00,000 - ₹15,00,000",
      createdAt: "2026-06-20T10:00:00Z"
    },
    {
      id: "job-2",
      title: "Data Analyst & Modeler",
      recruiterId: "rec-2",
      recruiterName: "Anjali Gupta",
      recruiterCompany: "DataHive",
      description: "Join our core data division to analyze client logs. Expected to build Python scripting pipelines, utilize SQL queries, Pandas, and generate Tableau representations.",
      requiredSkills: ["Python", "SQL", "Pandas", "Tableau", "Machine Learning"],
      experienceLevel: "Mid",
      location: "Remote / Gurgaon",
      salary: "₹14,00,000 - ₹18,00,000",
      createdAt: "2026-06-18T10:00:00Z"
    },
    {
      id: "job-3",
      title: "Senior Backend Systems Architect",
      recruiterId: "rec-1",
      recruiterName: "Siddharth Mehta",
      recruiterCompany: "Aether Systems",
      description: "Own our server microservices. Designing high throughput endpoints using Java, Spring Boot, MySQL. Scaling nodes containerized via Docker and deployed on AWS.",
      requiredSkills: ["Java", "Spring Boot", "MySQL", "Docker", "AWS"],
      experienceLevel: "Senior",
      location: "Mumbai (On-Site)",
      salary: "₹24,00,000 - ₹30,00,000",
      createdAt: "2026-06-21T10:00:00Z"
    },
    {
      id: "job-4",
      title: "Product Designer (UI/UX)",
      recruiterId: "rec-2",
      recruiterName: "Anjali Gupta",
      recruiterCompany: "DataHive",
      description: "We are looking for a creative UI/UX mind to lead Figma design iterations, wireframe mockups, and work closely with developers on functional designs.",
      requiredSkills: ["Figma", "UI/UX", "Wireframing"],
      experienceLevel: "Junior",
      location: "Remote",
      salary: "₹10,00,000 - ₹13,00,000",
      createdAt: "2026-06-19T10:00:00Z"
    },
    {
      id: "job-5",
      title: "Cloud Native Developer",
      recruiterId: "rec-1",
      recruiterName: "Siddharth Mehta",
      recruiterCompany: "Aether Systems",
      description: "Enterprise DevOps & node software construction. Master TypeScript, Express API development, Docker and orchestrating Kubernetes clusters on AWS.",
      requiredSkills: ["TypeScript", "Node.js", "Express", "Docker", "AWS", "Kubernetes"],
      experienceLevel: "Senior",
      location: "Bengaluru (On-Site)",
      salary: "₹22,00,000 - ₹28,00,000",
      createdAt: "2026-06-22T08:00:00Z"
    }
  ]
};

// Helper to calculate match score
function getSkillMatch(candSkills: string[], jobSkills: string[]) {
  const cSkills = candSkills.map(s => s.toLowerCase().trim());
  const jSkills = jobSkills.map(s => s.toLowerCase().trim());
  
  const matching = jSkills.filter(s => cSkills.includes(s));
  const missing = jSkills.filter(s => !cSkills.includes(s));
  
  const score = jSkills.length > 0 
    ? Math.round((matching.length / jSkills.length) * 100) 
    : 0;
    
  return {
    score,
    matchingSkills: matching.map(s => jobSkills[jSkills.indexOf(s)]),
    missingSkills: missing.map(s => jobSkills[jSkills.indexOf(s)])
  };
}

// -------------------------------------------------------------
// DAA ALGORITHMS
// -------------------------------------------------------------

/**
 * 1. Maximum Bipartite Matching (Cardinality Optimizer)
 * Implemented using Ford-Fulkerson Augmenting path algorithm
 * Time Complexity: O(V * E)
 * Auxiliary Space: O(V)
 */
function runBipartiteMatching(candidates: any[], jobs: any[], thresh = 50) {
  const steps: any[] = [];
  let stepCounter = 1;

  // We map candidates to index and jobs to index
  const candIds = candidates.map(c => c.id);
  const jobIds = jobs.map(j => j.id);

  // Build Adjacency matrix of compatibilities >= thresh
  // adj[candId][jobId] = true if score >= thresh
  const adj: Record<string, Record<string, boolean>> = {};
  const scores: Record<string, Record<string, number>> = {};
  const skillDetails: Record<string, Record<string, any>> = {};

  candIds.forEach(cId => {
    adj[cId] = {};
    scores[cId] = {};
    skillDetails[cId] = {};
    jobIds.forEach(jId => {
      const cand = candidates.find(c => c.id === cId);
      const jb = jobs.find(j => j.id === jId);
      const match = getSkillMatch(cand.skills, jb.requiredSkills);
      scores[cId][jId] = match.score;
      skillDetails[cId][jId] = match;
      adj[cId][jId] = match.score >= thresh;
    });
  });

  // matchJob[jobId] stores the candidate matched to it, null if free
  const matchJob: Record<string, string | null> = {};
  jobIds.forEach(jId => { matchJob[jId] = null; });

  // Recursive DFS to find an augmenting path
  function dfs(cId: string, visited: Record<string, boolean>, traceArr: any[]): boolean {
    for (const jId of jobIds) {
      if (adj[cId][jId] && !visited[jId]) {
        visited[jId] = true;
        
        traceArr.push({
          step: stepCounter++,
          description: `Candidate "${candidates.find(c => c.id === cId).name}" reviews Job "${jobs.find(j => j.id === jId).title}" (Compatibility: ${scores[cId][jId]}%)`,
          type: 'match',
          state: { ...matchJob, currentCandidate: cId, currentJob: jId }
        });

        const currentMatch = matchJob[jId];
        if (currentMatch === null) {
          // Job is free, match it!
          matchJob[jId] = cId;
          traceArr.push({
            step: stepCounter++,
            description: `⚡ Job is free! Associated Candidate "${candidates.find(c => c.id === cId).name}" directly with Job "${jobs.find(j => j.id === jId).title}".`,
            type: 'assign',
            state: { ...matchJob, currentCandidate: cId, currentJob: jId }
          });
          return true;
        }

        // Job is matched. Check if we can shift its current assignee
        traceArr.push({
          step: stepCounter++,
          description: `⚠️ Conflict: Job "${jobs.find(j => j.id === jId).title}" is already paired with Candidate "${candidates.find(c => c.id === currentMatch).name}". Simulating backup options.`,
          type: 'conflict',
          state: { ...matchJob, currentCandidate: cId, currentJob: jId }
        });

        if (dfs(currentMatch, visited, traceArr)) {
          // Reassigned successfully!
          matchJob[jId] = cId;
          traceArr.push({
            step: stepCounter++,
            description: `🔄 Augmentation success! Shifted Candidate "${candidates.find(c => c.id === currentMatch).name}" to a backup and matched Candidate "${candidates.find(c => c.id === cId).name}" to Job "${jobs.find(j => j.id === jId).title}".`,
            type: 'augment',
            state: { ...matchJob, currentCandidate: cId, currentJob: jId }
          });
          return true;
        }
      }
    }
    return false;
  }

  // Iterate over all candidates to find matching
  candIds.forEach(cId => {
    steps.push({
      step: stepCounter++,
      description: `🔍 Searching optimal assignment path for Candidate "${candidates.find(c => c.id === cId).name}"...`,
      type: 'augment',
      state: { ...matchJob, currentCandidate: cId }
    });
    const visited: Record<string, boolean> = {};
    dfs(cId, visited, steps);
  });

  // Format Results
  const pairs: any[] = [];
  let totalScoreSum = 0;
  Object.keys(matchJob).forEach(jId => {
    const cId = matchJob[jId];
    if (cId) {
      const cand = candidates.find(c => c.id === cId);
      const jb = jobs.find(j => j.id === jId);
      const score = scores[cId][jId];
      totalScoreSum += score;
      pairs.push({
        candidateId: cId,
        candidateName: cand.name,
        jobId: jId,
        jobTitle: jb.title,
        score
      });
    }
  });

  return {
    algorithm: 'bipartite' as const,
    pairs,
    cardinality: pairs.length,
    averageScore: pairs.length > 0 ? Math.round(totalScoreSum / pairs.length) : 0,
    trace: steps
  };
}

/**
 * 2. Greedy Matching Algorithm
 * Sorts all candidates/jobs margins by highest scores and assigns greedily
 * Time Complexity: O(E log E) where E = C * J
 * Auxiliary Space: O(E)
 */
function runGreedyRanking(candidates: any[], jobs: any[], thresh = 50) {
  const steps: any[] = [];
  let stepCounter = 1;

  // Build list of all candidate-job pairs with match score
  interface PairEdge {
    candidateId: string;
    candidateName: string;
    jobId: string;
    jobTitle: string;
    score: number;
  }

  const allPairs: PairEdge[] = [];
  candidates.forEach(cand => {
    jobs.forEach(jb => {
      const match = getSkillMatch(cand.skills, jb.requiredSkills);
      if (match.score >= thresh) {
        allPairs.push({
          candidateId: cand.id,
          candidateName: cand.name,
          jobId: jb.id,
          jobTitle: jb.title,
          score: match.score
        });
      }
    });
  });

  // Greedy Heuristic: Sort edges by score descending
  allPairs.sort((a, b) => b.score - a.score);

  steps.push({
    step: stepCounter++,
    description: `📋 Sorted all ${allPairs.length} candidate-job pathways in descending order of compatibility weight (Greedy Heuristic).`,
    type: 'greedy_select',
    state: { matching: {} }
  });

  const matchedCandidates = new Set<string>();
  const matchedJobs = new Set<string>();
  const matching: Record<string, string> = {}; // jobId -> candidateId
  const finalPairs: PairEdge[] = [];
  let totalScoreSum = 0;

  allPairs.forEach(pair => {
    const { candidateId, candidateName, jobId, jobTitle, score } = pair;
    
    if (!matchedCandidates.has(candidateId) && !matchedJobs.has(jobId)) {
      // Pick!
      matchedCandidates.add(candidateId);
      matchedJobs.add(jobId);
      matching[jobId] = candidateId;
      finalPairs.push(pair);
      totalScoreSum += score;

      steps.push({
        step: stepCounter++,
        description: `✅ GREEDY CHOICE: Matched Candidate "${candidateName}" with Job "${jobTitle}" with highest compatible score of ${score}%.`,
        type: 'assign',
        state: { matching: { ...matching }, currentCandidate: candidateId, currentJob: jobId }
      });
    } else {
      // Conflicting - already matched
      const conflictReason = matchedCandidates.has(candidateId) 
        ? `Candidate "${candidateName}" already matched.`
        : `Job "${jobTitle}" already staffed.`;
        
      steps.push({
        step: stepCounter++,
        description: `❌ SKIPPED PATH: Candidate "${candidateName}" + Job "${jobTitle}" (${score}%) bypassed. Reason: ${conflictReason}`,
        type: 'conflict',
        state: { matching: { ...matching }, currentCandidate: candidateId, currentJob: jobId }
      });
    }
  });

  return {
    algorithm: 'greedy' as const,
    pairs: finalPairs,
    cardinality: finalPairs.length,
    averageScore: finalPairs.length > 0 ? Math.round(totalScoreSum / finalPairs.length) : 0,
    trace: steps
  };
}

// -------------------------------------------------------------
// API ENDPOINTS
// -------------------------------------------------------------

// Candidates APIs
app.get("/api/candidates", (req, res) => {
  res.json(DB.candidates);
});

app.post("/api/candidates", (req, res) => {
  const { name, email, skills, education, experience } = req.body;
  const newCandidate = {
    id: `cand-${Date.now()}`,
    name,
    email,
    skills: Array.isArray(skills) ? skills : skills.split(",").map((s: string) => s.trim()).filter(Boolean),
    education: education || { degree: "", university: "", year: "" },
    experience: experience || { role: "", company: "", years: 0 },
    resumeText: "",
    avatarUrl: `https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop`
  };
  DB.candidates.push(newCandidate);
  res.status(201).json(newCandidate);
});

app.put("/api/candidates/:id", (req, res) => {
  const { id } = req.params;
  const index = DB.candidates.findIndex(c => c.id === id);
  if (index !== -1) {
    DB.candidates[index] = { ...DB.candidates[index], ...req.body };
    res.json(DB.candidates[index]);
  } else {
    res.status(404).json({ error: "Candidate not found" });
  }
});

// Jobs APIs
app.get("/api/jobs", (req, res) => {
  res.json(DB.jobs);
});

app.post("/api/jobs", (req, res) => {
  const { title, recruiterId, description, requiredSkills, experienceLevel, location, salary } = req.body;
  const rec = DB.recruiters.find(r => r.id === recruiterId) || DB.recruiters[0];
  const newJob = {
    id: `job-${Date.now()}`,
    title,
    recruiterId: rec.id,
    recruiterName: rec.name,
    recruiterCompany: rec.company,
    description: description || "",
    requiredSkills: Array.isArray(requiredSkills) ? requiredSkills : requiredSkills.split(",").map((s: string) => s.trim()).filter(Boolean),
    experienceLevel: experienceLevel || "Mid",
    location: location || "Remote",
    salary: salary || "Negotiable",
    createdAt: new Date().toISOString()
  };
  DB.jobs.push(newJob);
  res.status(201).json(newJob);
});

// Recruiters APIs
app.get("/api/recruiters", (req, res) => {
  res.json(DB.recruiters);
});

// Bipartite Matching Execution
app.post("/api/matching/bipartite", (req, res) => {
  const threshold = req.body.threshold || 50;
  const result = runBipartiteMatching(DB.candidates, DB.jobs, threshold);
  res.json(result);
});

// Greedy Matching Execution
app.post("/api/matching/greedy", (req, res) => {
  const threshold = req.body.threshold || 50;
  const result = runGreedyRanking(DB.candidates, DB.jobs, threshold);
  res.json(result);
});

// Candidate Single-Job Skill Gap & Fit Matcher
app.get("/api/matching/gap/:candidateId/:jobId", (req, res) => {
  const { candidateId, jobId } = req.params;
  const cand = DB.candidates.find(c => c.id === candidateId);
  const jb = DB.jobs.find(j => j.id === jobId);
  
  if (!cand || !jb) {
    return res.status(404).json({ error: "Candidate or job not found" });
  }
  
  const match = getSkillMatch(cand.skills, jb.requiredSkills);
  res.json({
    candidateId,
    candidateName: cand.name,
    jobId,
    jobTitle: jb.title,
    requiredSkills: jb.requiredSkills,
    candidateSkills: cand.skills,
    ...match
  });
});

// Resume Extractor & Parse AI Mock/Real using Gemini
app.post("/api/matching/parse-resume", async (req, res) => {
  const { resumeText, candidateId } = req.body;
  if (!resumeText) {
    return res.status(400).json({ error: "No resume text provided" });
  }

  // Find candidate if specified, else create temporary
  const cand = DB.candidates.find(c => c.id === candidateId);

  try {
    if (process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== "MY_GEMINI_API_KEY") {
      // Call Gemini for structured skill extraction
      const prompt = `You are an expert HR Parser. Extract and normalize key technical and soft skills represented in this resume:
"${resumeText}"

Format your response strictly as JSON with the schema:
{
  "skills": ["Skill1", "Skill2", "Skill3"],
  "degree": "B.Tech Computer Science",
  "experienceYears": 3
}`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              skills: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Array of extracted skill keywords, e.g. React, Git, Python"
              },
              degree: { type: Type.STRING },
              experienceYears: { type: Type.INTEGER }
            },
            required: ["skills"]
          }
        }
      });

      const data = JSON.parse(response.text || "{}");
      if (data.skills && Array.isArray(data.skills)) {
        if (cand) {
          // Merge unique skills
          const original = new Set(cand.skills);
          data.skills.forEach((s: string) => original.add(s));
          cand.skills = Array.from(original);
          if (data.degree) cand.education.degree = data.degree;
          if (data.experienceYears) cand.experience.years = Number(data.experienceYears);
          cand.resumeText = resumeText;
        }
        return res.json({
          success: true,
          skills: data.skills,
          degree: data.degree || "Extracted",
          experienceYears: data.experienceYears || 0,
          source: 'Gemini AI Parser'
        });
      }
    }
  } catch (error) {
    console.warn("Gemini execution failed or unconfigured, falling back to heuristic parsing:", error);
  }

  // Fallback heuristic parsing if Gemini is configured default or errors
  const keywords = ["React", "TypeScript", "Node.js", "Java", "Python", "SQL", "Tailwind", "Docker", "Kubernetes", "Figma", "AWS", "Git", "Spring Boot", "Machine Learning", "Express", "Tableau", "Pandas", "CSS"];
  const parsedSkills: string[] = [];
  keywords.forEach(kw => {
    if (resumeText.toLowerCase().includes(kw.toLowerCase())) {
      parsedSkills.push(kw);
    }
  });

  if (cand && parsedSkills.length > 0) {
    const original = new Set(cand.skills);
    parsedSkills.forEach(s => original.add(s));
    cand.skills = Array.from(original);
    cand.resumeText = resumeText;
  }

  res.json({
    success: true,
    skills: parsedSkills.length > 0 ? parsedSkills : ["Software Engineering", "Communication"],
    degree: "B.Tech Computer Science (Heuristics)",
    experienceYears: 1,
    source: 'Heuristic Matcher (Enable Gemini in Secrets panel for AI extraction!)'
  });
});

// Admin Dashboard stats
app.get("/api/admin/stats", (req, res) => {
  const bipartiteResults = runBipartiteMatching(DB.candidates, DB.jobs, 50);
  const greedyResults = runGreedyRanking(DB.candidates, DB.jobs, 50);

  res.json({
    totalCandidates: DB.candidates.length,
    totalRecruiters: DB.recruiters.length,
    totalJobs: DB.jobs.length,
    bipartiteMatches: bipartiteResults.cardinality,
    greedyMatches: greedyResults.cardinality,
    unmatchedJobs: DB.jobs.length - bipartiteResults.cardinality,
    averageBipartiteScore: bipartiteResults.averageScore
  });
});

// academic algorithm reports & DB blueprints for students downloads
app.get("/api/admin/academics", (req, res) => {
  res.json({
    mysqlSchema: `
-- ==============================================================
-- DYNAMIC JOB MATCHING SYSTEM - MYSQL DATABASE SCHEMA BLUEPRINT
-- ==============================================================

CREATE DATABASE IF NOT EXISTS job_matcher_db;
USE job_matcher_db;

-- 1. Candidates Table
CREATE TABLE IF NOT EXISTS candidates (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    education_degree VARCHAR(150),
    education_university VARCHAR(150),
    education_year INT,
    experience_role VARCHAR(100),
    experience_company VARCHAR(100),
    experience_years INT,
    skills TEXT, -- Comma-separated or JSON list of skills
    resume_text LONGTEXT,
    avatar_url VARCHAR(255)
);

-- 2. Recruiters Table
CREATE TABLE IF NOT EXISTS recruiters (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    company VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL
);

-- 3. Jobs Table
CREATE TABLE IF NOT EXISTS jobs (
    id VARCHAR(50) PRIMARY KEY,
    title VARCHAR(150) NOT NULL,
    recruiter_id VARCHAR(50) NOT NULL,
    description TEXT,
    required_skills TEXT, -- Comma-separated or JSON list
    experience_level VARCHAR(50), -- Junior, Mid, Senior
    location VARCHAR(100),
    salary VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (recruiter_id) REFERENCES recruiters(id) ON DELETE CASCADE
);

-- 4. Matches Table (Analytical Cache)
CREATE TABLE IF NOT EXISTS matches (
    id INT AUTO_INCREMENT PRIMARY KEY,
    candidate_id VARCHAR(50) NOT NULL,
    job_id VARCHAR(50) NOT NULL,
    match_score INT NOT NULL,
    matching_skills TEXT,
    missing_skills TEXT,
    match_type VARCHAR(50), -- 'BIPARTITE' or 'GREEDY'
    assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (candidate_id) REFERENCES candidates(id) ON DELETE CASCADE,
    FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE
);
    `,
    pythonFlaskCode: `
# ==============================================================
# DAA ACADEMIC SUBMISSION - PYTHON FLASK BACKEND CONTROLLER
# ==============================================================

import sys
from flask import Flask, request, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

# Hopcroft-Karp / Augmenting Path Maximum Bipartite Matching
# Time Complexity: O(V * E) DFS augmenting paths - perfect for DAA submissions!
class BipartiteMatcher:
    def __init__(self, candidates, jobs, compatibility_threshold=50):
        self.candidates = candidates
        self.jobs = jobs
        self.thresh = compatibility_threshold
        
    def _get_skill_match_score(self, cand_skills, job_skills):
        c_set = set([s.strip().lower() for s in cand_skills])
        j_set = set([s.strip().lower() for s in job_skills])
        if not j_set: return 0
        matching = c_set.intersection(j_set)
        return int((len(matching) / len(j_set)) * 100)

    # Core DFS path search
    def dfs(self, u, adj, visited, match):
        for v in adj[u]:
            if not visited[v]:
                visited[v] = True
                
                # If v has not been assigned, or we can recursively find an augmenting path for its current match
                if match[v] < 0 or self.dfs(match[v], adj, visited, match):
                    match[v] = u
                    return True
        return False

    def solve_matching(self):
        # Build adjacency pathways (Candidate ID Index to Job ID Index)
        # Left set L (Candidates), Right set R (Jobs)
        n = len(self.candidates)
        m = len(self.jobs)
        
        adj = [[] for _ in range(n)]
        scores = [[0]*m for _ in range(n)]
        
        for i, cand in enumerate(self.candidates):
            for j, job in enumerate(self.jobs):
                score = self._get_skill_match_score(cand['skills'], job['requiredSkills'])
                scores[i][j] = score
                if score >= self.thresh:
                    adj[i].append(j)

        # match[j] keeps index of matched candidate, init to -1
        match = [-1] * m
        matches_count = 0
        
        for i in range(n):
            visited = [False] * m
            if self.dfs(i, adj, visited, match):
                matches_count += 1
                
        # Format matched edges
        results = []
        for j in range(m):
            if match[j] >= 0:
                results.append({
                    "candidateId": self.candidates[match[j]]['id'],
                    "candidateName": self.candidates[match[j]]['name'],
                    "jobId": self.jobs[j]['id'],
                    "jobTitle": self.jobs[j]['title'],
                    "score": scores[match[j]][j]
                })
        return results

@app.route('/api/matching/bipartite', methods=['POST'])
def match_bipartite():
    data = request.json or {}
    candidates = data.get('candidates', [])
    jobs = data.get('jobs', [])
    threshold = data.get('threshold', 50)
    
    solver = BipartiteMatcher(candidates, jobs, threshold)
    matched_pairs = solver.solve_matching()
    
    return jsonify({
        "algorithm": "bipartite",
        "pairs": matched_pairs,
        "cardinality": len(matched_pairs)
    })

if __name__ == '__main__':
    app.run(debug=True, port=5000)
    `
  });
});

// Integrates Vite middleware in development or provides static asset serving in production
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`🚀 Academic Full-Stack Server booted at http://localhost:${PORT}`);
  });
}

startServer();
