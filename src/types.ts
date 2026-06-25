/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Candidate {
  id: string;
  name: string;
  email: string;
  skills: string[];
  education: {
    degree: string;
    university: string;
    year: string;
  };
  experience: {
    role: string;
    company: string;
    years: number;
  };
  resumeText?: string;
  avatarUrl?: string;
}

export interface Recruiter {
  id: string;
  name: string;
  company: string;
  email: string;
}

export interface Job {
  id: string;
  title: string;
  recruiterId: string;
  recruiterName: string;
  recruiterCompany: string;
  description: string;
  requiredSkills: string[];
  experienceLevel: string; // "Junior", "Mid", "Senior"
  location: string;
  salary: string;
  createdAt: string;
}

export interface MatchScore {
  candidateId: string;
  candidateName: string;
  jobId: string;
  jobTitle: string;
  score: number; // 0 to 100
  matchingSkills: string[];
  missingSkills: string[];
}

export interface GraphNode {
  id: string;
  label: string;
  type: 'candidate' | 'job';
  skills?: string[];
  x?: number;
  y?: number;
}

export interface GraphEdge {
  id: string;
  source: string; // candidateId
  target: string; // jobId
  score: number;
  matched: 'bipartite' | 'greedy' | 'none';
}

export interface AlgorithmTraceStep {
  step: number;
  description: string;
  type: 'match' | 'conflict' | 'augment' | 'assign' | 'greedy_select';
  state: {
    matching: Record<string, string>; // jobId -> candidateId or vice versa
    currentCandidate?: string;
    currentJob?: string;
  };
}

export interface MatchResult {
  algorithm: 'bipartite' | 'greedy';
  pairs: Array<{ candidateId: string; candidateName: string; jobId: string; jobTitle: string; score: number }>;
  cardinality: number;
  averageScore: number;
  trace: AlgorithmTraceStep[];
}
