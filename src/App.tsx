import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import IntakeForm from './components/IntakeForm';
import GrievanceList from './components/GrievanceList';
import GrievanceDetail from './components/GrievanceDetail';
import AnalyticsDashboard from './components/AnalyticsDashboard';
import { CivicIssue } from './types';
import { ShieldAlert, PlusCircle, BarChart2, MessageSquare, Sparkles, AlertCircle, RefreshCw } from 'lucide-react';

export default function App() {
  const [issues, setIssues] = useState<CivicIssue[]>([]);
  const [selectedIssue, setSelectedIssue] = useState<CivicIssue | null>(null);
  const [activeTab, setActiveTab] = useState<'control' | 'file' | 'analytics'>('control');
  
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [leaping, setLeaping] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [resetting, setResetting] = useState(false);

  // Initial load
  useEffect(() => {
    fetchIssues();
  }, []);

  const fetchIssues = async (selectId?: string) => {
    try {
      setLoading(true);
      const res = await fetch('/api/issues');
      if (!res.ok) throw new Error('Failed to load issues');
      const data = await res.json();
      setIssues(data);
      
      // Auto-select first issue or preserve selection
      if (data.length > 0) {
        const targetId = selectId || selectedIssue?.id;
        const matching = data.find((i: CivicIssue) => i.id === targetId);
        setSelectedIssue(matching || data[0]);
      } else {
        setSelectedIssue(null);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleResetDatabase = async () => {
    setResetting(true);
    try {
      const res = await fetch('/api/database/reset', { method: 'POST' });
      if (!res.ok) throw new Error('Reset failed');
      await fetchIssues();
    } catch (err) {
      console.error(err);
    } finally {
      setResetting(false);
    }
  };

  const handleSubmitIssue = async (formData: any) => {
    setSubmitting(true);
    try {
      const res = await fetch('/api/issues', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (!res.ok) throw new Error('Submission failed');
      const newIssue = await res.json();
      
      // Refresh list, select newly created, and switch to active control tab
      await fetchIssues(newIssue.id);
      setActiveTab('control');
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleTimeLeap = async (id: string) => {
    setLeaping(true);
    try {
      const res = await fetch(`/api/issues/${id}/simulate-time-leap`, { method: 'POST' });
      if (!res.ok) throw new Error('Time leap failed');
      const updated = await res.json();
      
      // Sync list and selection
      setIssues(prev => prev.map(issue => issue.id === id ? updated : issue));
      setSelectedIssue(updated);
    } catch (err) {
      console.error(err);
    } finally {
      setLeaping(false);
    }
  };

  const handleVerifyAfter = async (id: string, url: string) => {
    setVerifying(true);
    try {
      const res = await fetch(`/api/issues/${id}/verify-after`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ afterImageUrl: url })
      });
      if (!res.ok) throw new Error('Verification failed');
      const updated = await res.json();
      
      // Sync list and selection
      setIssues(prev => prev.map(issue => issue.id === id ? updated : issue));
      setSelectedIssue(updated);
    } catch (err) {
      console.error(err);
    } finally {
      setVerifying(false);
    }
  };

  const handleAddComment = async (id: string, message: string, actor: any) => {
    try {
      const res = await fetch(`/api/issues/${id}/log-comment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, actor })
      });
      if (!res.ok) throw new Error('Comment log failed');
      const updated = await res.json();
      
      setIssues(prev => prev.map(issue => issue.id === id ? updated : issue));
      setSelectedIssue(updated);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div id="setu-application-root" className="min-h-screen bg-white flex flex-col text-gray-900 antialiased font-sans">
      
      {/* Header Metric Bar */}
      <Header issues={issues} onReset={handleResetDatabase} resetting={resetting} />

      {/* Main Tab Controller Bar */}
      <nav id="setu-tab-navigator" className="bg-white border-b border-gray-200 shrink-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-8 h-14">
            <button
              onClick={() => setActiveTab('control')}
              className={`flex items-center space-x-2 text-sm font-medium border-b-2 px-1 transition duration-150 cursor-pointer ${
                activeTab === 'control' 
                  ? 'border-black text-black' 
                  : 'border-transparent text-gray-500 hover:text-gray-900 hover:border-gray-300'
              }`}
            >
              <ShieldAlert className="h-4 w-4 shrink-0" />
              <span>Grievance Control Hub</span>
            </button>

            <button
              onClick={() => setActiveTab('file')}
              className={`flex items-center space-x-2 text-sm font-medium border-b-2 px-1 transition duration-150 cursor-pointer ${
                activeTab === 'file' 
                  ? 'border-black text-black' 
                  : 'border-transparent text-gray-500 hover:text-gray-900 hover:border-gray-300'
              }`}
            >
              <PlusCircle className="h-4 w-4 shrink-0" />
              <span>File New Grievance</span>
            </button>

            <button
              onClick={() => setActiveTab('analytics')}
              className={`flex items-center space-x-2 text-sm font-medium border-b-2 px-1 transition duration-150 cursor-pointer ${
                activeTab === 'analytics' 
                  ? 'border-black text-black' 
                  : 'border-transparent text-gray-500 hover:text-gray-900 hover:border-gray-300'
              }`}
            >
              <BarChart2 className="h-4 w-4 shrink-0" />
              <span>SLA Analytics Center</span>
            </button>
          </div>
        </div>
      </nav>

      {/* Workspace Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 overflow-hidden">
        
        {loading && issues.length === 0 ? (
          /* Central Loading spinner */
          <div className="flex flex-col items-center justify-center h-96 space-y-3 font-mono text-sm text-gray-400">
            <RefreshCw className="h-8 w-8 animate-spin text-gray-500" />
            <span>SYNCING REGISTRY...</span>
          </div>
        ) : (
          /* Tab Contents */
          <div className="h-full">
            
            {activeTab === 'control' && (
              /* Split Screen Control Hub */
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch h-full">
                
                {/* Left pane: Grid Registry list */}
                <div className="lg:col-span-5 h-full">
                  <GrievanceList
                    issues={issues}
                    selectedId={selectedIssue?.id || null}
                    onSelect={(issue) => setSelectedIssue(issue)}
                  />
                </div>

                {/* Right pane: Deep Diagnostic inspector */}
                <div className="lg:col-span-7 h-full">
                  {selectedIssue ? (
                    <GrievanceDetail
                      issue={selectedIssue}
                      onTimeLeap={handleTimeLeap}
                      onVerifyAfter={handleVerifyAfter}
                      onAddComment={handleAddComment}
                      leaping={leaping}
                      verifying={verifying}
                    />
                  ) : (
                    <div className="bg-gray-50 border border-gray-200 p-8 text-center text-gray-500 text-sm h-full flex flex-col justify-center items-center">
                      <span>Select a record to inspect</span>
                    </div>
                  )}
                </div>

              </div>
            )}

            {activeTab === 'file' && (
              /* Portal Intake Form Form */
              <div className="max-w-3xl mx-auto h-full">
                <IntakeForm
                  onSubmit={handleSubmitIssue}
                  submitting={submitting}
                />
              </div>
            )}

            {activeTab === 'analytics' && (
              /* SLA Analytics Dashboard */
              <div className="max-w-5xl mx-auto">
                <AnalyticsDashboard issues={issues} />
              </div>
            )}

          </div>
        )}

      </main>

      {/* Humble Footer */}
      <footer className="bg-white border-t border-gray-200 text-gray-500 text-xs py-6 text-center shrink-0">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-2">
          <span>Setu © 2026</span>
          <span className="flex items-center gap-1">
            <Sparkles className="h-3 w-3 text-black" />
            Powered by Google AI Studio
          </span>
        </div>
      </footer>

    </div>
  );
}
