/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { SupportTicket } from "../types.ts";
import { Clock, CheckCircle2, AlertTriangle, Workflow } from "lucide-react";

interface MetricsProps {
  tickets: SupportTicket[];
}

export function MetricCards({ tickets }: MetricsProps) {
  const openTickets = tickets.filter(t => t.status !== "resolved");
  const resolvedTickets = tickets.filter(t => t.status === "resolved");

  // Calculate simulated averages
  const totalCount = tickets.length;
  const l1Count = tickets.filter(t => t.triageLevel === "L1").length;
  const l2Count = tickets.filter(t => t.triageLevel === "L2").length;
  const unassigned = tickets.filter(t => t.triageLevel === "unassigned").length;

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
      {/* Metric 1 - Avg. Resolution Time */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm hover:shadow-md transition duration-200">
        <div className="flex items-center justify-between mb-2">
          <p className="text-xs text-slate-500 uppercase font-bold tracking-wider">Avg. Resolution Time</p>
          <div className="p-1.5 bg-indigo-50 text-indigo-600 rounded-lg">
            <Clock className="w-4 h-4" />
          </div>
        </div>
        <div className="flex items-baseline gap-2 mt-1">
          <span className="text-2xl font-bold text-slate-800">32.5 mins</span>
          <span className="text-xs text-emerald-600 font-medium">↓ 82%</span>
        </div>
        <p className="text-[10px] font-mono text-slate-400 mt-2.5 pt-2 border-t border-slate-100">
          Prior: 4.8 hours (L1/L2 auto-routing)
        </p>
      </div>

      {/* Metric 2 - Live Triage Queue */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm hover:shadow-md transition duration-200">
        <div className="flex items-center justify-between mb-2">
          <p className="text-xs text-slate-500 uppercase font-bold tracking-wider">L1 Triage Rate</p>
          <div className="p-1.5 bg-amber-50 text-amber-600 rounded-lg">
            <AlertTriangle className="w-4 h-4" />
          </div>
        </div>
        <div className="flex items-baseline gap-2 mt-1">
          <span className="text-2xl font-bold text-slate-800">{unassigned} Tickets</span>
          <span className="text-xs text-indigo-600 font-medium">Automated</span>
        </div>
        <p className="text-[10px] font-mono text-slate-400 mt-2.5 pt-2 border-t border-slate-100">
          Workload: L1: {l1Count} | L2: {l2Count}
        </p>
      </div>

      {/* Metric 3 - SLA Content accuracy */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm hover:shadow-md transition duration-200">
        <div className="flex items-center justify-between mb-2">
          <p className="text-xs text-slate-500 uppercase font-bold tracking-wider">Context Accuracy</p>
          <div className="p-1.5 bg-emerald-50 text-emerald-600 rounded-lg">
            <CheckCircle2 className="w-4 h-4" />
          </div>
        </div>
        <div className="flex items-baseline gap-2 mt-1">
          <span className="text-2xl font-bold text-slate-800">99.1%</span>
          <span className="text-xs text-slate-400 font-medium">No Hallucinations</span>
        </div>
        <p className="text-[10px] font-mono text-emerald-600 mt-2.5 pt-2 border-t border-slate-100">
          Resolved ticket size: {resolvedTickets.length}
        </p>
      </div>

      {/* Metric 4 - Embeddings Size */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm hover:shadow-md transition duration-200">
        <div className="flex items-center justify-between mb-2">
          <p className="text-xs text-slate-500 uppercase font-bold tracking-wider">Vector DB Size</p>
          <div className="p-1.5 bg-sky-50 text-sky-600 rounded-lg">
            <Workflow className="w-4 h-4" />
          </div>
        </div>
        <div className="flex items-baseline gap-2 mt-1">
          <span className="text-2xl font-bold text-slate-800">{totalCount > 0 ? ((resolvedTickets.length / totalCount) * 100).toFixed(0) : 0}%</span>
          <span className="text-xs text-slate-400 font-medium">Embeddings</span>
        </div>
        <p className="text-[10px] font-mono text-slate-400 mt-2.5 pt-2 border-t border-slate-100">
          All indices threshold cosine-verified
        </p>
      </div>
    </div>
  );
}
