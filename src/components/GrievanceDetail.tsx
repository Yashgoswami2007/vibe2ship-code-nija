import React, { useState } from 'react';
import { Mail, Clock, ShieldAlert, CheckCircle, RefreshCw, AlertTriangle, Eye, Send, Sparkles, MessageSquare, ArrowRight, MapPin } from 'lucide-react';
import { CivicIssue, TicketLog } from '../types';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for default marker icons in Leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

interface GrievanceDetailProps {
  issue: CivicIssue;
  onTimeLeap: (id: string) => Promise<void>;
  onVerifyAfter: (id: string, url: string) => Promise<void>;
  onAddComment: (id: string, message: string, actor: 'Department Staff' | 'Citizen' | 'RWA Representative') => Promise<void>;
  leaping: boolean;
  verifying: boolean;
}

export default function GrievanceDetail({
  issue,
  onTimeLeap,
  onVerifyAfter,
  onAddComment,
  leaping,
  verifying
}: GrievanceDetailProps) {
  const [activeTab, setActiveTab] = useState<'dossier' | 'logs'>('dossier');
  const [commentText, setCommentText] = useState('');
  const [commentActor, setCommentActor] = useState<'Department Staff' | 'Citizen' | 'RWA Representative'>('Department Staff');

  if (!issue.ticket) {
    return (
      <div className="bg-gray-50 border border-gray-200 p-8 text-center text-gray-500 text-sm h-full flex flex-col justify-center items-center">
        <span>No active ticket linked to this issue.</span>
      </div>
    );
  }

  const ticket = issue.ticket;

  const handlePostComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    await onAddComment(issue.id, commentText, commentActor);
    setCommentText('');
  };

  const getLogIcon = (type: string) => {
    switch (type) {
      case 'create':
        return <div className="bg-white p-1.5 border border-gray-200"><MessageSquare className="h-3.5 w-3.5 text-gray-600" /></div>;
      case 'dispatch':
        return <div className="bg-white p-1.5 border border-gray-200"><Send className="h-3.5 w-3.5 text-gray-600" /></div>;
      case 'auto_followup':
        return <div className="bg-white p-1.5 border border-gray-200"><Clock className="h-3.5 w-3.5 text-gray-600" /></div>;
      case 'escalate_rwa':
      case 'escalate_rti':
        return <div className="bg-white p-1.5 border border-gray-200"><ShieldAlert className="h-3.5 w-3.5 text-gray-600" /></div>;
      case 'verified':
        return <div className="bg-white p-1.5 border border-gray-200"><Sparkles className="h-3.5 w-3.5 text-gray-600" /></div>;
      case 'status_update':
        return <div className="bg-white p-1.5 border border-gray-200"><CheckCircle className="h-3.5 w-3.5 text-gray-600" /></div>;
      default:
        return <div className="bg-white p-1.5 border border-gray-200"><MessageSquare className="h-3.5 w-3.5 text-gray-400" /></div>;
    }
  };

  const getSlaHours = () => {
    if (issue.category === 'streetlight') return 12;
    if (issue.category === 'waste') return 24;
    return 48;
  };

  return (
    <div id={`dossier-${issue.id}`} className="bg-white border border-gray-200 rounded-sm flex flex-col h-full">
      
      {/* Detail Header */}
      <div className="bg-gray-50 border-b border-gray-200 p-5 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2 font-mono text-xs">
            <span className="bg-white text-gray-700 px-2.5 py-1 border border-gray-200 font-medium tracking-wide">{issue.id}</span>
            <span className="text-gray-300">|</span>
            <span className="text-gray-600 flex items-center gap-1 font-sans">
              <MapPin className="h-3.5 w-3.5 text-gray-400" /> {issue.location.ward}
            </span>
          </div>
          
          <div className="flex items-center space-x-1.5 bg-white px-2.5 py-1 border border-gray-200 text-[11px] font-mono font-medium text-gray-700">
            <Clock className="h-3.5 w-3.5 text-gray-400" />
            <span>SLA: {getSlaHours()}H</span>
          </div>
        </div>

        <h2 className="text-xl font-semibold tracking-tight text-gray-900 leading-snug font-serif">{issue.title}</h2>
        
        {/* Contact Info */}
        <div className="pt-3 border-t border-gray-200 flex flex-wrap justify-between items-center text-xs text-gray-500 gap-2">
          <span className="font-sans text-gray-600">
            RESPONSIBLE UNIT: <strong className="text-gray-900 font-semibold">{issue.location.departmentName}</strong>
          </span>
          <span className="font-mono text-[11px] text-gray-600 flex items-center gap-1 bg-white px-2 py-0.5 border border-gray-200">
            <Mail className="h-3 w-3 text-gray-400" /> {issue.location.departmentContact}
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white border-b border-gray-200 flex text-xs">
        <button
          onClick={() => setActiveTab('dossier')}
          className={`flex-1 py-3 text-center font-medium border-b-2 transition-all font-sans ${
            activeTab === 'dossier' ? 'border-black text-black bg-white' : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
          }`}
        >
          Grievance Dossier
        </button>
        <button
          onClick={() => setActiveTab('logs')}
          className={`flex-1 py-3 text-center font-medium border-b-2 transition-all font-sans ${
            activeTab === 'logs' ? 'border-black text-black bg-white' : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
          }`}
        >
          Live Audit Trail ({ticket.logs.length})
        </button>
      </div>

      {/* Scrollable Center Pane */}
      <div className="flex-1 p-5 overflow-y-auto max-h-[460px] space-y-6">
        
        {activeTab === 'dossier' ? (
          /* Grievance Dossier Tab */
          <div className="space-y-6 font-sans">
            {/* Outgoing Email Draft */}
            <div className="space-y-2">
              <div className="flex items-center justify-between border-b border-gray-100 pb-2">
                <span className="text-[10px] font-semibold text-gray-500 uppercase tracking-wide">Communication Draft</span>
                {ticket.dispatchedAt && (
                  <span className="text-[9px] font-mono bg-gray-50 text-gray-600 px-2 py-0.5 border border-gray-200">
                    ID: {ticket.emailMessageId?.substring(0, 16)}...
                  </span>
                )}
              </div>
              
              <div className="bg-gray-50 border border-gray-200 p-4 text-xs text-gray-700 font-mono overflow-x-auto whitespace-pre-wrap max-h-80 leading-relaxed">
                {ticket.draftText}
              </div>
              
              <div className="flex justify-end pt-2">
                <a
                  href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(issue.location.departmentContact)}&su=${encodeURIComponent(`Urgent Grievance Report: ${issue.title}`)}&body=${encodeURIComponent(ticket.draftText + `\n\nImage Evidence: ${issue.imageUrl}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center space-x-2 bg-black hover:bg-gray-800 text-white font-medium py-2 px-4 rounded-sm text-xs transition"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>Send via Gmail</span>
                </a>
              </div>
            </div>

            {/* Original description details */}
            <div className="space-y-2">
              <span className="text-[10px] font-semibold text-gray-500 uppercase tracking-wide block border-b border-gray-100 pb-2">Citizen Report</span>
              <p className="text-gray-800 leading-relaxed text-sm bg-white border border-gray-200 p-4">"{issue.description}"</p>
              
              {issue.transcript && (
                <div className="mt-3 p-3 bg-gray-50 border border-gray-200 text-xs text-gray-600">
                  <span className="font-semibold text-gray-800 block mb-1">Voice Record Attachment:</span>
                  <p className="italic font-serif">"{issue.transcript}"</p>
                </div>
              )}
            </div>

            {/* Geographical Context via Google Maps */}
            <div className="space-y-2">
              <div className="flex items-center justify-between border-b border-gray-100 pb-2">
                <span className="text-[10px] font-semibold text-gray-500 uppercase tracking-wide flex items-center gap-1.5"><MapPin className="h-3 w-3" /> Geographical Context</span>
              </div>
              <p className="text-xs text-gray-700 font-medium mb-3">
                {issue.location.address}
              </p>
              
              <div className="rounded-sm overflow-hidden border border-gray-200 h-64 bg-gray-100 relative z-0">
                <MapContainer center={[issue.location.lat, issue.location.lng]} zoom={15} style={{ width: '100%', height: '100%' }}>
                  <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />
                  <Marker position={[issue.location.lat, issue.location.lng]}>
                    <Popup>{issue.title}</Popup>
                  </Marker>
                </MapContainer>
              </div>
            </div>
          </div>
        ) : (
          /* Logs Audit Activity Trail Tab */
          <div className="relative border-l border-gray-200 pl-5 space-y-6 py-2 font-sans">
            {ticket.logs.map((log, idx) => (
              <div key={log.id} className="relative group text-xs">
                {/* Log Line Icon */}
                <div className="absolute -left-[32px] top-0.5">
                  {getLogIcon(log.type)}
                </div>

                <div className="space-y-1 bg-white hover:bg-gray-50 border border-gray-200 p-4 transition duration-200">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-semibold text-gray-900 leading-none">{log.title}</h4>
                    <span className="text-[9px] font-mono text-gray-400">
                      {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  
                  <p className="text-gray-600 leading-relaxed">{log.message}</p>
                  
                  <div className="flex items-center justify-between text-[9px] text-gray-400 font-mono pt-3 mt-3 border-t border-gray-100">
                    <span>ACTOR: <strong className="text-gray-700 font-sans">{log.actor}</strong></span>
                    <span>ID: {log.id}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Visual Proof Section (Before & After Photos) */}
        <div className="pt-6 border-t border-gray-200 space-y-4">
          <span className="text-[10px] font-semibold text-gray-500 uppercase tracking-wide block">Visual Corroboration Metadata</span>
          
          <div className="grid grid-cols-2 gap-4">
            {/* Before Photo */}
            <div className="space-y-2">
              <span className="text-[10px] font-medium text-gray-600 uppercase bg-gray-100 px-2 py-1 border border-gray-200">Before</span>
              <div className="aspect-video bg-gray-100 overflow-hidden border border-gray-200 relative group">
                <img src={issue.imageUrl} alt="Before damage" className="w-full h-full object-cover referrerPolicy='no-referrer'" />
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center text-xs text-white transition font-mono">
                  {issue.location.lat.toFixed(4)}, {issue.location.lng.toFixed(4)}
                </div>
              </div>
            </div>

            {/* After Photo */}
            <div className="space-y-2">
              <span className="text-[10px] font-medium text-gray-600 uppercase bg-gray-100 px-2 py-1 border border-gray-200">After</span>
              <div className="aspect-video bg-gray-50 overflow-hidden border border-gray-200 relative flex items-center justify-center">
                {issue.afterImageUrl ? (
                  <img src={issue.afterImageUrl} alt="Resolved fix" className="w-full h-full object-cover referrerPolicy='no-referrer'" />
                ) : (
                  <div className="p-3 text-center text-[10px] text-gray-400 font-mono w-full h-full flex flex-col justify-center items-center">
                    <Clock className="h-4 w-4 text-gray-300 mb-2 animate-pulse" />
                    <span className="font-medium">PENDING UPDATE</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* Footer Demo Simulation Controls Box */}
      <div className="bg-gray-50 border-t border-gray-200 p-5 space-y-4 shrink-0 font-sans text-xs">
        <div className="flex items-center justify-between border-b border-gray-200 pb-3">
          <span className="text-gray-600 text-xs font-semibold tracking-wide flex items-center gap-1.5">
            <RefreshCw className="h-3.5 w-3.5 text-gray-400" /> Demo Simulator
          </span>
        </div>

        {/* Dynamic Stepper Action Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Simulate Leap Button */}
          {issue.status !== 'resolved' && (
            <button
              onClick={() => onTimeLeap(issue.id)}
              disabled={leaping}
              className="flex items-center justify-center space-x-2 bg-white border border-gray-300 text-gray-900 font-medium hover:bg-gray-100 py-3 px-4 rounded-sm transition disabled:opacity-50"
            >
              <RefreshCw className={`h-4 w-4 ${leaping ? 'animate-spin text-gray-400' : 'text-gray-600'}`} />
              <div className="text-left">
                <div className="text-xs font-semibold leading-tight">
                  {issue.status === 'dispatched' && 'Simulate SLA Breach'}
                  {issue.status === 'escalated' && 'Force Repair Upload'}
                  {issue.status === 'awaiting_verification' && 'Run Sign-off'}
                </div>
              </div>
            </button>
          )}

          {/* Verification Trigger if awaiting_verification */}
          {issue.status === 'awaiting_verification' && (
            <button
              onClick={() => onVerifyAfter(issue.id, issue.afterImageUrl || '')}
              disabled={verifying}
              className="flex items-center justify-center space-x-2 bg-black text-white font-medium hover:bg-gray-800 py-3 px-4 rounded-sm transition disabled:opacity-50"
            >
              <Sparkles className={`h-4 w-4 ${verifying ? 'animate-spin' : ''}`} />
              <div className="text-left">
                <div className="text-xs font-semibold leading-tight">Run AI Verify</div>
              </div>
            </button>
          )}

          {/* Finished Resolved Badge */}
          {issue.status === 'resolved' && (
            <div className="bg-gray-100 border border-gray-200 text-gray-800 p-4 flex items-center justify-center space-x-3 sm:col-span-2">
              <CheckCircle className="h-5 w-5 text-gray-500" />
              <div className="text-left">
                <div className="text-sm font-semibold leading-tight">Case Resolved & Closed</div>
              </div>
            </div>
          )}
        </div>

        {/* Manual Comment Input Form */}
        <form onSubmit={handlePostComment} className="pt-3 border-t border-gray-200 flex flex-col sm:flex-row gap-2">
          <div className="flex items-center bg-white border border-gray-300 px-2 shrink-0 rounded-sm">
            <span className="text-[10px] text-gray-500 uppercase font-medium mr-1">Role:</span>
            <select
              value={commentActor}
              onChange={e => setCommentActor(e.target.value as any)}
              className="bg-transparent border-none outline-none text-gray-800 text-xs font-medium py-2 cursor-pointer focus:ring-0"
            >
              <option value="Department Staff">Dept Staff</option>
              <option value="Citizen">Citizen</option>
              <option value="RWA Representative">RWA Officer</option>
            </select>
          </div>
          
          <div className="flex-1 flex gap-2 w-full">
            <input
              type="text"
              placeholder="Post comment to live audit trail..."
              value={commentText}
              onChange={e => setCommentText(e.target.value)}
              className="bg-white border border-gray-300 rounded-sm px-3 py-2 text-sm text-gray-900 placeholder-gray-400 outline-none flex-1 focus:border-black"
            />
            <button
              type="submit"
              disabled={!commentText.trim()}
              className="bg-black hover:bg-gray-800 text-white px-4 py-2 rounded-sm font-medium text-xs disabled:opacity-50 transition"
            >
              Post
            </button>
          </div>
        </form>
      </div>

    </div>
  );
}
