/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { SupportDoc } from "../types.ts";
import { 
  Database, Search, PlusCircle, CheckCircle, HelpCircle, 
  Cpu, Terminal, ArrowRight, Loader2, BookOpen
} from "lucide-react";

interface VectorSandboxProps {
  docs: SupportDoc[];
  onDocAdded: () => void;
  aiStatus: { configured: boolean; engine: string };
}

export function VectorSandbox({ docs, onDocAdded, aiStatus }: VectorSandboxProps) {
  // Add Doc form states
  const [newTitle, setNewTitle] = useState("");
  const [newCat, setNewCat] = useState("API Integration");
  const [newContent, setNewContent] = useState("");
  const [newLevel, setNewLevel] = useState<'L1' | 'L2'>("L1");
  const [adding, setAdding] = useState(false);
  const [addSuccess, setAddSuccess] = useState(false);

  // Search Sandbox states
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [searching, setSearching] = useState(false);
  const [queryDetails, setQueryDetails] = useState<any>(null);

  const handleAddDoc = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newContent || !newCat) return;

    setAdding(true);
    setAddSuccess(false);
    try {
      const response = await fetch("/api/docs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newTitle,
          category: newCat,
          content: newContent,
          triageLevel: newLevel
        })
      });

      if (response.ok) {
        setNewTitle("");
        setNewContent("");
        setAddSuccess(true);
        onDocAdded();
        setTimeout(() => setAddSuccess(false), 4000);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setAdding(false);
    }
  };

  const handleSemanticSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery) return;

    setSearching(true);
    try {
      const response = await fetch("/api/search-docs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: searchQuery,
          limit: 3
        })
      });

      if (response.ok) {
        const data = await response.json();
        setSearchResults(data.results || []);
        setQueryDetails({
          dimensions: data.queryVectorDimensions,
          isAI: data.isAIVector,
          preview: data.queryVectorPreview
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSearching(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* Column 1: Knowledge Queue & Ingestion */}
      <div className="lg:col-span-1 space-y-6">
        
        {/* Knowledge Base Ingestion Form */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-4 border-b border-slate-100 pb-2">
            <PlusCircle className="w-4.5 h-4.5 text-indigo-600" />
            <h3 className="text-sm font-sans font-bold text-slate-900 tracking-tight">
              Ingest Support Document
            </h3>
          </div>

          <form onSubmit={handleAddDoc} className="space-y-4">
            <div>
              <label className="block text-[10px] font-mono font-bold text-slate-450 uppercase mb-1">
                Document Title / Known Error
              </label>
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g. SSL signature verification expired exceptions"
                className="w-full p-2.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-white placeholder-slate-400"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-mono font-bold text-slate-450 uppercase mb-1">
                  Queue Category
                </label>
                <select
                  value={newCat}
                  onChange={(e) => setNewCat(e.target.value)}
                  className="w-full p-2.5 text-xs border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                >
                  <option value="API Integration">API Integration</option>
                  <option value="Network & API Access">Network & Access</option>
                  <option value="Core Infrastructure">Infrastructure</option>
                  <option value="Webhooks & Notifications">Webhooks</option>
                  <option value="User Portal">User Portal</option>
                  <option value="Billing Policies">Billing Policies</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-mono font-bold text-slate-450 uppercase mb-1">
                  Triage Level Target
                </label>
                <div className="flex bg-slate-50 p-0.5 rounded-lg border border-slate-200 h-9.5">
                  <button
                    type="button"
                    onClick={() => setNewLevel("L1")}
                    className={`flex-1 text-[10px] font-mono font-bold rounded ${
                      newLevel === 'L1' ? 'bg-white text-indigo-600 shadow-sm border border-slate-200' : 'text-slate-500'
                    }`}
                  >
                    L1
                  </button>
                  <button
                    type="button"
                    onClick={() => setNewLevel("L2")}
                    className={`flex-1 text-[10px] font-mono font-bold rounded ${
                      newLevel === 'L2' ? 'bg-white text-indigo-600 shadow-sm border border-slate-200' : 'text-slate-500'
                    }`}
                  >
                    L2
                  </button>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-mono font-bold text-slate-455 uppercase mb-1">
                Remediation / Resolution Steps
              </label>
              <textarea
                required
                rows={5}
                value={newContent}
                onChange={(e) => setNewContent(e.target.value)}
                placeholder="Write exact remediation steps, specific configuration parameters or logs troubleshooting guides..."
                className="w-full p-3 text-xs font-mono leading-relaxed border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 whitespace-pre"
              />
            </div>

            {addSuccess && (
              <div className="p-2.5 bg-emerald-50 border border-emerald-250 text-emerald-800 text-[11px] font-semibold rounded-lg flex items-center gap-2">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                <span>Document successfully vectorized & indexed!</span>
              </div>
            )}

            <button
              type="submit"
              disabled={adding}
              className="w-full flex items-center justify-center gap-1.5 py-2.5 px-4 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 rounded-lg cursor-pointer transition shadow-md shadow-indigo-100"
            >
              {adding ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" /> Embedding...
                </>
              ) : (
                "Ingest & Calculate Embeddings"
              )}
            </button>
          </form>
        </div>

        {/* Local Environment Warning banner */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2 shadow-sm">
          <h4 className="text-xs font-mono text-slate-700 font-bold uppercase flex items-center gap-1.5">
            <Cpu className="w-4 h-4 text-indigo-600" /> Embedding Method
          </h4>
          <p className="text-[11px] text-slate-600 leading-relaxed font-sans">
            Currently utilizing: <span className="font-semibold text-indigo-600">{aiStatus.engine}</span>
          </p>
          {!aiStatus.configured && (
            <p className="text-[10px] text-amber-705 bg-amber-50 p-2.5 rounded-lg border border-amber-200 font-medium">
              Adding your **GEMINI_API_KEY** in *Settings &gt; Secrets* will unlock production 768-dimension vectors and full context resolving.
            </p>
          )}
        </div>

      </div>

      {/* Column 2 & 3: Database browser and semantic testing */}
      <div className="lg:col-span-2 space-y-6">
        
        {/* Semantic Query Sandbox Playground */}
        <div className="bg-slate-900 text-slate-100 border border-slate-850 rounded-xl p-5 shadow-inner">
          <div className="flex items-center gap-2 mb-4 border-b border-slate-800 pb-2.5">
            <Terminal className="w-5 h-5 text-indigo-400 animate-pulse" />
            <h3 className="text-sm font-sans font-bold tracking-tight text-white animate-fade-in">
              Vector Database Query Playground
            </h3>
          </div>

          <form onSubmit={handleSemanticSearch} className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 w-4 h-4 text-slate-550" />
              <input
                type="text"
                required
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Type cross-origin phrase or DB pool error message to test semantic distance..."
                className="w-full bg-slate-950 text-slate-100 border border-slate-800 rounded-lg pl-9 pr-4 py-2.5 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>
            <button
              type="submit"
              disabled={searching}
              className="px-5 py-2.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-750 disabled:bg-indigo-400 rounded-lg shrink-0 cursor-pointer text-center whitespace-nowrap"
            >
              {searching ? "Searching..." : "Test Vector Match"}
            </button>
          </form>

          {/* Sandbox Metrics output */}
          {queryDetails && (
            <div className="mt-4 p-4 bg-slate-950 rounded-lg space-y-3.5 border border-slate-800">
              <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono">
                <span>Coordinates: <strong className="text-indigo-400">{queryDetails.dimensions} Dimensions</strong></span>
                <span>Type: <strong className="text-indigo-400">{queryDetails.isAI ? "AI Vector" : "TF-IDF Weight Set"}</strong></span>
              </div>
              
              <div>
                <p className="text-[10px] font-mono text-slate-500 h-4.5 overflow-hidden text-ellipsis whitespace-nowrap">
                  Embedding Coordinates previews: [{queryDetails.preview ? queryDetails.preview.join(", ") : ""}]
                </p>
                <div className="w-full h-1.5 bg-slate-850 rounded-full mt-1.5 overflow-hidden flex gap-0.5">
                  {(queryDetails.preview || []).map((v: number, i: number) => (
                    <div 
                      key={i} 
                      className="bg-indigo-500/80 h-full flex-1"
                      style={{ opacity: Math.max(0.2, Math.min(1, Math.abs(v) * 2)) }}
                    />
                  ))}
                </div>
              </div>

              {/* Matched documents */}
              <div className="space-y-2 border-t border-slate-850 pt-3">
                <span className="text-[10px] font-mono text-indigo-400 uppercase font-bold block">
                  Similarity Match Rankings Result:
                </span>

                {searchResults.length === 0 ? (
                  <p className="text-xs text-slate-500">No match reports. Attempt a new search query phrase above.</p>
                ) : (
                  searchResults.map((sr, index) => (
                    <div key={sr.doc.id} className="bg-slate-900 border border-slate-800 p-3.5 rounded-lg space-y-1.5">
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-2">
                          <span className="text-[9px] font-mono font-bold bg-slate-800 px-1.5 py-0.5 rounded text-slate-300">
                            Rank #{index+1}
                          </span>
                          <span className="text-xs font-semibold text-slate-250 truncate">{sr.doc.title}</span>
                        </div>
                        <span className="text-xs font-mono font-bold text-indigo-400">
                          {(sr.score * 100).toFixed(1)}% match
                        </span>
                      </div>
                      
                      <p className="text-[11px] text-slate-400 font-sans leading-relaxed line-clamp-2">
                        {sr.doc.content}
                      </p>
                      
                      <div className="flex gap-2 text-[9px] font-mono text-slate-500">
                        <span>Category: {sr.doc.category}</span>
                        <span>•</span>
                        <span>Level: {sr.doc.triageLevel}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Current Indexed Documents (Vector Store Browser) */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-2">
            <div className="flex items-center gap-2">
              <BookOpen className="w-4.5 h-4.5 text-indigo-600" />
              <h3 className="text-sm font-sans font-bold text-slate-900 tracking-tight">
                Historical Context Library ({docs.length} Documents Indexed)
              </h3>
            </div>
            <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">
              Vector DB Context Store
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[400px] overflow-y-auto pr-1">
            {docs.map((doc) => (
              <div 
                key={doc.id} 
                className="p-4 border border-slate-200 hover:border-indigo-250 bg-slate-50 hover:bg-indigo-50/10 rounded-xl flex flex-col justify-between space-y-3 transition duration-150"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2 py-0.5 rounded text-[8px] font-mono font-bold bg-indigo-50 text-indigo-600 uppercase">
                      {doc.category}
                    </span>
                    <span className="text-[8px] font-mono font-semibold text-slate-500 bg-slate-200/50 px-1.5 py-0.5 rounded">
                      Level {doc.triageLevel}
                    </span>
                  </div>
                  <h4 className="text-xs font-bold text-slate-900 mt-2 tracking-tight">
                    {doc.title}
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-1 line-clamp-3 leading-relaxed font-sans">
                    {doc.content}
                  </p>
                </div>
                
                <div className="flex items-center justify-between text-[9px] font-mono text-slate-400 border-t border-slate-100/80 pt-2">
                  <span>ID: {doc.id}</span>
                  <span>{new Date(doc.lastUpdated).toLocaleDateString()}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
      
    </div>
  );
}
