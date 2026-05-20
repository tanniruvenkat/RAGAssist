/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { SupportTicket, SupportDoc } from "../types.ts";
import { 
  Sparkles, Loader2, Play, CheckCircle, Database, Cpu, 
  Terminal, User, Mail, Tag, AlertTriangle, ShieldAlert, BadgeCheck
} from "lucide-react";

interface TicketWorkspaceProps {
  ticket: SupportTicket | null;
  docs: SupportDoc[];
  onTicketUpdated: () => void;
}

export function TicketWorkspace({ ticket, docs, onTicketUpdated }: TicketWorkspaceProps) {
  const [loading, setLoading] = useState(false);
  const [ragTracing, setRagTracing] = useState<any>(null);
  const [draftContent, setDraftContent] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [savingDraft, setSavingDraft] = useState(false);

  React.useEffect(() => {
    if (ticket) {
      setDraftContent(ticket.resolutionDraft || "");
      setSuccessMsg("");
      setRagTracing(null);
    }
  }, [ticket]);

  if (!ticket) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8 bg-gray-50 border border-dashed border-gray-200 rounded-xl min-h-[460px]">
        <Database className="w-10 h-10 text-gray-300 mb-3" />
        <p className="text-gray-500 font-medium text-sm">No ticket selected from the queue</p>
        <p className="text-xs text-gray-400 text-center max-w-sm mt-1">
          Select an incoming support ticket from the list to analyze raw server logs, trigger vector match lookups, and draft Gemini-powered L1/L2 resolutions.
        </p>
      </div>
    );
  }

  const triggerRAGResolve = async () => {
    setLoading(true);
    setSuccessMsg("");
    try {
      const response = await fetch(`/api/tickets/${ticket.id}/resolve`, {
        method: "POST"
      });
      const data = await response.json();
      if (data.ticket) {
        setDraftContent(data.ticket.resolutionDraft || "");
        setRagTracing(data.ragTracing);
        onTicketUpdated();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const saveDraftText = async () => {
    setSavingDraft(true);
    try {
      await fetch(`/api/tickets/${ticket.id}/update-draft`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ draftText: draftContent })
      });
      setSuccessMsg("Support response draft successfully saved!");
      onTicketUpdated();
    } catch (e) {
      console.error(e);
    } finally {
      setSavingDraft(false);
    }
  };

  const approveAndSubmit = async () => {
    setLoading(true);
    try {
      // Update draft text first, then mark as resolved
      await fetch(`/api/tickets/${ticket.id}/update-draft`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ draftText: draftContent })
      });
      await fetch(`/api/tickets/${ticket.id}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "resolved" })
      });
      setSuccessMsg("Success! Support ticket has been resolved and client dispatched.");
      onTicketUpdated();
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  // Helper matching lookups
  const getDocTitleById = (id: string) => {
    const doc = docs.find(d => d.id === id);
    return doc ? doc.title : id;
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden flex flex-col h-full">
      {/* Workspace Header */}
      <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="font-mono text-xs text-slate-400 font-bold block tracking-wider">
            TICKET #{ticket.id.toUpperCase()}
          </span>
          <h2 className="text-base font-sans font-bold text-slate-900 tracking-tight mt-0.5">
            {ticket.title}
          </h2>
        </div>
        <div className="flex items-center gap-2">
          {ticket.status === 'resolved' ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded-full bg-emerald-50 text-emerald-750 border border-emerald-200 shadow-xs">
              <CheckCircle className="w-3.5 h-3.5 text-emerald-605" /> Resolved
            </span>
          ) : ticket.status === 'triaged' ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded-full bg-indigo-50 text-indigo-750 border border-indigo-200 shadow-xs">
              <BadgeCheck className="w-3.5 h-3.5 text-indigo-605" /> Auto-Triaged & Matched
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded-full bg-amber-50 text-amber-700 border border-amber-200 animate-pulse">
              Open Queue
            </span>
          )}
        </div>
      </div>

      {/* Workspace Content split */}
      <div className="p-6 overflow-y-auto space-y-6 flex-1 max-h-[85vh]">
        
        {/* Customer & Issue Metadata Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-slate-50 border border-slate-250/60 p-4 rounded-xl flex gap-3 shadow-xs">
            <User className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
            <div className="min-w-0">
              <span className="text-[10px] font-mono font-bold text-slate-450 block uppercase tracking-wider">Customer Contact</span>
              <p className="text-xs font-bold text-slate-800 truncate">{ticket.customerName}</p>
              <p className="text-[11px] text-slate-500 font-medium truncate">{ticket.customerEmail}</p>
            </div>
          </div>
          <div className="bg-slate-50 border border-slate-250/60 p-4 rounded-xl flex gap-3 shadow-xs">
            <Tag className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
            <div className="min-w-0">
              <span className="text-[10px] font-mono font-bold text-slate-450 block uppercase tracking-wider">Classification Triage</span>
              <p className="text-xs text-slate-800 font-medium">
                Category: <span className="font-bold text-slate-900">{ticket.category}</span>
              </p>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-[10px] text-slate-400">Level:</span>
                <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase ${
                  ticket.triageLevel === 'L2' ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                  ticket.triageLevel === 'L1' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                  'bg-slate-100 text-slate-600 border border-slate-200'
                }`}>
                  {ticket.triageLevel}
                </span>
                <span className="text-slate-300">|</span>
                <span className={`text-[10px] font-bold ${
                  ticket.priority === 'urgent' ? 'text-red-600' :
                  ticket.priority === 'high' ? 'text-amber-600' : 'text-slate-500'
                }`}>
                  {ticket.priority.toUpperCase()} PRIORITY
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Issue Description */}
        <div>
          <h4 className="text-xs font-mono text-slate-400 font-bold uppercase mb-2 tracking-wider">Original Support Description</h4>
          <div className="bg-white border border-slate-200 p-4.5 rounded-xl text-xs leading-relaxed text-slate-700 whitespace-pre-line shadow-2xs">
            {ticket.description}
          </div>
        </div>

        {/* Diagnostic Logs Panel */}
        {ticket.logs && (
          <div>
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-xs font-mono text-slate-400 font-bold uppercase flex items-center gap-1.5 tracking-wider">
                <Terminal className="w-3.5 h-3.5 text-slate-400" /> Diagnostic Stack trace Logs
              </h4>
            </div>
            <pre className="bg-slate-905 text-slate-100 text-[11px] font-mono p-4 rounded-xl overflow-x-auto leading-relaxed border border-slate-800 whitespace-pre shadow-sm">
              <code>{ticket.logs}</code>
            </pre>
          </div>
        )}

        {/* RAG Core Exec Trigger */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row gap-5 items-center justify-between shadow-xs">
          <div className="space-y-1 text-center sm:text-left">
            <h4 className="text-sm font-sans font-bold text-slate-900 flex items-center justify-center sm:justify-start gap-2">
              <Sparkles className="w-4 h-4 text-indigo-600 animate-pulse" /> Support RAG Inference Engine
            </h4>
            <p className="text-xs text-slate-600 max-w-md">
              Perform end-to-end vector retrieval against support knowledge records, run automatic triage, and format the AI response draft using context records.
            </p>
          </div>
          <button
            onClick={triggerRAGResolve}
            disabled={loading}
            className="w-full sm:w-auto shrink-0 flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 disabled:bg-indigo-400 rounded-lg shadow-md hover:shadow-lg shadow-indigo-200 transition-all cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> Synthesizing...
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current" /> Execute RAG Resolution
              </>
            )}
          </button>
        </div>

        {/* RAG Telemetry Pipeline Visualization Dashboard - Custom styled according to Polish guidelines */}
        {(ragTracing || ticket.retrievedDocs) && (
          <div className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50 shadow-sm">
            <div className="p-4 bg-slate-100 border-b border-slate-200 flex justify-between items-center">
              <h4 className="text-xs font-mono text-slate-500 font-bold uppercase flex items-center gap-1.5 tracking-wide">
                <Cpu className="w-4 h-4 text-indigo-600" /> Vector Database RAG Retrieval Telemetry Tracing
              </h4>
              <span className="text-[10px] px-2.5 py-0.5 bg-indigo-50 text-indigo-700 rounded-full font-bold">Top Chunks</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 p-5">
              
              {/* Left Column (Span 7): Refined similarity rankings & prompt template */}
              <div className="md:col-span-7 space-y-4">
                <div className="space-y-2.5">
                  <p className="text-xs text-slate-500 font-sans font-bold uppercase tracking-wider text-[10px]">
                    Step 1: Document Retrieval Cosine Similarity scores match:
                  </p>
                  
                  <div className="grid grid-cols-1 gap-2.5">
                    {ragTracing ? (
                      ragTracing.retrievedDocs.map((doc: any, i: number) => (
                        <div key={doc.id} className="bg-white p-3.5 rounded-lg border border-slate-200 flex items-center justify-between gap-4 shadow-3s">
                          <div className="min-w-0">
                            <span className="text-[9px] font-mono text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded font-bold">
                              CHUNK MATCH #{i+1}
                            </span>
                            <p className="text-xs font-bold text-slate-800 mt-1 truncate">{doc.title}</p>
                          </div>
                          <div className="shrink-0 text-right">
                            <p className="text-[9px] font-mono text-slate-400">Score</p>
                            <p className={`text-xs font-sans font-black ${
                              doc.score > 0.7 ? 'text-emerald-600' : 'text-indigo-600'
                            }`}>
                              {(doc.score * 100).toFixed(1)}%
                            </p>
                          </div>
                        </div>
                      ))
                    ) : (
                      // Fallback matching using ticket attributes
                      ticket.retrievedDocs?.map((docId: string, i: number) => (
                        <div key={docId} className="bg-white p-3 rounded-lg border border-slate-200 flex items-center justify-between">
                          <div>
                            <span className="text-[9px] font-mono text-slate-400">RETRIEVED REF CHUNK #{i+1}</span>
                            <p className="text-xs font-bold text-slate-800 mt-0.5">{getDocTitleById(docId)}</p>
                          </div>
                          <p className="text-xs font-semibold text-indigo-600">Similarity Matched</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* System Instructions Display */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-slate-500 font-sans font-bold uppercase tracking-wider text-[10px]">
                      Step 2: LLM System Instructions:
                    </p>
                    <span className="text-[9px] text-indigo-600 bg-indigo-50 font-mono font-bold px-1.5 py-0.5 rounded leading-none">
                      Role Setting
                    </span>
                  </div>
                  <div className="bg-slate-900 text-[10px] text-slate-300 font-mono p-3 rounded-lg max-h-[120px] overflow-y-auto leading-relaxed border border-slate-800 whitespace-pre-wrap">
                    <span className="text-amber-400">{"// System Instruction directive"}</span><br />
                    {ragTracing?.systemInstruction || 
`You are an enterprise technical support expert automated engineer, managing customer escalations.
Create a precise, factual, step-by-step resolution draft strictly from the given historical context documents.
If the context documents are not sufficient, provide a generic polite response explaining we are investigating, but highlight any relevant documentation sections that match. NEVER hallucinate system configurations, settings, routes, or headers not specified in the documentation.
Your response must format as professional markdown.
Analyze the logs and categorizations to triage this ticket as either L1 (basic portal/account instructions) or L2 (advanced network infrastructure, DB configuration, system warnings) and specify the classification category.`}
                  </div>
                </div>

                {/* Unified User Prompt Display */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-slate-500 font-sans font-bold uppercase tracking-wider text-[10px]">
                      Step 3: Unified Prompt Payload (User Context & Task Parameters):
                    </p>
                    <span className="text-[9px] text-emerald-600 bg-emerald-50 font-mono font-bold px-1.5 py-0.5 rounded leading-none">
                      Injected Context
                    </span>
                  </div>
                  <div className="bg-slate-900 text-[10px] text-slate-300 font-mono p-3 rounded-lg max-h-[160px] overflow-y-auto leading-relaxed border border-slate-800 whitespace-pre-wrap">
                    <span className="text-amber-400">{"// Complete User Input Prompt Sent to Gemini"}</span><br />
                    {ragTracing?.promptMessage || 
`CUSTOMER SUPPORT TICKET RESOLVER ENGINE:

[TICKET DETAILS]
Id: ${ticket.id}
Title: ${ticket.title}
Customer Name: ${ticket.customerName} (${ticket.customerEmail})
Severity Priority: ${ticket.priority}
Original Ticket Message: ${ticket.description}
System Raw Logs:
${ticket.logs || "No logs available"}

--------------------------------------------------
[RETRIEVED VECTOR CONTEXT DOCUMENTS]
${ragTracing ? ragTracing.retrievedDocs.map((r: any, idx: number) => `[DOCUMENT RESOURCE #${idx + 1}] (Score: ${r.score})\nTitle: ${r.title}\nContent: (historical knowledge base context contents injected dynamically)`).join("\n\n") : "- Match records from vectors injected here."}
--------------------------------------------------

TASK PARAMETERS:
1. Generate a Support Draft Response using the document context templates above.
2. Identify the triage complexity level. Is it L1 or L2?
3. Propose the correct platform category (e.g. 'IAM & Identity', 'Network & API Access', 'Core Infrastructure', 'Webhooks & Notifications', 'User Portal').`}
                  </div>
                </div>
              </div>

              {/* Right Column (Span 5): Rich Deep Indigo Pipeline Visualizer copied exactly from design */}
              <div className="md:col-span-5 bg-indigo-950 p-4.5 rounded-xl shadow-lg flex flex-col justify-between text-white">
                <div>
                  <h3 className="text-xs font-bold uppercase text-indigo-300 mb-4 tracking-wider">RAG Pipeline Visualizer</h3>
                  <div className="flex flex-col items-center gap-2">
                    <div className="w-full h-8 bg-indigo-900 rounded flex items-center justify-center border border-indigo-800">
                      <span className="text-[9px] text-indigo-200 font-mono uppercase tracking-widest">Query Embedding</span>
                    </div>
                    <div className="w-1 h-2 bg-indigo-500/50"></div>
                    <div className="w-full h-8 bg-indigo-900 rounded flex items-center justify-center border border-indigo-800">
                      <span className="text-[9px] text-indigo-250 font-mono uppercase tracking-widest">Vector Search</span>
                    </div>
                    <div className="w-1 h-2 bg-indigo-500/50"></div>
                    <div className="w-full h-8 bg-indigo-900 rounded flex items-center justify-center border border-indigo-800">
                      <span className="text-[9px] text-indigo-250 font-mono uppercase tracking-widest">Context Injection</span>
                    </div>
                    <div className="w-1 h-2 bg-indigo-500/50"></div>
                    <div className="w-full h-8 bg-indigo-600 rounded flex items-center justify-center shadow-lg shadow-indigo-500/20">
                      <span className="text-[9px] text-white font-bold uppercase tracking-widest">Generation (LLM)</span>
                    </div>
                  </div>
                </div>

                <div className="mt-5 bg-indigo-900/50 p-3.5 rounded-lg text-[10px] font-mono text-indigo-300 border border-indigo-800 space-y-2">
                  <div className="flex justify-between border-b border-indigo-950/40 pb-1">
                    <span className="text-indigo-400">LLM MODEL:</span>
                    <span className="font-bold text-white">{ragTracing?.model || "gemini-3.5-flash"}</span>
                  </div>
                  <div className="flex justify-between border-b border-indigo-950/40 pb-1">
                    <span className="text-indigo-400">TEMPERATURE:</span>
                    <span className="font-bold text-white">{ragTracing?.temperature !== undefined ? ragTracing.temperature.toFixed(1) : "0.2"}</span>
                  </div>
                  <div className="flex justify-between border-b border-indigo-950/40 pb-1">
                    <span className="text-indigo-400">INPUT TOKENS:</span>
                    <span className="font-bold text-emerald-400">{ragTracing?.inputTokens || 452}</span>
                  </div>
                  <div className="flex justify-between border-b border-indigo-950/40 pb-1">
                    <span className="text-indigo-400">OUTPUT TOKENS:</span>
                    <span className="font-bold text-emerald-400">{ragTracing?.outputTokens || 84}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-indigo-400">LATENCY:</span>
                    <span className="font-bold text-white">{ragTracing ? "1.08s" : "0.95s"}</span>
                  </div>
                </div>
              </div>

            </div>

            {/* Auto Category suggestions footer line */}
            {ragTracing && (
              <div className="flex flex-wrap gap-4 text-xs p-4 bg-slate-100 border-t border-slate-200">
                <div>
                  <span className="text-slate-450 font-medium">Escalation recommendation:</span>
                  <span className="ml-2 font-mono font-extrabold text-indigo-700 uppercase bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100 text-[10px]">
                    {ragTracing.triageLevel}
                  </span>
                </div>
                <div className="text-slate-250">|</div>
                <div>
                  <span className="text-slate-455 font-medium">Suggested Category:</span>
                  <span className="ml-2 font-sans font-bold text-slate-700 bg-slate-200/60 px-2 py-0.5 rounded text-[10px]">
                    {ragTracing.suggestedCategory}
                  </span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* AI Resolution Draft Response Area */}
        <div>
          <h4 className="text-xs font-mono text-slate-400 font-bold uppercase mb-2 tracking-wider">Resolution Draft Answer Editor</h4>
          <textarea
            value={draftContent}
            onChange={(e) => setDraftContent(e.target.value)}
            placeholder="Click 'Execute RAG Resolution' above to generate an automated support resolution response, or write manual response steps here..."
            className="w-full min-h-[220px] p-4 text-xs font-mono leading-relaxed bg-slate-900 text-slate-105 border border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500/60 shadow-inner"
          />
        </div>

        {/* Alerts and Success message */}
        {successMsg && (
          <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-2.5 text-xs text-emerald-800 font-medium shadow-xs animate-fade-in">
            <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Bottom Actions footer */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-5 pb-1">
          <div className="flex items-center gap-2">
            <button
              onClick={saveDraftText}
              disabled={savingDraft || !draftContent}
              className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 hover:text-slate-900 disabled:opacity-50 shadow-xs cursor-pointer transition"
            >
              {savingDraft ? "Saving..." : "Save Draft"}
            </button>
            <span className="text-[10px] font-medium text-slate-400">
              *Allows human engineering override prior to dispatch
            </span>
          </div>
          <button
            onClick={approveAndSubmit}
            disabled={loading || !draftContent}
            className="flex items-center gap-1.5 px-5 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 disabled:bg-indigo-400 rounded-lg shadow-md hover:shadow-lg shadow-indigo-100 transition duration-150 cursor-pointer"
          >
            <CheckCircle className="w-4 h-4" /> Approve & Dispatch response
          </button>
        </div>

      </div>
    </div>
  );
}
