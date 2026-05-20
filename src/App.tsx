/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { SupportTicket, SupportDoc } from "./types.ts";
import { MetricCards } from "./components/MetricCards.tsx";
import { TicketWorkspace } from "./components/TicketWorkspace.tsx";
import { VectorSandbox } from "./components/VectorSandbox.tsx";
import { 
  Sparkles, HelpCircle, RefreshCw, Cpu, Layers, AlertCircle, 
  Terminal, ShieldCheck, Plus, CheckCircle2, Inbox, Mail, Calendar,
  Filter, CheckSquare
} from "lucide-react";

export default function App() {
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [docs, setDocs] = useState<SupportDoc[]>([]);
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"tickets" | "knowledge">("tickets");
  
  // App-level status states
  const [aiStatus, setAiStatus] = useState({ configured: false, engine: "Checking..." });
  const [errorBanner, setErrorBanner] = useState("");
  const [fetching, setFetching] = useState(false);
  const [showAddTicket, setShowAddTicket] = useState(false);

  // New ticket form states
  const [tktTitle, setTktTitle] = useState("");
  const [tktName, setTktName] = useState("");
  const [tktEmail, setTktEmail] = useState("");
  const [tktDesc, setTktDesc] = useState("");
  const [tktPriority, setTktPriority] = useState<"low" | "medium" | "high" | "urgent">("medium");
  const [tktLogs, setTktLogs] = useState("");
  const [tktCat, setTktCat] = useState("API Integration");
  const [submittingTicket, setSubmittingTicket] = useState(false);

  // Filters and Selection states
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterPriority, setFilterPriority] = useState<string>("all");
  const [filterCategory, setFilterCategory] = useState<string>("all");
  const [bulkSelectedIds, setBulkSelectedIds] = useState<string[]>([]);
  const [bulkOperating, setBulkOperating] = useState(false);

  const uniqueCategories = Array.from(new Set([
    "API Integration",
    "Network & API Access",
    "Core Infrastructure",
    "Billing Policies",
    "User Portal",
    ...tickets.map(t => t.category)
  ])).filter(Boolean);

  const filteredTickets = tickets.filter(tkt => {
    if (filterStatus !== "all" && tkt.status !== filterStatus) return false;
    if (filterPriority !== "all" && tkt.priority !== filterPriority) return false;
    if (filterCategory !== "all" && tkt.category !== filterCategory) return false;
    return true;
  });

  const handleBulkAction = async (field: "status" | "priority" | "category" | "action", value: string) => {
    if (bulkSelectedIds.length === 0) return;
    setBulkOperating(true);
    try {
      const body: any = { ids: bulkSelectedIds };
      if (field === "action") {
        body.action = value;
      } else {
        body[field] = value;
      }

      const res = await fetch("/api/tickets/bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });

      if (res.ok) {
        setBulkSelectedIds([]);
        fetchData();
      } else {
        setErrorBanner("Failed to perform bulk updates.");
      }
    } catch (e) {
      console.error(e);
      setErrorBanner("Network error while running bulk action.");
    } finally {
      setBulkOperating(false);
    }
  };

  // Load backend parameters
  const fetchData = async () => {
    setFetching(true);
    try {
      const ticketsRes = await fetch("/api/tickets");
      if (ticketsRes.ok) {
        const ticketArr = await ticketsRes.json();
        setTickets(ticketArr);
        // Sync active selection pointer
        if (selectedTicketId === null && ticketArr.length > 0) {
          setSelectedTicketId(ticketArr[0].id);
        }
      }

      const docsRes = await fetch("/api/docs");
      if (docsRes.ok) {
        setDocs(await docsRes.json());
      }

      const statusRes = await fetch("/api/ai-status");
      if (statusRes.ok) {
        setAiStatus(await statusRes.json());
      }
    } catch (err: any) {
      setErrorBanner("Failed to communicate with fullstack Express backend. Keep in mind server may be rebuilding.");
      console.error(err);
    } finally {
      setFetching(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateTicketSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tktTitle || !tktName || !tktEmail || !tktDesc) return;

    setSubmittingTicket(true);
    try {
      const res = await fetch("/api/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: tktTitle,
          customerName: tktName,
          customerEmail: tktEmail,
          description: tktDesc,
          priority: tktPriority,
          logs: tktLogs,
          category: tktCat
        })
      });

      if (res.ok) {
        const newTkt = await res.json();
        setTktTitle("");
        setTktName("");
        setTktEmail("");
        setTktDesc("");
        setTktLogs("");
        setShowAddTicket(false);
        setSelectedTicketId(newTkt.id);
        fetchData();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setSubmittingTicket(false);
    }
  };

  const selectedTicket = tickets.find(t => t.id === selectedTicketId) || null;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans antialiased flex flex-col">
      
      {/* Upper Navigation Banner in match with Design Navbar */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          
          {/* Branded Logo Area */}
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-indigo-600 rounded flex items-center justify-center shadow-lg shadow-indigo-500/10">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" stroke="currentColor" />
              </svg>
            </div>
            <div>
              <h1 className="text-sm font-sans font-bold text-slate-900 tracking-tight leading-none">
                RAGAssist <span className="text-indigo-600 font-extrabold text-xs">v2.4</span>
              </h1>
              <p className="text-[9px] text-slate-400 mt-1 uppercase font-mono font-bold tracking-wider">
                Support Triage Engine
              </p>
            </div>
          </div>

          {/* Core Navigation Switchers - Design tab styling using functional buttons */}
          <div className="flex gap-6 text-sm font-semibold text-slate-500">
            <button
              onClick={() => setActiveTab("tickets")}
              className={`pb-1 px-1 transition-all border-b-2 font-semibold text-sm cursor-pointer ${
                activeTab === "tickets" 
                  ? "text-indigo-600 border-indigo-600" 
                  : "border-transparent text-slate-500 hover:text-slate-900"
              }`}
            >
              Support Tickets
            </button>
            <button
              onClick={() => setActiveTab("knowledge")}
              className={`pb-1 px-1 transition-all border-b-2 font-semibold text-sm cursor-pointer ${
                activeTab === "knowledge" 
                  ? "text-indigo-600 border-indigo-600" 
                  : "border-transparent text-slate-500 hover:text-slate-900"
              }`}
            >
              Knowledge Base Sandbox
            </button>
          </div>

          {/* Engine Health parameters - Copied Layout & Status styles from design */}
          <div className="flex items-center gap-4">
            <div className="flex flex-col items-end text-right">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">System Status</span>
              <span className={`text-[11px] font-semibold uppercase flex items-center gap-1.5 ${
                aiStatus.configured ? "text-emerald-500" : "text-amber-500"
              }`}>
                <span className={`w-1.5 h-1.5 rounded-full ${
                  aiStatus.configured ? "bg-emerald-500 animate-pulse" : "bg-amber-500"
                }`}></span>
                {aiStatus.configured ? "Fully Operational" : "Fallback Active"}
              </span>
            </div>
            
            <button
              onClick={fetchData}
              disabled={fetching}
              className="p-1.5 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition"
              title="Refresh Queue Sync"
            >
              <RefreshCw className={`w-4 h-4 ${fetching ? "animate-spin text-indigo-600" : ""}`} />
            </button>

            <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-250 flex items-center justify-center font-bold text-xs text-slate-600 shadow-inner">
              AG
            </div>
          </div>

        </div>
      </header>

      {/* Primary Container space */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex-1 w-full">

        {/* Global Error Banner alerts */}
        {errorBanner && (
          <div className="mb-4 p-3.5 bg-red-50 border border-red-100 rounded-xl text-xs font-semibold text-red-700 flex justify-between items-center shadow-xs">
            <span className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
              {errorBanner}
            </span>
            <button onClick={() => setErrorBanner("")} className="hover:text-red-900 text-base font-bold select-none">×</button>
          </div>
        )}

        {/* Dynamic Metric Summary Indicators */}
        <MetricCards tickets={tickets} />

        {/* Multi tab View Swapper */}
        {activeTab === "knowledge" ? (
          <VectorSandbox 
            docs={docs} 
            onDocAdded={fetchData} 
            aiStatus={aiStatus} 
          />
        ) : (
          /* Active Tickets Dashboard Grid */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            
            {/* Left Hand: Tickets Queue Board List */}
            <div className="lg:col-span-4 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-mono font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                  <Inbox className="w-4 h-4 text-indigo-500" /> Incoming Escalations Queue ({tickets.length})
                </h3>
                <button
                  onClick={() => setShowAddTicket(!showAddTicket)}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-600 hover:text-indigo-700 bg-indigo-50 hover:bg-indigo-100/80 px-3 py-1 rounded-lg cursor-pointer transition"
                >
                  <Plus className="w-3.5 h-3.5" /> New Ticket
                </button>
              </div>

              {/* Slide down Custom Ticket Creator Form */}
              {showAddTicket && (
                <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
                  <span className="text-[10px] font-mono font-bold text-indigo-600 uppercase block tracking-wider">
                    Submit Test Support Ticket
                  </span>
                  <form onSubmit={handleCreateTicketSubmit} className="space-y-3.5 text-xs">
                    <div className="grid grid-cols-2 gap-2.5">
                      <input
                        type="text"
                        required
                        placeholder="Customer Name"
                        value={tktName}
                        onChange={(e) => setTktName(e.target.value)}
                        className="w-full p-2.5 border border-slate-200 rounded-lg placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 bg-white"
                      />
                      <input
                        type="email"
                        required
                        placeholder="Email Address"
                        value={tktEmail}
                        onChange={(e) => setTktEmail(e.target.value)}
                        className="w-full p-2.5 border border-slate-200 rounded-lg placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 bg-white"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <select
                        value={tktCat}
                        onChange={(e) => setTktCat(e.target.value)}
                        className="w-full p-2.5 border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500"
                      >
                        <option value="API Integration">API Integration</option>
                        <option value="Network & API Access">Network & Access</option>
                        <option value="Core Infrastructure">Infrastructure</option>
                        <option value="Billing Policies">Billing Policies</option>
                        <option value="User Portal">User Portal</option>
                      </select>

                      <select
                        value={tktPriority}
                        onChange={(e) => setTktPriority(e.target.value as any)}
                        className="w-full p-2.5 border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500"
                      >
                        <option value="low">Low Priority</option>
                        <option value="medium">Medium Triage</option>
                        <option value="high">High Escalation</option>
                        <option value="urgent">Urgent Support</option>
                      </select>
                    </div>

                    <input
                      type="text"
                      required
                      placeholder="Support Issue Heading / Title"
                      value={tktTitle}
                      onChange={(e) => setTktTitle(e.target.value)}
                      className="w-full p-2.5 border border-slate-200 rounded-lg placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 bg-white"
                    />

                    <textarea
                      required
                      rows={3}
                      placeholder="Ticket description details..."
                      value={tktDesc}
                      onChange={(e) => setTktDesc(e.target.value)}
                      className="w-full p-2.5 border border-slate-200 rounded-lg placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 bg-white"
                    />

                    <textarea
                      rows={2}
                      placeholder="Raw server logs / stack trace output (Optional)"
                      value={tktLogs}
                      onChange={(e) => setTktLogs(e.target.value)}
                      className="w-full p-2.5 font-mono text-[11px] border border-slate-200 rounded-lg bg-slate-50/50 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500"
                    />

                    <div className="flex justify-end gap-2.5 pt-1.5 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => setShowAddTicket(false)}
                        className="px-4 py-2 font-medium bg-white text-slate-700 hover:bg-slate-50 rounded-lg border border-slate-300 shadow-xs cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={submittingTicket}
                        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white rounded-lg font-semibold shadow-md shadow-indigo-200 cursor-pointer"
                      >
                        {submittingTicket ? "Submitting..." : "Add to Database"}
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* Filters Section */}
              <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-xs space-y-3">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                    <Filter className="w-3.5 h-3.5 text-indigo-500" /> Filter Ticket Queue
                  </span>
                  {(filterStatus !== 'all' || filterPriority !== 'all' || filterCategory !== 'all') && (
                    <button 
                      type="button"
                      onClick={() => { setFilterStatus('all'); setFilterPriority('all'); setFilterCategory('all'); }} 
                      className="text-[10px] font-mono font-bold text-indigo-600 hover:text-indigo-700 hover:underline cursor-pointer"
                    >
                      Reset Filters
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div className="space-y-1">
                    <label className="text-[9px] font-mono text-slate-400 uppercase font-black block">Status</label>
                    <select 
                      value={filterStatus}
                      onChange={(e) => setFilterStatus(e.target.value)}
                      className="w-full text-xs font-semibold bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500"
                    >
                      <option value="all">All Statuses</option>
                      <option value="open">Open</option>
                      <option value="triaged">Triaged</option>
                      <option value="drafting">Drafting</option>
                      <option value="resolved">Resolved</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] font-mono text-slate-400 uppercase font-black block">Priority</label>
                    <select 
                      value={filterPriority}
                      onChange={(e) => setFilterPriority(e.target.value)}
                      className="w-full text-xs font-semibold bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500"
                    >
                      <option value="all">All Priorities</option>
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                      <option value="urgent">Urgent</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] font-mono text-slate-400 uppercase font-black block">Category</label>
                    <select 
                      value={filterCategory}
                      onChange={(e) => setFilterCategory(e.target.value)}
                      className="w-full text-xs font-semibold bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500"
                    >
                      <option value="all">All Categories</option>
                      {uniqueCategories.map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Bulk Actions Indicator if items selected */}
              {bulkSelectedIds.length > 0 && (
                <div className="bg-gradient-to-r from-indigo-50 to-purple-50 text-indigo-950 border border-indigo-200 rounded-xl p-4 flex flex-col gap-3 shadow-sm animate-fade-in text-xs font-medium">
                  <div className="flex items-center justify-between border-b border-indigo-100/50 pb-2">
                    <span className="font-sans font-bold text-indigo-700 flex items-center gap-1.5">
                      <span className="flex h-2 w-2 relative">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
                      </span>
                      {bulkSelectedIds.length} ticket{bulkSelectedIds.length === 1 ? '' : 's'} checked
                    </span>
                    <button 
                      type="button"
                      onClick={() => setBulkSelectedIds([])} 
                      className="text-[10px] uppercase font-mono font-bold text-indigo-500 hover:text-indigo-700 cursor-pointer"
                    >
                      Clear Target Box
                    </button>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <label className="text-[9px] font-mono text-indigo-600 uppercase block font-bold mb-1">Set Status</label>
                      <select 
                        onChange={(e) => {
                          const val = e.target.value;
                          if (val) handleBulkAction("status", val);
                        }}
                        className="w-full bg-white text-slate-800 border border-indigo-200 rounded-lg px-2 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 shadow-2xs cursor-pointer"
                        defaultValue=""
                        disabled={bulkOperating}
                      >
                        <option value="" disabled>Choose status...</option>
                        <option value="open">Open</option>
                        <option value="triaged">Triaged</option>
                        <option value="drafting">Drafting</option>
                        <option value="resolved">Resolved</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[9px] font-mono text-indigo-600 uppercase block font-bold mb-1">Set Priority</label>
                      <select 
                        onChange={(e) => {
                          const val = e.target.value;
                          if (val) handleBulkAction("priority", val);
                        }}
                        className="w-full bg-white text-slate-800 border border-indigo-200 rounded-lg px-2 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 shadow-2xs cursor-pointer"
                        defaultValue=""
                        disabled={bulkOperating}
                      >
                        <option value="" disabled>Choose priority...</option>
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                        <option value="urgent">Urgent</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex gap-2 items-center mt-1.5 pt-2.5 border-t border-indigo-100/50">
                    <button
                      type="button"
                      onClick={() => {
                        if (confirm(`Are you sure you want to delete ${bulkSelectedIds.length} tickets in bulk?`)) {
                          handleBulkAction("action", "delete");
                        }
                      }}
                      disabled={bulkOperating}
                      className="flex-1 py-1.5 font-bold text-red-600 bg-red-50 hover:bg-red-100 text-center rounded-lg border border-red-200 transition text-[10px] cursor-pointer"
                    >
                      Delete Selected
                    </button>
                  </div>
                </div>
              )}

              {/* Select All Toggle Header */}
              {filteredTickets.length > 0 && (
                <div className="flex items-center justify-between px-3 py-2 bg-slate-100/80 border border-slate-200 rounded-xl">
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input 
                      type="checkbox"
                      checked={filteredTickets.length > 0 && filteredTickets.every(t => bulkSelectedIds.includes(t.id))}
                      onChange={(e) => {
                        if (e.target.checked) {
                          const allFilteredIds = filteredTickets.map(t => t.id);
                          setBulkSelectedIds(prev => Array.from(new Set([...prev, ...allFilteredIds])));
                        } else {
                          const allFilteredIds = filteredTickets.map(t => t.id);
                          setBulkSelectedIds(prev => prev.filter(id => !allFilteredIds.includes(id)));
                        }
                      }}
                      className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500/10 cursor-pointer w-3.5 h-3.5"
                    />
                    <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wide">
                      Select All Filtered ({filteredTickets.length})
                    </span>
                  </label>
                  
                  <span className="text-[10px] font-mono text-slate-400 font-bold">
                    Showing {filteredTickets.length} of {tickets.length}
                  </span>
                </div>
              )}

              {/* Tickets List Area Feed */}
              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs divide-y divide-slate-100 max-h-[640px] overflow-y-auto pr-1">
                {filteredTickets.length === 0 ? (
                  <div className="p-8 text-center text-slate-400">
                    <Inbox className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <p className="text-sm font-medium">Empty Queue Feed</p>
                  </div>
                ) : (
                  filteredTickets.map((tkt) => (
                    <div
                      key={tkt.id}
                      onClick={() => setSelectedTicketId(tkt.id)}
                      className={`p-4 text-left transition select-none cursor-pointer relative ${
                        selectedTicketId === tkt.id 
                          ? "bg-indigo-50/20 border-l-4 border-indigo-600" 
                          : "hover:bg-slate-50/50"
                      }`}
                    >
                      <div className="flex gap-3 items-start">
                        {/* Selector Checkbox */}
                        <div className="pt-0.5" onClick={(e) => e.stopPropagation()}>
                          <input
                            type="checkbox"
                            checked={bulkSelectedIds.includes(tkt.id)}
                            onChange={(e) => {
                              const isChecked = e.target.checked;
                              setBulkSelectedIds(prev => 
                                isChecked 
                                  ? [...prev, tkt.id] 
                                  : prev.filter(id => id !== tkt.id)
                              );
                            }}
                            className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer w-3.5 h-3.5"
                          />
                        </div>

                        {/* Ticket Content */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2 mb-1.5">
                            <span className="font-mono text-[10px] text-indigo-600 bg-indigo-50/40 px-1.5 py-0.5 rounded font-bold uppercase">
                              ID: {tkt.id}
                            </span>
                            
                            <div className="flex items-center gap-1.5">
                              {/* Priority Indicator */}
                              <span className={`px-2 py-0.5 rounded text-[8px] font-mono font-bold uppercase ${
                                tkt.priority === 'urgent' ? 'bg-red-50 text-red-600 border border-red-100' :
                                tkt.priority === 'high' ? 'bg-amber-50 text-amber-600 border border-amber-100' :
                                tkt.priority === 'medium' ? 'bg-indigo-50 text-indigo-600 border border-indigo-100' :
                                'bg-blue-50 text-blue-600 border border-blue-100'
                              }`}>
                                {tkt.priority}
                              </span>
                              
                              {/* Status badge */}
                              {tkt.status === 'resolved' ? (
                                <span className="bg-emerald-50 text-emerald-600 font-bold text-[8px] px-1.5 py-0.5 rounded border border-emerald-100">
                                  Resolved
                                </span>
                              ) : tkt.status === 'triaged' ? (
                                <span className="bg-indigo-50 text-indigo-600 font-bold text-[8px] px-1.5 py-0.5 rounded border border-indigo-100">
                                  Triaged
                                </span>
                              ) : tkt.status === 'drafting' ? (
                                <span className="bg-sky-50 text-sky-600 font-bold text-[8px] px-1.5 py-0.5 rounded border border-sky-100">
                                  Drafting
                                </span>
                              ) : (
                                <span className="bg-amber-50 text-amber-500 font-bold text-[8px] px-1.5 py-0.5 rounded border border-amber-100 animate-pulse">
                                  Open
                                </span>
                              )}
                            </div>
                          </div>

                          <h4 className="text-xs font-bold text-slate-800 truncate tracking-tight">
                            {tkt.title}
                          </h4>

                          <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed mt-1">
                            {tkt.description}
                          </p>

                          <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono mt-3 border-t border-slate-100 pt-2 bg-white/50">
                            <span className="truncate max-w-[110px] sm:max-w-[130px] font-semibold text-slate-600">{tkt.customerName}</span>
                            <span>{new Date(tkt.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Right Hand: Active Support Ticket Resolution Workspace area */}
            <div className="lg:col-span-8">
              <TicketWorkspace 
                ticket={selectedTicket} 
                docs={docs} 
                onTicketUpdated={fetchData} 
              />
            </div>

          </div>
        )}

      </main>

      {/* Footer matching Design Footer */}
      <footer className="px-6 py-3.5 bg-slate-100 border-t border-slate-200 flex justify-between items-center text-[10px] text-slate-500 font-medium">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span> 
            Pinecone DB Sync Connected
          </span>
          <span className="text-slate-300">|</span>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-indigo-500"></span> 
            Semantic Retrieval v2.4
          </span>
        </div>
        <div className="text-slate-400">
          Last queue sync: seconds ago • L1/L2 Automation Matrix Enabled
        </div>
      </footer>

    </div>
  );
}
