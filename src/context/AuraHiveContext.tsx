import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type {
  AuthSession,
  MaintenanceTicket,
  NoticeCategory,
  PgListing,
  PgNotice,
  PgPhoto,
  PgPhotoTag,
  RentBill,
  TenantProfile,
  ToastMessage,
  UserRole,
  VisitBooking,
} from '../types';
import {
  INITIAL_BILLS,
  INITIAL_NOTICES,
  INITIAL_PGS,
  INITIAL_TENANTS,
  INITIAL_TICKETS,
} from '../data/mockData';

const STORAGE_KEYS = {
  SESSION: 'aurahive_session_v2',
  BILLS: 'aurahive_bills_v2',
  NOTICES: 'aurahive_notices_v2',
  TICKETS: 'aurahive_tickets_v2',
  BOOKINGS: 'aurahive_bookings_v2',
  PGS: 'aurahive_pgs_v2',
};

interface LoginResult {
  ok: boolean;
  role?: UserRole;
  error?: string;
}

interface AuraHiveContextValue {
  session: AuthSession | null;
  loginModalOpen: boolean;
  loginModalDefaultRole: UserRole;
  openLoginModal: (role?: UserRole) => void;
  closeLoginModal: () => void;
  login: (email: string, password: string) => LoginResult;
  logout: () => void;
  pgListings: PgListing[];
  addPgPhoto: (pgId: string, payload: { url: string; tag: PgPhotoTag; caption?: string }) => void;
  setPgCoverPhoto: (pgId: string, photoId: string) => void;
  deletePgPhoto: (pgId: string, photoId: string) => void;
  tenants: TenantProfile[];
  activeStudent: TenantProfile;
  bills: RentBill[];
  notices: PgNotice[];
  tickets: MaintenanceTicket[];
  bookings: VisitBooking[];
  toasts: ToastMessage[];
  addToast: (title: string, description?: string, type?: ToastMessage['type']) => void;
  dismissToast: (id: string) => void;
  payBillViaUpi: (billId: string, upiId?: string) => void;
  toggleBillStatus: (billId: string) => void;
  issueNewBill: (payload: {
    tenantId: string;
    monthLabel: string;
    baseRent: number;
    electricityUnits: number;
    electricityAmount: number;
    messAndWifi: number;
    dueDate: string;
  }) => void;
  publishNotice: (payload: {
    title: string;
    category: NoticeCategory;
    message: string;
  }) => void;
  raiseTicket: (payload: {
    category: MaintenanceTicket['category'];
    subject: string;
    description: string;
  }) => void;
  resolveTicket: (ticketId: string) => void;
  bookVisit: (payload: {
    pgId: string;
    pgName: string;
    studentName: string;
    phone: string;
    preferredDate: string;
    moveInMonth: string;
  }) => void;
  resetDemoData: () => void;
}

const AuraHiveContext = createContext<AuraHiveContextValue | undefined>(undefined);

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export const AuraHiveProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [tenants] = useState<TenantProfile[]>(INITIAL_TENANTS);
  const activeStudent = tenants[0]; // Aarav Sharma — Room 204

  const [session, setSession] = useState<AuthSession | null>(() =>
    readStorage<AuthSession | null>(STORAGE_KEYS.SESSION, null)
  );
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [loginModalDefaultRole, setLoginModalDefaultRole] = useState<UserRole>('tenant');

  const [pgListings, setPgListings] = useState<PgListing[]>(() =>
    readStorage(STORAGE_KEYS.PGS, INITIAL_PGS)
  );
  const [bills, setBills] = useState<RentBill[]>(() =>
    readStorage(STORAGE_KEYS.BILLS, INITIAL_BILLS)
  );
  const [notices, setNotices] = useState<PgNotice[]>(() =>
    readStorage(STORAGE_KEYS.NOTICES, INITIAL_NOTICES)
  );
  const [tickets, setTickets] = useState<MaintenanceTicket[]>(() =>
    readStorage(STORAGE_KEYS.TICKETS, INITIAL_TICKETS)
  );
  const [bookings, setBookings] = useState<VisitBooking[]>(() =>
    readStorage(STORAGE_KEYS.BOOKINGS, [])
  );
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Persist to localStorage
  useEffect(() => {
    if (session) {
      localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(session));
    } else {
      localStorage.removeItem(STORAGE_KEYS.SESSION);
    }
  }, [session]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.PGS, JSON.stringify(pgListings));
    } catch {
      // Handle quota gracefully if user uploads many large images
    }
  }, [pgListings]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.BILLS, JSON.stringify(bills));
  }, [bills]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.NOTICES, JSON.stringify(notices));
  }, [notices]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.TICKETS, JSON.stringify(tickets));
  }, [tickets]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(bookings));
  }, [bookings]);

  // Cross-tab real-time sync
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEYS.SESSION) {
        setSession(e.newValue ? JSON.parse(e.newValue) : null);
      } else if (e.key === STORAGE_KEYS.PGS && e.newValue) {
        setPgListings(JSON.parse(e.newValue));
      } else if (e.key === STORAGE_KEYS.BILLS && e.newValue) {
        setBills(JSON.parse(e.newValue));
      } else if (e.key === STORAGE_KEYS.NOTICES && e.newValue) {
        setNotices(JSON.parse(e.newValue));
      } else if (e.key === STORAGE_KEYS.TICKETS && e.newValue) {
        setTickets(JSON.parse(e.newValue));
      } else if (e.key === STORAGE_KEYS.BOOKINGS && e.newValue) {
        setBookings(JSON.parse(e.newValue));
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    (title: string, description?: string, type: ToastMessage['type'] = 'success') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { id, title, description, type }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4200);
    },
    []
  );

  const openLoginModal = useCallback((role: UserRole = 'tenant') => {
    setLoginModalDefaultRole(role);
    setLoginModalOpen(true);
  }, []);

  const closeLoginModal = useCallback(() => {
    setLoginModalOpen(false);
  }, []);

  const login = useCallback(
    (email: string, password: string): LoginResult => {
      const normalizedEmail = email.trim().toLowerCase();

      if (normalizedEmail === 'warden123@gmail.com') {
        if (password !== 'admin123') {
          return { ok: false, error: 'Incorrect password for PG Owner / Warden account.' };
        }
        const nextSession: AuthSession = {
          email: 'Warden123@gmail.com',
          name: 'Rajesh Kumar',
          role: 'host',
          loggedInAt: new Date().toISOString(),
        };
        setSession(nextSession);
        setLoginModalOpen(false);
        addToast('Welcome back, Rajesh Kumar', 'Signed in to PG Owner / Warden Dashboard.', 'success');
        return { ok: true, role: 'host' };
      }

      if (normalizedEmail === 'tenant123@gmail.com') {
        if (password !== 'guest123') {
          return { ok: false, error: 'Incorrect password for Student / Tenant account.' };
        }
        const nextSession: AuthSession = {
          email: 'Tenant123@gmail.com',
          name: 'Aarav Sharma',
          role: 'tenant',
          loggedInAt: new Date().toISOString(),
        };
        setSession(nextSession);
        setLoginModalOpen(false);
        addToast('Welcome back, Aarav Sharma', 'Signed in to Student / Tenant Dashboard.', 'success');
        return { ok: true, role: 'tenant' };
      }

      return {
        ok: false,
        error: 'No Aura Hive account found for this email. Use Tenant123@gmail.com or Warden123@gmail.com.',
      };
    },
    [addToast]
  );

  const logout = useCallback(() => {
    setSession(null);
    localStorage.removeItem(STORAGE_KEYS.SESSION);
    addToast('Signed Out', 'Returned to public Aura Hive Stay showcase.', 'info');
  }, [addToast]);

  const addPgPhoto = useCallback(
    (pgId: string, payload: { url: string; tag: PgPhotoTag; caption?: string }) => {
      const newPhoto: PgPhoto = {
        id: `photo-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        url: payload.url,
        tag: payload.tag,
        caption: payload.caption?.trim() || `${payload.tag} — Emerald Hive Residency`,
        isCover: false,
      };
      setPgListings((prev) =>
        prev.map((pg) =>
          pg.id === pgId ? { ...pg, photos: [newPhoto, ...pg.photos] } : pg
        )
      );
      addToast(
        'Photo Uploaded & Synced',
        `New ${payload.tag} photo is now live on the public Browse Stays gallery.`,
        'success'
      );
    },
    [addToast]
  );

  const setPgCoverPhoto = useCallback(
    (pgId: string, photoId: string) => {
      setPgListings((prev) =>
        prev.map((pg) => {
          if (pg.id !== pgId) return pg;
          const updatedPhotos = pg.photos.map((p) => ({
            ...p,
            isCover: p.id === photoId,
          }));
          // Move cover photo to index 0 for crisp gallery ordering
          const cover = updatedPhotos.find((p) => p.id === photoId);
          const rest = updatedPhotos.filter((p) => p.id !== photoId);
          return { ...pg, photos: cover ? [cover, ...rest] : updatedPhotos };
        })
      );
      addToast('Cover Photo Updated', 'Public Browse Stays card updated immediately.', 'success');
    },
    [addToast]
  );

  const deletePgPhoto = useCallback(
    (pgId: string, photoId: string) => {
      setPgListings((prev) =>
        prev.map((pg) => {
          if (pg.id !== pgId) return pg;
          const remaining = pg.photos.filter((p) => p.id !== photoId);
          if (remaining.length > 0 && !remaining.some((p) => p.isCover)) {
            remaining[0] = { ...remaining[0], isCover: true };
          }
          return { ...pg, photos: remaining };
        })
      );
      addToast('Photo Removed', 'Gallery updated on public Browse Stays.', 'info');
    },
    [addToast]
  );

  const payBillViaUpi = useCallback(
    (billId: string, upiId?: string) => {
      const now = new Date();
      const paidAt = `${now.toISOString().slice(0, 10)} ${now.toTimeString().slice(0, 5)}`;
      const upiRef = `UPI-${Math.floor(100000000000 + Math.random() * 899999999999)}`;

      setBills((prev) =>
        prev.map((bill) =>
          bill.id === billId
            ? { ...bill, status: 'Paid', paidAt, upiRef }
            : bill
        )
      );

      addToast(
        'UPI Payment Confirmed',
        `Transaction ${upiRef} completed${upiId ? ` via ${upiId}` : ''}. Digital receipt unlocked.`,
        'success'
      );
    },
    [addToast]
  );

  const toggleBillStatus = useCallback(
    (billId: string) => {
      setBills((prev) =>
        prev.map((bill) => {
          if (bill.id !== billId) return bill;
          if (bill.status === 'Paid') {
            return { ...bill, status: 'Pending', paidAt: undefined, upiRef: undefined };
          }
          const now = new Date();
          return {
            ...bill,
            status: 'Paid',
            paidAt: `${now.toISOString().slice(0, 10)} ${now.toTimeString().slice(0, 5)}`,
            upiRef: `HOST-${Math.floor(100000000 + Math.random() * 899999999)}`,
          };
        })
      );
      addToast('Payment Status Updated', 'Student Tenant Portal synced immediately.', 'success');
    },
    [addToast]
  );

  const issueNewBill = useCallback(
    (payload: {
      tenantId: string;
      monthLabel: string;
      baseRent: number;
      electricityUnits: number;
      electricityAmount: number;
      messAndWifi: number;
      dueDate: string;
    }) => {
      const tenant = tenants.find((t) => t.id === payload.tenantId) || tenants[0];
      const totalAmount = payload.baseRent + payload.electricityAmount + payload.messAndWifi;
      const newBill: RentBill = {
        id: `bill-${Date.now()}`,
        tenantId: tenant.id,
        tenantName: tenant.name,
        roomNumber: tenant.roomNumber,
        monthLabel: payload.monthLabel,
        baseRent: payload.baseRent,
        electricityUnits: payload.electricityUnits,
        electricityAmount: payload.electricityAmount,
        messAndWifi: payload.messAndWifi,
        totalAmount,
        dueDate: payload.dueDate,
        status: 'Pending',
      };

      setBills((prev) => [newBill, ...prev]);
      addToast(
        'Bill Generated & Sent',
        `₹${totalAmount.toLocaleString('en-IN')} bill for ${tenant.name} (${tenant.roomNumber}) synced to Tenant Portal.`,
        'success'
      );
    },
    [tenants, addToast]
  );

  const publishNotice = useCallback(
    (payload: { title: string; category: NoticeCategory; message: string }) => {
      const newNotice: PgNotice = {
        id: `notice-${Date.now()}`,
        title: payload.title,
        category: payload.category,
        message: payload.message,
        postedBy: 'Rajesh Kumar • Warden Desk',
        createdAt: 'Just now',
      };
      setNotices((prev) => [newNotice, ...prev]);
      addToast(
        'Notice Published Live',
        'Pushed immediately to the Student / Tenant Notice Board.',
        'success'
      );
    },
    [addToast]
  );

  const raiseTicket = useCallback(
    (payload: {
      category: MaintenanceTicket['category'];
      subject: string;
      description: string;
    }) => {
      const now = new Date();
      const newTicket: MaintenanceTicket = {
        id: `tkt-${Math.floor(200 + Math.random() * 800)}`,
        tenantId: activeStudent.id,
        tenantName: activeStudent.name,
        roomNumber: activeStudent.roomNumber,
        category: payload.category,
        subject: payload.subject,
        description: payload.description,
        status: 'Open',
        createdAt: `${now.toISOString().slice(0, 10)} ${now.toTimeString().slice(0, 5)}`,
      };
      setTickets((prev) => [newTicket, ...prev]);
      addToast(
        'Maintenance Ticket Submitted',
        `Ticket ${newTicket.id} is now visible in the Warden Maintenance Queue.`,
        'info'
      );
    },
    [activeStudent, addToast]
  );

  const resolveTicket = useCallback(
    (ticketId: string) => {
      setTickets((prev) =>
        prev.map((t) => (t.id === ticketId ? { ...t, status: 'Resolved' } : t))
      );
      addToast(
        'Ticket Marked Resolved',
        'Updated status synced to the Student / Tenant Dashboard.',
        'success'
      );
    },
    [addToast]
  );

  const bookVisit = useCallback(
    (payload: {
      pgId: string;
      pgName: string;
      studentName: string;
      phone: string;
      preferredDate: string;
      moveInMonth: string;
    }) => {
      const booking: VisitBooking = {
        id: `visit-${Date.now()}`,
        ...payload,
        createdAt: new Date().toISOString(),
      };
      setBookings((prev) => [booking, ...prev]);
      addToast(
        'Free Visit Confirmed!',
        `Zero-brokerage tour booked for ${payload.pgName} on ${payload.preferredDate}.`,
        'success'
      );
    },
    [addToast]
  );

  const resetDemoData = useCallback(() => {
    setPgListings(INITIAL_PGS);
    setBills(INITIAL_BILLS);
    setNotices(INITIAL_NOTICES);
    setTickets(INITIAL_TICKETS);
    setBookings([]);
    localStorage.removeItem(STORAGE_KEYS.PGS);
    localStorage.removeItem(STORAGE_KEYS.BILLS);
    localStorage.removeItem(STORAGE_KEYS.NOTICES);
    localStorage.removeItem(STORAGE_KEYS.TICKETS);
    localStorage.removeItem(STORAGE_KEYS.BOOKINGS);
    addToast('Demo Data Reset', 'All PG photos, bills, notices, and tickets restored.', 'info');
  }, [addToast]);

  return (
    <AuraHiveContext.Provider
      value={{
        session,
        loginModalOpen,
        loginModalDefaultRole,
        openLoginModal,
        closeLoginModal,
        login,
        logout,
        pgListings,
        addPgPhoto,
        setPgCoverPhoto,
        deletePgPhoto,
        tenants,
        activeStudent,
        bills,
        notices,
        tickets,
        bookings,
        toasts,
        addToast,
        dismissToast,
        payBillViaUpi,
        toggleBillStatus,
        issueNewBill,
        publishNotice,
        raiseTicket,
        resolveTicket,
        bookVisit,
        resetDemoData,
      }}
    >
      {children}
    </AuraHiveContext.Provider>
  );
};

export const useAuraHive = () => {
  const ctx = useContext(AuraHiveContext);
  if (!ctx) throw new Error('useAuraHive must be used within AuraHiveProvider');
  return ctx;
};
