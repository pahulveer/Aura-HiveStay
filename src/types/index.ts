export type PgLocation = 'Law Gate' | 'Phagwara' | 'Chaheru' | 'Jalandhar Cantt';
export type PgGender = 'Boys' | 'Girls' | 'Co-ed';
export type RoomType = 'AC' | 'Non-AC';
export type NoticeCategory = 'Urgent' | 'Maintenance' | 'Mess' | 'General';
export type BillStatus = 'Pending' | 'Paid';
export type TicketStatus = 'Open' | 'In Progress' | 'Resolved';
export type UserRole = 'tenant' | 'host';

export type PgPhotoTag =
  | 'AC Room'
  | 'Non-AC Room'
  | 'Mess / Dining'
  | 'Common Area'
  | 'Building Exterior';

export interface PgPhoto {
  id: string;
  url: string;
  tag: PgPhotoTag;
  caption?: string;
  isCover?: boolean;
}

export interface AuthSession {
  email: string;
  name: string;
  role: UserRole;
  loggedInAt: string;
}

export interface PgListing {
  id: string;
  name: string;
  location: PgLocation;
  distanceLabel: string;
  commuteMinutes: number;
  gender: PgGender;
  roomTypes: RoomType[];
  monthlyRent: number;
  safetyScore: number;
  safetyBreakdown: {
    cctv: string;
    access: string;
    lighting: string;
    hygiene: string;
  };
  amenities: string[];
  greenHiveBadge: boolean;
  verifiedDate: string;
  roomsAvailable: number;
  highlights: string;
  gradientClass: string;
  photos: PgPhoto[];
}

export interface TenantProfile {
  id: string;
  name: string;
  course?: string;
  email: string;
  roomNumber: string;
  roomType: string;
  pgName: string;
  location: PgLocation;
  monthlyRent: number;
  securityDeposit: number;
  phone: string;
  parentPhone: string;
  moveInDate: string;
  wardenName: string;
  wardenPhone: string;
}

export interface RentBill {
  id: string;
  tenantId: string;
  tenantName: string;
  roomNumber: string;
  monthLabel: string;
  baseRent: number;
  electricityUnits: number;
  electricityAmount: number;
  messAndWifi: number;
  totalAmount: number;
  dueDate: string;
  status: BillStatus;
  paidAt?: string;
  upiRef?: string;
}

export interface PgNotice {
  id: string;
  title: string;
  category: NoticeCategory;
  message: string;
  postedBy: string;
  createdAt: string;
}

export interface MaintenanceTicket {
  id: string;
  tenantId: string;
  tenantName: string;
  roomNumber: string;
  category: 'Electrical' | 'Plumbing' | 'Wi-Fi' | 'Cleaning';
  subject: string;
  description: string;
  status: TicketStatus;
  createdAt: string;
}

export interface VisitBooking {
  id: string;
  pgId: string;
  pgName: string;
  studentName: string;
  phone: string;
  preferredDate: string;
  moveInMonth: string;
  createdAt: string;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  type: 'success' | 'info' | 'warning';
}
