import React from 'react';
import { ShieldAlert, TrendingUp, CheckCircle, RefreshCw, Sparkles } from 'lucide-react';
import { CivicIssue } from '../types';

interface HeaderProps {
  issues: CivicIssue[];
  onReset: () => void;
  resetting: boolean;
}

export default function Header({ issues, onReset, resetting }: HeaderProps) {
  const activeCount = issues.filter(i => i.status !== 'resolved').length;
  const resolvedCount = issues.filter(i => i.status === 'resolved').length;
  
  // Calculate SLA compliance
  const escalatedCount = issues.filter(i => i.status === 'escalated' || (i.ticket && i.ticket.escalationCount > 0)).length;
  const totalCount = issues.length;
  const complianceRate = totalCount > 0 ? Math.round(((totalCount - escalatedCount) / totalCount) * 100) : 100;

  return (
    <header id="setu-header" className="bg-white border-b border-gray-200 text-gray-900 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo & Slogan */}
          <div className="flex items-center space-x-3">
            <div className="text-black flex items-center justify-center border border-gray-200 p-2 rounded-sm bg-gray-50">
              <ShieldAlert className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-2xl font-bold tracking-tight text-black">SETU</span>
                <span className="px-2 py-0.5 text-[10px] font-medium bg-gray-100 text-gray-600 rounded-sm border border-gray-200 uppercase tracking-wider flex items-center gap-1">
                  AI Civic Agent
                </span>
              </div>
              <p className="text-xs text-gray-500 font-serif">Bridges Citizen Grievances to Government Action</p>
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="hidden md:flex items-center space-x-6 text-xs font-mono">
            <div className="px-4 py-2 flex items-center space-x-2.5 border-l border-gray-200">
              <span className="h-2 w-2 rounded-full bg-gray-400"></span>
              <div>
                <div className="text-gray-400 text-[10px]">ACTIVE TRACKING</div>
                <div className="text-sm font-bold text-gray-900">{activeCount} Cases</div>
              </div>
            </div>

            <div className="px-4 py-2 flex items-center space-x-2.5 border-l border-gray-200">
              <TrendingUp className="h-4 w-4 text-gray-400" />
              <div>
                <div className="text-gray-400 text-[10px]">SLA COMPLIANCE</div>
                <div className="text-sm font-bold text-gray-900">{complianceRate}%</div>
              </div>
            </div>

            <div className="px-4 py-2 flex items-center space-x-2.5 border-l border-r border-gray-200">
              <CheckCircle className="h-4 w-4 text-gray-400" />
              <div>
                <div className="text-gray-400 text-[10px]">VERIFIED FIXES</div>
                <div className="text-sm font-bold text-gray-900">{resolvedCount} Closed</div>
              </div>
            </div>
          </div>

          {/* Demo Reset Tool */}
          <div className="flex items-center space-x-3">
            <button
              id="btn-demo-reset"
              onClick={onReset}
              disabled={resetting}
              className="flex items-center space-x-1.5 px-4 py-2 text-xs font-medium text-gray-600 hover:text-black bg-white hover:bg-gray-50 border border-gray-200 rounded-sm transition duration-200 disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${resetting ? 'animate-spin text-black' : 'text-gray-400'}`} />
              <span>{resetting ? 'RESETTING...' : 'RESET DEMO DB'}</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
