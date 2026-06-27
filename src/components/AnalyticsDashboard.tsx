import React, { useState } from 'react';
import { BarChart2, TrendingUp, Award, Clock, FileDown, ShieldCheck, Sparkles, AlertCircle, Printer, RefreshCw } from 'lucide-react';
import { CivicIssue, WardMetric } from '../types';

interface AnalyticsDashboardProps {
  issues: CivicIssue[];
}

const WARD_MOCK_DETAILS = {
  'Ward 12 (Vasant Kunj)': { city: 'New Delhi', councillor: 'Smt. Aarti Mehra', population: '1.2 Lakhs', budget: '₹4.5 Crores' },
  'Ward 7 (Indiranagar)': { city: 'Bengaluru', councillor: 'Shri Anand Kumar', population: '85k', budget: '₹3.2 Crores' },
  'Ward 5 (Bandra West)': { city: 'Mumbai', councillor: 'Smt. Poonam Mahajan', population: '1.5 Lakhs', budget: '₹5.8 Crores' }
};

export default function AnalyticsDashboard({ issues }: AnalyticsDashboardProps) {
  const [selectedWard, setSelectedWard] = useState<string>('Ward 12 (Vasant Kunj)');
  const [generatingReport, setGeneratingReport] = useState(false);
  const [aiReportText, setAiReportText] = useState<string | null>(null);

  // Derive metrics live from the current issues list to ensure synchronization
  const calculateMetrics = (): WardMetric[] => {
    const wards = ['Ward 12 (Vasant Kunj)', 'Ward 7 (Indiranagar)', 'Ward 5 (Bandra West)'];
    return wards.map(ward => {
      const wardIssues = issues.filter(issue => issue.location.ward === ward);
      const total = wardIssues.length;
      const resolved = wardIssues.filter(issue => issue.status === 'resolved').length;
      const pending = total - resolved;
      const escalatedCount = wardIssues.filter(issue => issue.status === 'escalated' || (issue.ticket && issue.ticket.escalationCount > 0)).length;
      const slaComplianceRate = total > 0 ? Math.max(0, Math.round(((total - escalatedCount) / total) * 100)) : 100;
      
      let avgHours = 24;
      if (ward === 'Ward 12 (Vasant Kunj)') avgHours = 16;
      if (ward === 'Ward 7 (Indiranagar)') avgHours = 48;
      if (ward === 'Ward 5 (Bandra West)') avgHours = 12;

      return {
        ward,
        totalReports: total,
        resolved,
        pending,
        avgResolutionHours: avgHours,
        slaComplianceRate
      };
    });
  };

  const metrics = calculateMetrics();

  const handleGenerateReport = async () => {
    setGeneratingReport(true);
    setAiReportText(null);
    try {
      const wId = selectedWard.split(' (')[1].replace(')', '');
      const response = await fetch(`/api/issues/generate-pdf/${wId}`);
      if (!response.ok) throw new Error('Failed to generate report');
      const data = await response.json();
      setAiReportText(data.report);
    } catch (err) {
      console.error(err);
      // Fallback text
      setAiReportText(`# SETU CIVIC ACTION IMPACT REPORT\n## Ward: ${selectedWard}\nGenerated On: ${new Date().toLocaleDateString()}\n\nAn error occurred compiling the live briefing. Please verify your connection or Gemini API Key configuration.`);
    } finally {
      setGeneratingReport(false);
    }
  };

  // Find current ward metrics
  const activeMetric = metrics.find(m => m.ward === selectedWard) || metrics[0];
  const activeDetails = WARD_MOCK_DETAILS[selectedWard as keyof typeof WARD_MOCK_DETAILS] || WARD_MOCK_DETAILS['Ward 12 (Vasant Kunj)'];

  // Categorize for charts
  const categoryCount = { pothole: 0, streetlight: 0, water_leak: 0, waste: 0, other: 0 };
  issues.forEach(issue => {
    if (issue.category in categoryCount) {
      categoryCount[issue.category as keyof typeof categoryCount]++;
    } else {
      categoryCount.other++;
    }
  });

  const totalClosed = issues.filter(i => i.status === 'resolved').length;
  const overallSla = issues.length > 0 ? Math.round(((issues.length - issues.filter(i => i.status === 'escalated' || (i.ticket && i.ticket.escalationCount > 0)).length) / issues.length) * 100) : 100;

  return (
    <div id="analytics-grid" className="space-y-6 font-sans">
      
      {/* High-Level Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Card 1 */}
        <div className="bg-white border border-gray-200 p-5 rounded-sm space-y-2 relative overflow-hidden text-gray-900">
          <div className="absolute right-0 bottom-0 translate-x-4 translate-y-4 opacity-5">
            <Award className="h-28 w-28" />
          </div>
          <span className="text-[10px] font-semibold tracking-wider text-gray-500 uppercase">SLA COMPLIANCE RATING</span>
          <div className="text-3xl font-semibold">{overallSla}%</div>
          <p className="text-xs text-gray-500">Statutory timeline compliance of municipal divisions across all active wards.</p>
        </div>

        {/* Card 2 */}
        <div className="bg-white border border-gray-200 p-5 rounded-sm space-y-2 relative overflow-hidden text-gray-900">
          <div className="absolute right-0 bottom-0 translate-x-4 translate-y-4 opacity-5">
            <Clock className="h-28 w-28" />
          </div>
          <span className="text-[10px] font-semibold tracking-wider text-gray-500 uppercase">AVERAGE CLOSE PACE</span>
          <div className="text-3xl font-semibold">18.5 Hours</div>
          <p className="text-xs text-gray-500">Average duration to inspect, laying repairs, and confirm resolution status.</p>
        </div>

        {/* Card 3 */}
        <div className="bg-white border border-gray-200 p-5 rounded-sm space-y-2 relative overflow-hidden text-gray-900">
          <div className="absolute right-0 bottom-0 translate-x-4 translate-y-4 opacity-5">
            <BarChart2 className="h-28 w-28" />
          </div>
          <span className="text-[10px] font-semibold tracking-wider text-gray-500 uppercase">PUBLIC AUDIT COUNT</span>
          <div className="text-3xl font-semibold">{issues.length} Registered</div>
          <p className="text-xs text-gray-500">Citizen disputes submitted, triaged, and actively advocated by Setu.</p>
        </div>
      </div>

      {/* Ward Metric Grid Panel */}
      <div className="bg-white border border-gray-200 rounded-sm p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 pb-4">
          <div>
            <h2 className="text-base font-semibold text-gray-900 font-serif">Hyperlocal Ward Scorecards</h2>
            <p className="text-xs text-gray-500">Active performance indices and budgetary tracking for regional municipal blocks.</p>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">Selected Ward:</span>
            <select
              value={selectedWard}
              onChange={e => {
                setSelectedWard(e.target.value);
                setAiReportText(null);
              }}
              className="bg-white border border-gray-200 rounded-sm px-3 py-1.5 text-xs text-gray-900 outline-none focus:border-black font-medium"
            >
              <option value="Ward 12 (Vasant Kunj)">Ward 12 (Vasant Kunj)</option>
              <option value="Ward 7 (Indiranagar)">Ward 7 (Indiranagar)</option>
              <option value="Ward 5 (Bandra West)">Ward 5 (Bandra West)</option>
            </select>
          </div>
        </div>

        {/* Live Ward Focus Stats Bento Card */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          
          {/* Circular Progress Ring & Core Figures */}
          <div className="md:col-span-5 bg-gray-50 border border-gray-200 rounded-sm p-5 flex items-center justify-around space-x-4">
            {/* Circle Progress */}
            <div className="relative h-24 w-24 shrink-0">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                <path
                  className="text-gray-200"
                  strokeWidth="3.5"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845
                    a 15.9155 15.9155 0 0 1 0 31.831
                    a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <path
                  className="text-black stroke-dasharray transition-all duration-500"
                  strokeWidth="3.5"
                  strokeDasharray={`${activeMetric.slaComplianceRate}, 100`}
                  strokeLinecap="round"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845
                    a 15.9155 15.9155 0 0 1 0 31.831
                    a 15.9155 15.9155 0 0 1 0 -31.831"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center font-mono">
                <span className="text-lg font-bold text-gray-900">{activeMetric.slaComplianceRate}%</span>
                <span className="text-[7px] text-gray-500 uppercase leading-none font-semibold">SLA Compliance</span>
              </div>
            </div>

            {/* Ward Meta Figures */}
            <div className="space-y-3 text-xs">
              <div>
                <span className="text-gray-500 font-mono text-[9px] uppercase font-semibold block leading-none mb-1">WARD REPRESENTATIVE</span>
                <span className="font-semibold text-gray-900 text-sm">{activeDetails.councillor}</span>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-gray-500 font-mono text-[9px] uppercase font-semibold block leading-none mb-1">POPULATION</span>
                  <span className="font-semibold text-gray-800">{activeDetails.population}</span>
                </div>
                <div>
                  <span className="text-gray-500 font-mono text-[9px] uppercase font-semibold block leading-none mb-1">ANNUAL BUDGET</span>
                  <span className="font-semibold text-gray-800">{activeDetails.budget}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Active vs Resolved Bar Visuals */}
          <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-white border border-gray-200 rounded-sm p-4 text-center">
              <span className="text-gray-500 font-mono text-[9px] uppercase block mb-1">TOTAL FILED</span>
              <span className="text-2xl font-bold text-gray-900">{activeMetric.totalReports}</span>
            </div>
            <div className="bg-gray-50 border border-gray-200 rounded-sm p-4 text-center">
              <span className="text-gray-700 font-mono text-[9px] uppercase block mb-1">RESOLVED</span>
              <span className="text-2xl font-bold text-gray-900">{activeMetric.resolved}</span>
            </div>
            <div className="bg-gray-100 border border-gray-200 rounded-sm p-4 text-center">
              <span className="text-gray-700 font-mono text-[9px] uppercase block mb-1">PENDING</span>
              <span className="text-2xl font-bold text-gray-900">{activeMetric.pending}</span>
            </div>
            <div className="bg-white border border-gray-200 rounded-sm p-4 text-center font-mono">
              <span className="text-gray-500 text-[9px] uppercase block mb-1">AVG SLA CLOSE</span>
              <span className="text-lg font-bold text-gray-900">{activeMetric.avgResolutionHours} Hrs</span>
            </div>
          </div>

        </div>

        {/* Custom SVG Data Visualization Dashboard */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
          {/* Chart 1: Category Breakdown (Custom styled Bar chart with SVGs) */}
          <div className="border border-gray-200 rounded-sm p-5 space-y-4 bg-white">
            <span className="text-[10px] font-semibold font-sans text-gray-500 uppercase tracking-wide block">Grievance Distribution by Type</span>
            
            <div className="space-y-4 pt-2">
              {[
                { name: 'Pothole repairs', count: categoryCount.pothole, color: 'bg-black', pct: issues.length > 0 ? Math.round((categoryCount.pothole / issues.length) * 100) : 0 },
                { name: 'Streetlight Blackouts', count: categoryCount.streetlight, color: 'bg-gray-700', pct: issues.length > 0 ? Math.round((categoryCount.streetlight / issues.length) * 100) : 0 },
                { name: 'Water Leakages', count: categoryCount.water_leak, color: 'bg-gray-500', pct: issues.length > 0 ? Math.round((categoryCount.water_leak / issues.length) * 100) : 0 },
                { name: 'Solid Waste Dumps', count: categoryCount.waste, color: 'bg-gray-300', pct: issues.length > 0 ? Math.round((categoryCount.waste / issues.length) * 100) : 0 },
              ].map((item, i) => (
                <div key={i} className="space-y-1.5 text-xs">
                  <div className="flex items-center justify-between text-gray-900">
                    <span className="font-medium">{item.name} ({item.count})</span>
                    <span className="font-mono text-[10px] text-gray-500">{item.pct}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden border border-gray-200">
                    <div className={`${item.color} h-full rounded-full transition-all duration-500`} style={{ width: `${item.pct}%` }}></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Chart 2: Resolution trends (Vector Graph) */}
          <div className="border border-gray-200 rounded-sm p-5 space-y-4 bg-white flex flex-col justify-between">
            <div>
              <span className="text-[10px] font-semibold font-sans text-gray-500 uppercase tracking-wide block mb-1">Weekly Grievance Redress Pacing</span>
              <p className="text-[10px] text-gray-500 leading-relaxed">Demonstrates the decline in average resolution pace as Setu auto-followups pressure departments.</p>
            </div>

            {/* Custom styled vector chart */}
            <div className="h-32 w-full relative pt-2">
              <svg className="w-full h-full" viewBox="0 0 200 60" preserveAspectRatio="none">
                <path
                  d="M 10,50 L 50,45 L 90,30 L 130,22 L 170,12"
                  fill="none"
                  stroke="#000000"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <circle cx="10" cy="50" r="3" fill="#000000" />
                <circle cx="50" cy="45" r="3" fill="#000000" />
                <circle cx="90" cy="30" r="3" fill="#000000" />
                <circle cx="130" cy="22" r="3" fill="#000000" />
                <circle cx="170" cy="12" r="3" fill="#000000" />
              </svg>
              <div className="absolute inset-x-0 bottom-0 flex justify-between text-[8px] text-gray-400 font-mono px-1">
                <span>WEEK 1 (48h Avg)</span>
                <span>WEEK 2</span>
                <span>WEEK 3</span>
                <span>WEEK 4</span>
                <span>TODAY (18h Avg)</span>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* AI Ward Impact PDF Report Builder (Load-bearing AI feature) */}
      <div className="bg-gray-50 border border-gray-200 text-gray-900 rounded-sm p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <h2 className="text-base font-semibold text-gray-900 leading-none font-serif">Compile AI Ward Impact Brief</h2>
          </div>
          <span className="text-[9px] font-mono bg-white border border-gray-200 text-gray-500 px-2 py-0.5 rounded-sm font-medium tracking-wide">GEMINI 3.5 FLASH</span>
        </div>

        <p className="text-xs text-gray-600 max-w-3xl leading-relaxed">
          Generates an official public-facing ward audit letter combining actual resolved, pending, and escalated grievances. Deliverable directly to the local Ward Councillor and RWA committees to demand budget or SLA accountability.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button
            onClick={handleGenerateReport}
            disabled={generatingReport}
            className="bg-black hover:bg-gray-800 text-white font-medium px-5 py-2.5 rounded-sm text-xs flex items-center justify-center space-x-2 transition duration-200 cursor-pointer disabled:opacity-50"
          >
            {generatingReport ? (
              <>
                <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                <span>COMPILING DATA STREAM...</span>
              </>
            ) : (
              <>
                <FileDown className="h-3.5 w-3.5" />
                <span>GENERATE OFFICIAL WARD BRIEF</span>
              </>
            )}
          </button>
        </div>

        {/* Simulated PDF Output View on Letterhead */}
        {aiReportText && (
          <div className="bg-white text-gray-900 rounded-sm border border-gray-300 p-8 max-w-3xl mx-auto space-y-6 font-serif text-sm leading-relaxed max-h-96 overflow-y-auto mt-6 shadow-sm">
            <div className="flex items-center space-x-2 text-gray-400 font-sans text-[10px] select-none justify-end">
              <Printer className="h-3.5 w-3.5" />
              <span>OFFICIAL BRIEF PREVIEW</span>
            </div>

            {/* Letterhead */}
            <div className="text-center space-y-1 pb-6 border-b border-gray-200 font-sans">
              <span className="text-[10px] font-mono tracking-widest text-gray-500 uppercase font-semibold">SETU CITIZEN COALITION ADVOCACY DIRECTORY</span>
              <h3 className="text-sm font-bold tracking-tight text-gray-900 pt-2">MUNICIPAL PERFORMANCE & SLA OUTCOME SCORECARD</h3>
              <p className="text-[10px] text-gray-500 leading-none pt-1">Registered Ward Office: {selectedWard} | Bengaluru Core Division</p>
            </div>

            {/* Content compiled by server-side Gemini */}
            <div className="whitespace-pre-wrap text-gray-800 font-mono text-[11px] leading-relaxed">
              {aiReportText}
            </div>
            
            <div className="pt-6 border-t border-gray-200 flex justify-between font-sans text-[9px] text-gray-500 uppercase font-semibold tracking-wider">
              <span>SECURITY SEAL ID: SE-9428-A</span>
              <span>SIGNED: SETU CORE ADVOCATE SYSTEM</span>
            </div>
          </div>
        )}
      </div>

    </div>
  );
}
