/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type TriageLevel = 'L1' | 'L2' | 'unassigned';
export type TicketStatus = 'open' | 'triaged' | 'drafting' | 'resolved';
export type PriorityLevel = 'low' | 'medium' | 'high' | 'urgent';

export interface UserSession {
  userId: string;
  name: string;
  email: string;
  role: 'L1_Agent' | 'L2_Engineer' | 'SysAdmin';
  tenantId: string;
}

export interface SupportTicket {
  id: string;
  title: string;
  customerName: string;
  customerEmail: string;
  description: string;
  priority: PriorityLevel;
  category: string;
  triageLevel: TriageLevel;
  status: TicketStatus;
  createdAt: string;
  logs?: string;
  resolutionDraft?: string;
  confidenceScore?: number;
  suggestedCategory?: string;
  retrievedDocs?: string[]; // list of SupportDoc IDs used
  
  // Multi-tenant and Agentic routing
  tenantId: string;
  assignedTo?: string; // name or role of assigned engineer
  assignedGroup?: string; // "DevOps Admin" | "Billing Team" | "Tier 1 Portal" | "Core Engineering"
  escalationStatus?: 'standard' | 'escalated_to_l2' | 'critical_dispatch';
  autoRoutedAt?: string;
  agentDecisionPath?: string[]; // step logs of agent workflow decision rule firings
  
  // Hybrid Search Scores details for tracking
  hybridSearchMeta?: {
    keywordScore: number;
    semanticScore: number;
    combinedScore: number;
    alphaUsed: number;
    matchedTerms: string[];
  };
}

export interface SupportDoc {
  id: string;
  title: string;
  category: string;
  content: string;
  triageLevel: 'L1' | 'L2';
  lastUpdated: string;
  vector?: number[]; // embeddings
  tenantId: string; // scoping for multi-tenancy
}

export interface SearchResult {
  doc: SupportDoc;
  score: number; // Combined hybrid score
  vectorScore?: number;
  keywordScore?: number;
}

export interface RAGResponse {
  resolutionDraft: string;
  confidenceScore: number;
  triageLevel: TriageLevel;
  suggestedCategory: string;
  retrievedDocs: SearchResult[];
  model?: string;
  temperature?: number;
  inputTokens?: number;
  outputTokens?: number;
  systemInstruction?: string;
  promptMessage?: string;
  
  // Tracing information
  agentDecisionPath?: string[];
  assignedGroup?: string;
  assignedTo?: string;
}

export interface TelemetrySpan {
  id: string;
  name: string;
  startTime: string;
  durationMs: number;
  status: 'SUCCESS' | 'ERROR';
  attributes: Record<string, any>;
  parentSpanId?: string;
}

export interface LangSmithRun {
  runId: string;
  name: string;
  inputs: Record<string, any>;
  outputs: Record<string, any>;
  latencyMs: number;
  tokenUsage: { input: number; output: number; total: number };
  status: string;
  timestamp: string;
  feedback?: { score: number; comment?: string };
}
