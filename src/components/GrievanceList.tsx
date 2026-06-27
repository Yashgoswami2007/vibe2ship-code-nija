import React, { useState } from 'react';
import { Search, MapPin, AlertTriangle, CheckCircle, Clock, ShieldAlert, ArrowRight, Eye } from 'lucide-react';
import { CivicIssue, IssueCategory, IssueStatus } from '../types';

interface GrievanceListProps {
  issues: CivicIssue[];
  selectedId: string | null;
  onSelect: (issue: CivicIssue) => void;
}

export default function GrievanceList({ issues, selectedId, onSelect }: GrievanceListProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [catFilter, setCatFilter] = useState<string>('all');
  const [wardFilter, setWardFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const filteredIssues = issues.filter(issue => {
    const matchesSearch = 
      issue.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      issue.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      issue.location.address.toLowerCase().includes(searchTerm.toLowerCase());
      
    const matchesCat = catFilter === 'all' || issue.category === catFilter;
    const matchesWard = wardFilter === 'all' || issue.location.ward === wardFilter;
    const matchesStatus = statusFilter === 'all' || issue.status === statusFilter;

    return matchesSearch && matchesCat && matchesWard && matchesStatus;
  });

  const getCategoryEmoji = (cat: IssueCategory) => {
    switch (cat) {
      case 'pothole': return '🕳️';
      case 'streetlight': return '💡';
      case 'water_leak': return '💧';
      case 'waste': return '🗑️';
      default: return '📍';
    }
  };

  const getStatusBadge = (status: IssueStatus) => {
    switch (status) {
      case 'new':
        return <span className="px-2 py-0.5 text-[10px] font-medium font-sans bg-white text-gray-700 border border-gray-200">Triaging</span>;
      case 'triaged':
        return <span className="px-2 py-0.5 text-[10px] font-medium font-sans bg-white text-gray-700 border border-gray-200">Triaged</span>;
      case 'dispatched':
        return <span className="px-2 py-0.5 text-[10px] font-medium font-sans bg-white text-gray-900 border border-black">SLA Active</span>;
      case 'escalated':
        return <span className="px-2 py-0.5 text-[10px] font-medium font-sans bg-black text-white border border-black flex items-center gap-1"><ShieldAlert className="h-3 w-3" /> SLA BREACH</span>;
      case 'awaiting_verification':
        return <span className="px-2 py-0.5 text-[10px] font-medium font-sans bg-gray-100 text-gray-800 border border-gray-200">Reviewing Fix</span>;
      case 'resolved':
        return <span className="px-2 py-0.5 text-[10px] font-medium font-sans bg-gray-50 text-gray-600 border border-gray-200 flex items-center gap-0.5">✓ Verified</span>;
    }
  };

  const getSlaIndicator = (issue: CivicIssue) => {
    if (issue.status === 'resolved') {
      return (
        <div className="flex items-center space-x-1 text-gray-500 font-sans text-[10px]">
          <CheckCircle className="h-3 w-3" />
          <span>Closed within SLA</span>
        </div>
      );
    }

    if (issue.status === 'awaiting_verification') {
      return (
        <div className="flex items-center space-x-1 text-gray-500 font-sans text-[10px]">
          <Eye className="h-3 w-3" />
          <span>Awaiting Sign-off</span>
        </div>
      );
    }

    if (issue.status === 'escalated') {
      return (
        <div className="flex items-center space-x-1 text-black font-sans text-[10px] font-medium border border-gray-200 px-1 py-0.5 bg-gray-50">
          <Clock className="h-3 w-3" />
          <span>SLA BREACHED: Escalated</span>
        </div>
      );
    }

    const createdAt = new Date(issue.createdAt).getTime();
    const now = new Date().getTime();
    
    let thresholdHrs = 48;
    if (issue.category === 'streetlight') thresholdHrs = 12;
    if (issue.category === 'waste') thresholdHrs = 24;

    const elapsedHrs = (now - createdAt) / (1000 * 60 * 60);
    const remainingHrs = thresholdHrs - elapsedHrs;

    if (remainingHrs <= 0) {
      return (
        <div className="flex items-center space-x-1 text-black font-sans text-[10px] font-medium border border-black px-1 py-0.5">
          <AlertTriangle className="h-3 w-3" />
          <span>Breached (No Action)</span>
        </div>
      );
    } else {
      return (
        <div className="flex items-center space-x-1 text-gray-500 font-sans text-[10px]">
          <Clock className="h-3 w-3" />
          <span>SLA: <strong className="text-gray-900 font-medium">{Math.round(remainingHrs)}h remaining</strong></span>
        </div>
      );
    }
  };

  return (
    <div id="grievance-registry-container" className="bg-white border border-gray-200 flex flex-col h-full rounded-sm">
      {/* Search and filter header */}
      <div className="p-5 border-b border-gray-200 space-y-4 bg-gray-50">
        <h2 className="text-sm font-semibold text-gray-900 font-serif tracking-tight">Active Grievance Registry</h2>
        
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3.5 top-3 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search tickets, addresses..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full bg-white border border-gray-200 rounded-sm pl-10 pr-4 py-2 text-sm placeholder-gray-400 text-gray-900 outline-none focus:border-black transition"
          />
        </div>

        {/* Filters Grid */}
        <div className="grid grid-cols-3 gap-2 text-xs">
          {/* Status */}
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            className="bg-white border border-gray-200 rounded-sm px-2 py-1.5 text-gray-700 outline-none focus:border-black"
          >
            <option value="all">All States</option>
            <option value="dispatched">SLA Active</option>
            <option value="escalated">SLA Breach</option>
            <option value="awaiting_verification">Review Fix</option>
            <option value="resolved">Verified Closed</option>
          </select>

          {/* Category */}
          <select
            value={catFilter}
            onChange={e => setCatFilter(e.target.value)}
            className="bg-white border border-gray-200 rounded-sm px-2 py-1.5 text-gray-700 outline-none focus:border-black"
          >
            <option value="all">All Issues</option>
            <option value="pothole">Potholes</option>
            <option value="streetlight">Streetlights</option>
            <option value="water_leak">Water Leaks</option>
            <option value="waste">Solid Waste</option>
            <option value="other">Other</option>
          </select>

          {/* Ward */}
          <select
            value={wardFilter}
            onChange={e => setWardFilter(e.target.value)}
            className="bg-white border border-gray-200 rounded-sm px-2 py-1.5 text-gray-700 outline-none focus:border-black"
          >
            <option value="all">All Wards</option>
            <option value="Ward 12 (Vasant Kunj)">Ward 12</option>
            <option value="Ward 7 (Indiranagar)">Ward 7</option>
            <option value="Ward 5 (Bandra West)">Ward 5</option>
          </select>
        </div>
      </div>

      {/* Grid List */}
      <div className="flex-1 overflow-y-auto divide-y divide-gray-100 max-h-[640px]">
        {filteredIssues.length === 0 ? (
          <div className="p-8 text-center text-gray-400 text-sm font-sans flex flex-col justify-center items-center h-48 space-y-2">
            <span>NO MATCHING RECORDS</span>
            <span className="text-xs text-gray-300">Try adjusting your filters</span>
          </div>
        ) : (
          filteredIssues.map(issue => {
            const isSelected = selectedId === issue.id;
            return (
              <button
                key={issue.id}
                onClick={() => onSelect(issue)}
                className={`w-full text-left p-4 flex space-x-3 hover:bg-gray-50 transition cursor-pointer ${
                  isSelected ? 'bg-gray-50 border-l-2 border-black' : 'border-l-2 border-transparent'
                }`}
              >
                {/* Before Image Preview */}
                <div className="w-16 h-16 bg-gray-100 border border-gray-200 shrink-0 rounded-sm overflow-hidden">
                  <img src={issue.imageUrl} alt={issue.title} className="w-full h-full object-cover referrerPolicy='no-referrer'" />
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-[10px] font-medium font-mono text-gray-500 tracking-wide">{issue.id}</span>
                    {getStatusBadge(issue.status)}
                  </div>

                  <h3 className="text-xs font-semibold text-gray-900 truncate">
                    {getCategoryEmoji(issue.category)} {issue.title}
                  </h3>

                  <div className="flex items-center text-[10px] text-gray-500 font-sans mt-0.5">
                    <MapPin className="h-3 w-3 text-gray-400 mr-1 shrink-0" />
                    <span className="truncate">{issue.location.address}</span>
                  </div>

                  {/* SLA Tracker */}
                  <div className="pt-2 flex items-center justify-between border-t border-gray-100 mt-2">
                    {getSlaIndicator(issue)}
                    <span className="text-[9px] text-gray-400">
                      {new Date(issue.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                {/* Arrow */}
                <div className="flex items-center justify-center shrink-0 pl-1 text-gray-300">
                  <ArrowRight className="h-4 w-4" />
                </div>
              </button>
            );
          })
        )}
      </div>

      <div className="bg-white border-t border-gray-200 p-3 text-[10px] text-gray-500 flex justify-between font-mono">
        <span>TOTAL: {issues.length}</span>
        <span>MATCHING: {filteredIssues.length}</span>
      </div>
    </div>
  );
}
