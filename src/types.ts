export type TicketStatus = "Open" | "In Progress" | "Resolved";

export interface Ticket {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  issueType: string;
  description: string;
  status: TicketStatus;
  createdAt: any; // Firestore Timestamp
  updatedAt: any;
  acknowledgedAt?: any;
  resolvedAt?: any;
}

export const ADMIN_EMAILS = ["it@company.com", "admin@company.com"];

export const ISSUE_TYPES = [
  "Laptop won't turn on",
  "Slow performance/Freezing",
  "WiFi/Internet not connecting",
  "Printer not working",
  "Software crashing (MS Office, Chrome, etc.)",
  "Tally software error",
  "Cloud service access issue (GDrive/OneDrive)",
  "Password reset needed",
  "Other"
];
