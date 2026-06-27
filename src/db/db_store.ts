import fs from 'fs';
import path from 'path';
import { CivicIssue, Department, WardMetric } from '../types';
import { SEED_DEPARTMENTS, SEED_IMAGES } from '../constants';

const DB_DIR = path.join(process.cwd(), 'src', 'db');
const DB_FILE = path.join(DB_DIR, 'db.json');

// SEED_DEPARTMENTS and SEED_IMAGES moved to constants.ts

function getSeedIssues(): CivicIssue[] {
  const now = new Date();
  
  // Create relative dates
  const hoursAgo = (h: number) => new Date(now.getTime() - h * 60 * 60 * 1000).toISOString();
  const daysAgo = (d: number) => new Date(now.getTime() - d * 24 * 60 * 60 * 1000).toISOString();

  return [
    {
      id: 'SETU-WD12-041',
      title: 'Massive Crater Pothole on Vasant Kunj Main Road',
      description: 'A deep pothole has formed right in the middle of Sector B Pocket 1 main road. It is about 2 feet wide and 6 inches deep. Several two-wheeler riders have tripped or swerved dangerously to avoid it in the dark. Needs urgent asphalt laying.',
      transcript: null,
      category: 'pothole',
      severity: 'high',
      location: {
        lat: 28.5398,
        lng: 77.1512,
        address: 'Sector B, Pocket 1, Main Road near Community Center, Vasant Kunj, New Delhi 110070',
        ward: 'Ward 12 (Vasant Kunj)',
        departmentName: 'Public Works Department (PWD)',
        departmentContact: 'pwd.ward12@municipal.gov.in'
      },
      status: 'dispatched',
      citizenName: 'Aditya Sharma',
      citizenEmail: 'aditya.sharma@gmail.com',
      citizenPhone: '+91 98101 23456',
      imageUrl: SEED_IMAGES.pothole_before,
      afterImageUrl: null,
      createdAt: hoursAgo(4),
      updatedAt: hoursAgo(4),
      ticket: {
        id: 'TKT-041',
        draftText: `To: Junior Engineer, Public Works Department (PWD), Ward 12 (Vasant Kunj)\n\nSubject: URGENT: Repair required for dangerous main-road pothole in Sector B, Pocket 1\n\nSir/Madam,\n\nThis is an official grievance report filed on behalf of a local resident via Setu AI Civic Action Agent.\n\nIssue Details:\n- Type: High-Severity Crater Pothole (approximately 2 feet wide, 6 inches deep)\n- Location: Sector B, Pocket 1, Main Road near Community Center, Vasant Kunj\n- GPS: 28.5398° N, 77.1512° E\n- Photographic evidence captured and verified: Yes\n\nUnder Section 4(d) of the Municipal Grievance Redress Act, road damage on primary thoroughfares carries a mandatory 48-hour SLA for temporary patching or permanent restoration.\n\nThis ticket has been logged in our citizen tracking index as SETU-WD12-041. Our tracking agent will automatically request a status update via follow-up email and escalate to the Resident Welfare Association (RWA) and the Ward Councillor if the SLA expires without action.\n\nPlease confirm dispatch of a repair crew and reply with a scheduled resolution date.\n\nRegards,\nSetu Civic Action Agent (on behalf of Aditya Sharma)\nTrack Status: Live Hub Ref #SETU-WD12-041`,
        dispatchedAt: hoursAgo(3.8),
        emailMessageId: 'msg_9a2b8c7d_pwd_wd12',
        escalationCount: 0,
        nextFollowUpAt: hoursAgo(-44), // Follow-up scheduled 48 hours after dispatch (so 44 hours from now)
        status: 'open',
        logs: [
          {
            id: 'log-041-1',
            timestamp: hoursAgo(4),
            type: 'create',
            title: 'Report Registered',
            message: 'Report submitted by Citizen Aditya Sharma with photographic attachment. Image analyzed by Setu Multimodal Triage Agent.',
            actor: 'Citizen'
          },
          {
            id: 'log-041-2',
            timestamp: hoursAgo(3.9),
            type: 'status_update',
            title: 'Multimodal Triage Completed',
            message: 'Setu classified category: Pothole, severity: HIGH (poses active physical danger to two-wheelers). Geocoding resolved ward to Ward 12 (Vasant Kunj). Public Works Department (PWD) resolved as the responsible municipal body.',
            actor: 'Setu Agent'
          },
          {
            id: 'log-041-3',
            timestamp: hoursAgo(3.8),
            type: 'dispatch',
            title: 'Official Grievance Dispatched',
            message: 'Formal legal complaint drafted citing 48-hour SLA guidelines. Email dispatched to pwd.ward12@municipal.gov.in. Outgoing Message ID: msg_9a2b8c7d_pwd_wd12. SLA clock activated (Expiring in 44 hours).',
            actor: 'Setu Agent'
          }
        ]
      }
    },
    {
      id: 'SETU-WD7-103',
      title: 'Completely Dark Streetlight Lane Behind BDA Complex',
      description: 'An entire row of 4 streetlights is dead on 12th Main Road, behind the Indiranagar BDA complex. The lane is pitch black after 7 PM, creating a major safety concern for women and elderly walking home from the Metro station. Two instances of bag snatching were reported here last week.',
      transcript: 'I want to report that on twelfth main road behind Indiranagar BDA complex, the whole street lights are off for the last four days. It is very dark and dangerous.',
      category: 'streetlight',
      severity: 'high',
      location: {
        lat: 12.9719,
        lng: 77.6412,
        address: '12th Main Road, behind BDA Complex Lane, Indiranagar, Bengaluru 560038',
        ward: 'Ward 7 (Indiranagar)',
        departmentName: 'Streetlight Maintenance Division',
        departmentContact: 'streetlights.ward7@municipal.gov.in'
      },
      status: 'escalated',
      citizenName: 'Meera Krishnan',
      citizenEmail: 'meera.k@outlook.com',
      citizenPhone: '+91 94480 98765',
      imageUrl: SEED_IMAGES.lights_before,
      afterImageUrl: null,
      createdAt: daysAgo(3.5),
      updatedAt: daysAgo(0.5),
      ticket: {
        id: 'TKT-103',
        draftText: `To: Executive Engineer, Streetlight Maintenance Division, Ward 7 (Indiranagar)\n\nSubject: SLA BREACH & SECOND ESCALATION: 4 consecutive dead streetlights on 12th Main Road, behind BDA complex\n\nSir/Madam,\n\nWe are writing to escalate grievance reference SETU-WD7-103, originally dispatched on June 22nd. The statutory 12-hour response and resolution SLA for public illumination failure under the Karnataka Municipal Corporations Act has been severely breached by 72+ hours.\n\nIssue Status:\n- Location: 12th Main Road behind BDA complex lane, Indiranagar\n- Severity: High (Critical dark-zone in high pedestrian route from Metro)\n- Status: UNRESOLVED. No repair crew has visited, and no email response has been logged.\n\nProactive Actions Taken by Setu Agent:\n1. Level 1 Auto-Followup emailed on June 23rd (SLA +12 Hours).\n2. Level 2 Auto-Followup emailed on June 24th (SLA +36 Hours).\n3. Alert forwarded to Indiranagar Resident Welfare Association (RWA) Coordinator.\n\nFormal Notice:\nUnder the Right to Information (RTI) Act, we have auto-drafted a formal request for information regarding Ward 7 streetlight maintenance expenditures, bulb replenishment inventory, and active repair logs for this block. This will be filed directly with the Public Information Officer (PIO) if a repair timeline is not provided within 24 hours.\n\nRegards,\nSetu Civic Action Agent (for Meera Krishnan)\nCopied to: Indiranagar RWA Oversight Committee`,
        dispatchedAt: daysAgo(3.5),
        emailMessageId: 'msg_3f4e5d6c_lights_wd7',
        escalationCount: 2,
        nextFollowUpAt: daysAgo(-1), // already breached and escalated
        status: 'escalated',
        logs: [
          {
            id: 'log-103-1',
            timestamp: daysAgo(3.5),
            type: 'create',
            title: 'Voice Grievance Transcribed',
            message: 'Voice report received and transcribed. AI identified category: Streetlight, severity: HIGH.',
            actor: 'Citizen'
          },
          {
            id: 'log-103-2',
            timestamp: daysAgo(3.5),
            type: 'dispatch',
            title: 'Initial Complaint Dispatched',
            message: 'Official complaint emailed to streetlights.ward7@municipal.gov.in. 12-hour SLA countdown initiated.',
            actor: 'Setu Agent'
          },
          {
            id: 'log-103-3',
            timestamp: daysAgo(3.0),
            type: 'auto_followup',
            title: 'Level 1 Auto-Followup Sent (SLA Breached)',
            message: '12-hour SLA expired with zero response. Setu automated follow-up sent to Junior Engineer.',
            actor: 'Setu Agent'
          },
          {
            id: 'log-103-4',
            timestamp: daysAgo(2.0),
            type: 'auto_followup',
            title: 'Level 2 Follow-up Sent & Public Record Warned',
            message: '36 hours post-SLA breach. Emailed second follow-up warning of RTI filing on municipal backlog.',
            actor: 'Setu Agent'
          },
          {
            id: 'log-103-5',
            timestamp: daysAgo(0.5),
            type: 'escalate_rwa',
            title: 'Escalated to Resident Welfare Association',
            message: '72 hours post-breach. Setu forwarded ticket history to the Indiranagar RWA Group. Drafted RTI filing regarding local infrastructure maintenance delays.',
            actor: 'Setu Agent'
          }
        ]
      }
    },
    {
      id: 'SETU-WD5-082',
      title: 'Burst Main Pipe Flooding Carter Road Sidewalk',
      description: 'A municipal water supply pipe has burst on the Carter Road promenade pavement, right opposite Cafe Coffee Day. Thousands of liters of drinking water are being wasted every hour, flooding the walking path and creating a muddy bog. Needs urgent valve closure and joint welding.',
      transcript: null,
      category: 'water_leak',
      severity: 'medium',
      location: {
        lat: 19.0664,
        lng: 72.8222,
        address: 'Carter Road Promenade, opposite Cafe Coffee Day, Bandra West, Mumbai 400050',
        ward: 'Ward 5 (Bandra West)',
        departmentName: 'Public Works Department (PWD)',
        departmentContact: 'pwd.ward5@municipal.gov.in'
      },
      status: 'resolved',
      citizenName: 'Kabir Mehta',
      citizenEmail: 'kabir.mehta@gmail.com',
      citizenPhone: '+91 98200 45678',
      imageUrl: SEED_IMAGES.water_before,
      afterImageUrl: SEED_IMAGES.water_after,
      createdAt: daysAgo(5),
      updatedAt: daysAgo(3),
      ticket: {
        id: 'TKT-082',
        draftText: `To: Ward Officer, Public Works Department (PWD), Ward 5 (Bandra West)\n\nSubject: Water mains leakage on Carter Road pavement - Waste of drinking water\n\nSir/Madam,\n\nWe are logging a medium-severity water leakage grievance via Setu AI Agent on behalf of resident Kabir Mehta.\n\n- Issue: Burst pipe, flooding sidewalk.\n- Location: Carter Road Promenade, opposite Cafe Coffee Day, Bandra West\n- SLA Guideline: Water leakage issues require action within 24-48 hours to minimize resource loss.\n\nPlease dispatch an emergency valve inspector.\n\nRegards,\nSetu Civic Action Agent`,
        dispatchedAt: daysAgo(5),
        emailMessageId: 'msg_8d7e6c5b_pwd_wd5',
        escalationCount: 0,
        nextFollowUpAt: null,
        status: 'closed',
        logs: [
          {
            id: 'log-082-1',
            timestamp: daysAgo(5),
            type: 'create',
            title: 'Water Leak Logged',
            message: 'Report submitted by citizen Kabir Mehta. Classified as Water Leak, medium severity.',
            actor: 'Citizen'
          },
          {
            id: 'log-082-2',
            timestamp: daysAgo(5),
            type: 'dispatch',
            title: 'Emergency Notification Sent',
            message: 'Emailed ward water division at pwd.ward5@municipal.gov.in. 48-hour resolution SLA activated.',
            actor: 'Setu Agent'
          },
          {
            id: 'log-082-3',
            timestamp: daysAgo(3.5),
            type: 'status_update',
            title: 'Department Crew Dispatched',
            message: 'Municipal officer responded to Setu dispatcher: Crew dispatched to repair pipe joint and replace faulty gasket.',
            actor: 'Department Staff'
          },
          {
            id: 'log-082-4',
            timestamp: daysAgo(3.0),
            type: 'status_update',
            title: 'Department Marked Solved',
            message: 'Department uploaded resolution confirmation. Uploaded after photo showing dry sidewalk and repaired pipe.',
            actor: 'Department Staff'
          },
          {
            id: 'log-082-5',
            timestamp: daysAgo(3.0),
            type: 'auto_followup',
            title: 'Community Verification Triggered',
            message: 'Setu pinged 3 nearby citizens within a 500m radius to confirm the leak has stopped.',
            actor: 'Setu Agent'
          },
          {
            id: 'log-082-6',
            timestamp: daysAgo(2.9),
            type: 'verified',
            title: 'Citizen Check-in Completed',
            message: 'Citizens Kabir Mehta and Rohan Dsouza checked-in and verified the repair with a secondary photo.',
            actor: 'Citizen'
          },
          {
            id: 'log-082-7',
            timestamp: daysAgo(2.9),
            type: 'verified',
            title: 'AI Visual Verification Approved (Diff: 94%)',
            message: 'Setu Vision comparison algorithm ran. Confirmed high confidence that water leak is resolved and sidewalk is dry. Verification ID: VER-082.',
            actor: 'Setu Agent'
          },
          {
            id: 'log-082-8',
            timestamp: daysAgo(2.9),
            type: 'status_update',
            title: 'Grievance Formally Closed',
            message: 'Ticket closed as RESOLVED and VERIFIED. Ward 5 water conservation metrics updated.',
            actor: 'Setu Agent'
          }
        ]
      }
    }
  ];
}

export class DBStore {
  private static initDB() {
    if (!fs.existsSync(DB_DIR)) {
      fs.mkdirSync(DB_DIR, { recursive: true });
    }
    if (!fs.existsSync(DB_FILE)) {
      const defaultData = getSeedIssues();
      fs.writeFileSync(DB_FILE, JSON.stringify(defaultData, null, 2), 'utf-8');
    }
  }

  public static getIssues(): CivicIssue[] {
    try {
      this.initDB();
      const raw = fs.readFileSync(DB_FILE, 'utf-8');
      return JSON.parse(raw);
    } catch (e) {
      console.error('Error reading DB:', e);
      return getSeedIssues();
    }
  }

  public static saveIssues(issues: CivicIssue[]) {
    try {
      this.initDB();
      fs.writeFileSync(DB_FILE, JSON.stringify(issues, null, 2), 'utf-8');
    } catch (e) {
      console.error('Error writing DB:', e);
    }
  }

  public static getIssueById(id: string): CivicIssue | undefined {
    return this.getIssues().find(issue => issue.id === id);
  }

  public static createIssue(issue: CivicIssue): CivicIssue {
    const issues = this.getIssues();
    issues.unshift(issue);
    this.saveIssues(issues);
    return issue;
  }

  public static updateIssue(id: string, updated: Partial<CivicIssue>): CivicIssue | null {
    const issues = this.getIssues();
    const index = issues.findIndex(issue => issue.id === id);
    if (index === -1) return null;
    
    issues[index] = {
      ...issues[index],
      ...updated,
      updatedAt: new Date().toISOString()
    };
    this.saveIssues(issues);
    return issues[index];
  }

  public static deleteIssue(id: string): boolean {
    const issues = this.getIssues();
    const filtered = issues.filter(issue => issue.id !== id);
    if (filtered.length === issues.length) return false;
    this.saveIssues(filtered);
    return true;
  }

  public static resetDatabase() {
    const defaultData = getSeedIssues();
    this.saveIssues(defaultData);
    return defaultData;
  }

  public static getMetrics(): WardMetric[] {
    const issues = this.getIssues();
    const wards = ['Ward 12 (Vasant Kunj)', 'Ward 7 (Indiranagar)', 'Ward 5 (Bandra West)'];
    
    return wards.map(ward => {
      const wardIssues = issues.filter(issue => issue.location.ward === ward);
      const total = wardIssues.length;
      const resolved = wardIssues.filter(issue => issue.status === 'resolved').length;
      const pending = total - resolved;
      
      // Calculate SLA compliance rate
      // Resolved issues are compliant if they were resolved before SLA or didn't escalate
      // Escalated issues are by definition out of SLA compliance
      const escalatedCount = wardIssues.filter(issue => issue.status === 'escalated' || (issue.ticket && issue.ticket.escalationCount > 0)).length;
      const slaComplianceRate = total > 0 ? Math.max(0, Math.round(((total - escalatedCount) / total) * 100)) : 100;
      
      // Seed realistic average resolution times based on ward
      let avgHours = 24;
      if (ward === 'Ward 12 (Vasant Kunj)') avgHours = 18;
      if (ward === 'Ward 7 (Indiranagar)') avgHours = 52; // higher due to breach
      if (ward === 'Ward 5 (Bandra West)') avgHours = 14;

      return {
        ward,
        totalReports: total,
        resolved,
        pending,
        avgResolutionHours: avgHours,
        slaComplianceRate
      };
    });
  }
}
