export type IssueCategory = 'pothole' | 'streetlight' | 'water_leak' | 'waste' | 'other';
export type IssueSeverity = 'low' | 'medium' | 'high';
export type IssueStatus = 'new' | 'triaged' | 'dispatched' | 'escalated' | 'awaiting_verification' | 'resolved';
export type TicketStatus = 'open' | 'escalated' | 'awaiting_verification' | 'closed';
export type LogType = 'create' | 'dispatch' | 'auto_followup' | 'escalate_rwa' | 'escalate_rti' | 'status_update' | 'verified' | 'comment';
export type LogActor = 'Setu Agent' | 'Department Staff' | 'Citizen' | 'RWA Representative';

export interface LocationInfo {
  lat: number;
  lng: number;
  address: string;
  ward: string;
  departmentName: string;
  departmentContact: string;
}

export interface TicketLog {
  id: string;
  timestamp: string;
  type: LogType;
  title: string;
  message: string;
  actor: LogActor;
}

export interface Ticket {
  id: string;
  draftText: string;
  dispatchedAt: string | null;
  emailMessageId: string | null;
  escalationCount: number;
  nextFollowUpAt: string | null;
  status: TicketStatus;
  logs: TicketLog[];
}

export interface CivicIssue {
  id: string;
  title: string;
  description: string;
  transcript: string | null;
  category: IssueCategory;
  severity: IssueSeverity;
  location: LocationInfo;
  status: IssueStatus;
  citizenName: string;
  citizenEmail: string;
  citizenPhone: string;
  imageUrl: string;
  afterImageUrl: string | null;
  createdAt: string;
  updatedAt: string;
  ticket: Ticket | null;
}

export interface Department {
  id: string;
  name: string;
  contactEmail: string;
  slaHours: number;
  ward: string;
}

export interface WardMetric {
  ward: string;
  totalReports: number;
  resolved: number;
  pending: number;
  avgResolutionHours: number;
  slaComplianceRate: number; // percentage
}
