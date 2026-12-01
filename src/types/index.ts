export type PgLocation = 'Law Gate' | 'Phagwara' | 'Chaheru' | 'Jalandhar Cantt';
export type PgGender = 'Boys' | 'Girls' | 'Co-ed';
export type RoomType = 'AC' | 'Non-AC';
export type NoticeCategory = 'Urgent' | 'Maintenance' | 'Mess' | 'General';
export type BillStatus = 'Pending' | 'Verifying' | 'Paid';
export type TicketStatus = 'Open' | 'In Progress' | 'Resolved';
export type UserRole = 'student' | 'owner';

export type PgPhotoTag =
  | 'AC Room'
  | 'Non-AC Room'
  | 'Mess / Dining'
  | 'Common Area'
  | 'Building Exterior';

export interface PgPhoto {
  id: string;
  propertyId: string;
  url: string;
  storagePath?: string;
  tag: PgPhotoTag;
  caption?: string;
  isCover?: boolean;
}

export interface AuthSession {
  userId: string;
  email: string;
  name: string;
  phone: string;
  role: UserRole;
  loggedInAt: string;
}

export interface PgListing {
  id: string;
  ownerId: string;
  name: string;
  location: string;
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
  description: string;
  greenHiveBadge: boolean;
  roomsAvailable: number;
  totalBeds: number;
  photos: PgPhoto[];
  createdAt?: string;
}

export interface Tenancy {
  id: string;
  propertyId: string;
  propertyName: string;
  propertyLocation: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  studentPhone: string;
  ownerId: string;
  wardenName: string;
  wardenPhone: string;
  roomNumber: string;
  roomType: string;
  monthlyRent: number;
  securityDeposit: number;
  moveInDate: string;
  status: 'Active' | 'Ended';
}

export interface RentBill {
  id: string;
  tenancyId: string;
  propertyId: string;
  studentId: string;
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
  propertyId: string;
  propertyName?: string;
  title: string;
  category: NoticeCategory;
  message: string;
  postedBy: string;
  createdAt: string;
}

export interface MaintenanceTicket {
  id: string;
  tenancyId: string;
  propertyId: string;
  studentId: string;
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
  propertyId: string;
  propertyName: string;
  studentId: string;
  studentName: string;
  phone: string;
  preferredDate: string;
  moveInMonth: string;
  bookingType: 'visit' | 'rent_request';
  status: 'Pending' | 'Confirmed' | 'Onboarded' | 'Cancelled';
  createdAt: string;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  type: 'success' | 'info' | 'warning';
}
