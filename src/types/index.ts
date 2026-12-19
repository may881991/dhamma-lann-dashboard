export type Role =
  | "Super Admin"
  | "Organization Admin"
  | "Branch Admin"
  | "Event Coordinator"
  | "Member"
  | "Public Visitor";

export type MemberStatus = "Pending" | "Approved" | "Active" | "Inactive";
export type EventFormat = "Online" | "In-person" | "Hybrid";
export type EventCategory = "မနက်ခင်းတရား" | "ဆရာကြီးတရားပွဲ" | "ဓမ္မသင်တန်းများ" | "Community Events";
export type EventStatus = "Upcoming" | "Completed" | "Cancelled";
export type RegistrationStatus = "Open" | "Closed" | "Full";

export interface Organization {
  id: string;
  name: string;
  nameMy: string;
  tagline: string;
  founded: number;
  headquarters: string;
  email: string;
  description: string;
}

export interface CountryGroup {
  id: string;
  name: string;
  flag: string;
  region: string;
  coordinatorId?: string;
}

export interface Branch {
  id: string;
  name: string;
  countryId: string;
  city: string;
  address: string;
  timezone: string;
  established: number;
  status: "Active" | "Inactive" | "Forming";
  description: string;
  adminIds: string[];
  coords: { x: number; y: number }; // position on the geographic overview (0–100)
}

export type AdminTitle = "Branch Admin" | "Assistant Admin" | "Event Coordinator" | "Central Admin";

export interface Admin {
  id: string;
  memberId: string;
  branchId: string | null; // null = central administration
  title: AdminTitle;
}

export interface Member {
  id: string;
  userId?: string;
  name: string;
  gender: "M" | "F";
  phone: string;
  email: string;
  countryId: string;
  city: string;
  branchId: string;
  registeredAt: string; // ISO date
  status: MemberStatus;
  bio?: string;
}

export interface DhammaEvent {
  id: string;
  title: string;
  description: string;
  category: EventCategory;
  start: string; // ISO datetime
  end: string;
  timezone: string;
  branchId: string | null; // null = central organization
  venue: string;
  format: EventFormat;
  meeting?: { platform: "Zoom"; meetingId: string; passcode: string; url: string };
  organizerId: string;
  registration: RegistrationStatus;
  capacity: number;
  status: EventStatus;
  isPublic: boolean;
}

export interface EventRegistration {
  id: string;
  eventId: string;
  memberId: string;
  registeredAt: string;
  attended?: boolean;
}

export interface ClassSession {
  id: string;
  number: number;
  title: string;
  date: string;
}

export interface LearningMaterial {
  id: string;
  title: string;
  type: "PDF" | "Audio" | "Video";
  size: string;
}

export interface DhammaClass {
  id: string;
  name: string;
  instructor: string;
  description: string;
  branchId: string | null;
  format: "Online" | "In-person";
  startDate: string;
  sessions: ClassSession[];
  materials: LearningMaterial[];
  enrolledIds: string[];
  capacity: number;
  status: "Enrolling" | "In Progress" | "Completed";
}

export type AnnouncementScope = "Organization" | "Country" | "Branch";

export interface Announcement {
  id: string;
  title: string;
  body: string;
  scope: AnnouncementScope;
  targetId: string | null; // countryId or branchId
  publishedAt: string;
  status: "Draft" | "Published";
  author: string;
}
