import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type { User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import type {
  AuthSession,
  BillStatus,
  MaintenanceTicket,
  NoticeCategory,
  PgGender,
  PgListing,
  PgNotice,
  PgPhoto,
  PgPhotoTag,
  RentBill,
  RoomType,
  Tenancy,
  TicketStatus,
  ToastMessage,
  UserRole,
  VisitBooking,
} from '../types';

interface AuthResult {
  ok: boolean;
  role?: UserRole;
  needsEmailConfirmation?: boolean;
  error?: string;
}

interface SignUpPayload {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  role: UserRole;
}

interface CreatePropertyPayload {
  name: string;
  location: string;
  gender: PgGender;
  roomTypes: RoomType[];
  baseRent: number;
  commuteMinutes: number;
  distanceLabel?: string;
  amenities: string[];
  description: string;
  roomsAvailable?: number;
  totalBeds?: number;
}

interface ApproveBookingPayload {
  bookingId: string;
  propertyId: string;
  studentId: string;
  roomNumber: string;
  roomType: string;
  monthlyRent: number;
  securityDeposit: number;
  moveInDate: string;
}

interface AuraHiveContextValue {
  session: AuthSession | null;
  authLoading: boolean;
  dataLoading: boolean;
  propertiesLoading: boolean;
  loginModalOpen: boolean;
  loginModalDefaultRole: UserRole;
  openLoginModal: (role?: UserRole) => void;
  closeLoginModal: () => void;
  signIn: (email: string, password: string) => Promise<AuthResult>;
  signUp: (payload: SignUpPayload) => Promise<AuthResult>;
  logout: () => Promise<void>;
  refreshData: () => Promise<void>;

  pgListings: PgListing[];
  createProperty: (payload: CreatePropertyPayload) => Promise<{ ok: boolean; error?: string }>;
  uploadPgPhotos: (
    propertyId: string,
    files: File[],
    tag: PgPhotoTag,
    caption?: string
  ) => Promise<void>;
  setPgCoverPhoto: (propertyId: string, photoId: string) => Promise<void>;
  deletePgPhoto: (propertyId: string, photoId: string, storagePath?: string) => Promise<void>;

  tenancies: Tenancy[];
  activeTenancy: Tenancy | null;
  bills: RentBill[];
  notices: PgNotice[];
  tickets: MaintenanceTicket[];
  bookings: VisitBooking[];

  toasts: ToastMessage[];
  addToast: (title: string, description?: string, type?: ToastMessage['type']) => void;
  dismissToast: (id: string) => void;

  payBillViaUpi: (billId: string, upiRef: string) => Promise<void>;
  toggleBillStatus: (billId: string, status?: BillStatus) => Promise<void>;
  issueNewBill: (payload: {
    tenancyId: string;
    monthLabel: string;
    baseRent: number;
    electricityUnits: number;
    electricityAmount: number;
    messAndWifi: number;
    dueDate: string;
  }) => Promise<boolean>;
  publishNotice: (payload: {
    propertyId: string;
    title: string;
    category: NoticeCategory;
    message: string;
  }) => Promise<boolean>;
  raiseTicket: (payload: {
    category: MaintenanceTicket['category'];
    subject: string;
    description: string;
  }) => Promise<boolean>;
  resolveTicket: (ticketId: string, status?: TicketStatus) => Promise<void>;
  bookVisit: (payload: {
    propertyId: string;
    studentName: string;
    phone: string;
    preferredDate: string;
    moveInMonth: string;
    bookingType?: 'visit' | 'rent_request';
  }) => Promise<boolean>;
  updateBookingStatus: (
    bookingId: string,
    status: 'Pending' | 'Confirmed' | 'Cancelled'
  ) => Promise<void>;
  approveBookingAsTenant: (payload: ApproveBookingPayload) => Promise<boolean>;
}

const AuraHiveContext = createContext<AuraHiveContextValue | undefined>(undefined);

function mapDbRole(role: unknown): UserRole {
  return role === 'owner' || role === 'host' ? 'owner' : 'student';
}

export const AuraHiveProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [propertiesLoading, setPropertiesLoading] = useState(true);
  const [dataLoading, setDataLoading] = useState(false);

  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [loginModalDefaultRole, setLoginModalDefaultRole] = useState<UserRole>('student');

  const [pgListings, setPgListings] = useState<PgListing[]>([]);
  const [tenancies, setTenancies] = useState<Tenancy[]>([]);
  const [bills, setBills] = useState<RentBill[]>([]);
  const [notices, setNotices] = useState<PgNotice[]>([]);
  const [tickets, setTickets] = useState<MaintenanceTicket[]>([]);
  const [bookings, setBookings] = useState<VisitBooking[]>([]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    (title: string, description?: string, type: ToastMessage['type'] = 'success') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { id, title, description, type }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4500);
    },
    []
  );

  const openLoginModal = useCallback((role: UserRole = 'student') => {
    setLoginModalDefaultRole(role);
    setLoginModalOpen(true);
  }, []);

  const closeLoginModal = useCallback(() => {
    setLoginModalOpen(false);
  }, []);

  const buildSessionFromUser = useCallback(async (user: User): Promise<AuthSession> => {
    const { data: profile } = await supabase
      .from('profiles')
      .select('full_name, email, phone, role')
      .eq('id', user.id)
      .maybeSingle();

    const meta = (user.user_metadata || {}) as Record<string, unknown>;
    const role = mapDbRole(profile?.role ?? meta.role);
    const name =
      profile?.full_name ||
      (typeof meta.full_name === 'string' && meta.full_name) ||
      user.email?.split('@')[0] ||
      'Aura Hive User';
    const phone =
      profile?.phone || (typeof meta.phone === 'string' ? meta.phone : '') || '';

    return {
      userId: user.id,
      email: profile?.email || user.email || '',
      name,
      phone,
      role,
      loggedInAt: new Date().toISOString(),
    };
  }, []);

  // Fetch public properties + photos
  const fetchProperties = useCallback(async () => {
    setPropertiesLoading(true);
    try {
      const { data, error } = await supabase
        .from('properties')
        .select('*, property_photos(*)')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching properties:', error.message);
        return;
      }

      const mapped: PgListing[] = (data || []).map((row: Record<string, unknown>) => {
        const rawPhotos = Array.isArray(row.property_photos) ? row.property_photos : [];
        const photos: PgPhoto[] = rawPhotos
          .map((p: Record<string, unknown>) => ({
            id: String(p.id),
            propertyId: String(p.property_id),
            url: String(p.url),
            storagePath: p.storage_path ? String(p.storage_path) : undefined,
            tag: (p.tag as PgPhotoTag) || 'AC Room',
            caption: p.caption ? String(p.caption) : undefined,
            isCover: Boolean(p.is_cover),
          }))
          .sort((a, b) => Number(Boolean(b.isCover)) - Number(Boolean(a.isCover)));

        return {
          id: String(row.id),
          ownerId: String(row.owner_id),
          name: String(row.name),
          location: String(row.location),
          distanceLabel: String(row.distance_label || `${row.commute_minutes || 5} min from LPU`),
          commuteMinutes: Number(row.commute_minutes || 5),
          gender: (row.gender as PgGender) || 'Boys',
          roomTypes: Array.isArray(row.room_types) ? (row.room_types as RoomType[]) : ['AC'],
          monthlyRent: Number(row.base_rent || 0),
          safetyScore: Number(row.safety_score || 9.5),
          safetyBreakdown: (row.safety_breakdown as PgListing['safetyBreakdown']) || {
            cctv: '24x7 HD',
            access: 'Biometric',
            lighting: 'LED Floodlights',
            hygiene: 'Daily Sanitized',
          },
          amenities: Array.isArray(row.amenities) ? (row.amenities as string[]) : [],
          description: String(row.description || ''),
          greenHiveBadge: Boolean(row.green_hive_badge),
          roomsAvailable: Number(row.rooms_available ?? 5),
          totalBeds: Number(row.total_beds ?? 24),
          photos,
          createdAt: row.created_at ? String(row.created_at) : undefined,
        };
      });

      setPgListings(mapped);
    } finally {
      setPropertiesLoading(false);
    }
  }, []);

  // Fetch authenticated user's portal data
  const fetchPortalData = useCallback(async (activeSession: AuthSession | null) => {
    if (!activeSession) {
      setTenancies([]);
      setBills([]);
      setNotices([]);
      setTickets([]);
      setBookings([]);
      return;
    }

    setDataLoading(true);
    try {
      // 1. Tenancies
      const tenancyQuery = supabase
        .from('tenancies')
        .select(
          `*,
          property:properties(name, location),
          student:profiles!tenancies_student_id_fkey(full_name, email, phone),
          owner:profiles!tenancies_owner_id_fkey(full_name, phone)`
        )
        .order('created_at', { ascending: false });

      const { data: tenancyRows, error: tenancyErr } = await tenancyQuery;
      if (tenancyErr) {
        console.error('Error fetching tenancies:', tenancyErr.message);
      }

      const mappedTenancies: Tenancy[] = (tenancyRows || []).map((t: Record<string, unknown>) => {
        const prop = (t.property as Record<string, unknown>) || {};
        const stu = (t.student as Record<string, unknown>) || {};
        const own = (t.owner as Record<string, unknown>) || {};
        return {
          id: String(t.id),
          propertyId: String(t.property_id),
          propertyName: String(prop.name || 'Assigned PG'),
          propertyLocation: String(prop.location || 'Law Gate'),
          studentId: String(t.student_id),
          studentName: String(stu.full_name || 'Student'),
          studentEmail: String(stu.email || ''),
          studentPhone: String(stu.phone || ''),
          ownerId: String(t.owner_id),
          wardenName: String(own.full_name || 'PG Warden'),
          wardenPhone: String(own.phone || 'Not provided'),
          roomNumber: String(t.room_number),
          roomType: String(t.room_type || 'AC'),
          monthlyRent: Number(t.monthly_rent || 0),
          securityDeposit: Number(t.security_deposit || 0),
          moveInDate: String(t.move_in_date || ''),
          status: (t.status as 'Active' | 'Ended') || 'Active',
        };
      });
      setTenancies(mappedTenancies);

      // 2. Bills
      const { data: billRows } = await supabase
        .from('bills')
        .select('*, student:profiles!bills_student_id_fkey(full_name), tenancy:tenancies(room_number)')
        .order('created_at', { ascending: false });

      const mappedBills: RentBill[] = (billRows || []).map((b: Record<string, unknown>) => {
        const stu = (b.student as Record<string, unknown>) || {};
        const ten = (b.tenancy as Record<string, unknown>) || {};
        return {
          id: String(b.id),
          tenancyId: String(b.tenancy_id),
          propertyId: String(b.property_id),
          studentId: String(b.student_id),
          tenantName: String(stu.full_name || 'Tenant'),
          roomNumber: String(ten.room_number || '-'),
          monthLabel: String(b.month_label),
          baseRent: Number(b.base_rent || 0),
          electricityUnits: Number(b.electricity_units || 0),
          electricityAmount: Number(b.electricity_amount || 0),
          messAndWifi: Number(b.mess_and_wifi || 0),
          totalAmount: Number(b.total_amount || 0),
          dueDate: String(b.due_date || ''),
          status: (b.status as BillStatus) || 'Pending',
          paidAt: b.paid_at ? String(b.paid_at) : undefined,
          upiRef: b.upi_ref ? String(b.upi_ref) : undefined,
        };
      });
      setBills(mappedBills);

      // 3. Notices
      const { data: noticeRows } = await supabase
        .from('notices')
        .select('*, property:properties(name)')
        .order('created_at', { ascending: false });

      const mappedNotices: PgNotice[] = (noticeRows || []).map((n: Record<string, unknown>) => {
        const prop = (n.property as Record<string, unknown>) || {};
        return {
          id: String(n.id),
          propertyId: String(n.property_id),
          propertyName: prop.name ? String(prop.name) : undefined,
          title: String(n.title),
          category: (n.category as NoticeCategory) || 'General',
          message: String(n.message),
          postedBy: String(n.posted_by),
          createdAt: String(n.created_at),
        };
      });
      setNotices(mappedNotices);

      // 4. Maintenance Tickets
      const { data: ticketRows } = await supabase
        .from('maintenance_tickets')
        .select('*, student:profiles(full_name), tenancy:tenancies(room_number)')
        .order('created_at', { ascending: false });

      const mappedTickets: MaintenanceTicket[] = (ticketRows || []).map(
        (t: Record<string, unknown>) => {
          const stu = (t.student as Record<string, unknown>) || {};
          const ten = (t.tenancy as Record<string, unknown>) || {};
          return {
            id: String(t.id),
            tenancyId: String(t.tenancy_id),
            propertyId: String(t.property_id),
            studentId: String(t.student_id),
            tenantName: String(stu.full_name || 'Tenant'),
            roomNumber: String(ten.room_number || '-'),
            category: (t.category as MaintenanceTicket['category']) || 'Electrical',
            subject: String(t.subject),
            description: String(t.description || ''),
            status: (t.status as TicketStatus) || 'Open',
            createdAt: String(t.created_at),
          };
        }
      );
      setTickets(mappedTickets);

      // 5. Visit Bookings
      const { data: bookingRows } = await supabase
        .from('visit_bookings')
        .select('*, property:properties(name)')
        .order('created_at', { ascending: false });

      const mappedBookings: VisitBooking[] = (bookingRows || []).map(
        (vb: Record<string, unknown>) => {
          const prop = (vb.property as Record<string, unknown>) || {};
          return {
            id: String(vb.id),
            propertyId: String(vb.property_id),
            propertyName: String(prop.name || 'PG Property'),
            studentId: String(vb.student_id),
            studentName: String(vb.student_name),
            phone: String(vb.phone),
            preferredDate: String(vb.preferred_date),
            moveInMonth: String(vb.move_in_month),
            bookingType: (vb.booking_type as 'visit' | 'rent_request') || 'visit',
            status: (vb.status as VisitBooking['status']) || 'Pending',
            createdAt: String(vb.created_at),
          };
        }
      );
      setBookings(mappedBookings);
    } finally {
      setDataLoading(false);
    }
  }, []);

  const refreshData = useCallback(async () => {
    await Promise.all([fetchProperties(), fetchPortalData(session)]);
  }, [fetchProperties, fetchPortalData, session]);

  // Initial auth check + auth state listener
  useEffect(() => {
    let mounted = true;

    const init = async () => {
      await fetchProperties();
      const {
        data: { session: supaSession },
      } = await supabase.auth.getSession();

      if (mounted) {
        if (supaSession?.user) {
          const next = await buildSessionFromUser(supaSession.user);
          if (mounted) {
            setSession(next);
            await fetchPortalData(next);
          }
        } else {
          setSession(null);
        }
        setAuthLoading(false);
      }
    };

    init();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, supaSession) => {
      if (!mounted) return;
      if (supaSession?.user) {
        const next = await buildSessionFromUser(supaSession.user);
        if (mounted) {
          setSession(next);
          await fetchPortalData(next);
        }
      } else {
        setSession(null);
        setTenancies([]);
        setBills([]);
        setNotices([]);
        setTickets([]);
        setBookings([]);
      }
      setAuthLoading(false);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [buildSessionFromUser, fetchPortalData, fetchProperties]);

  const signIn = useCallback(
    async (email: string, password: string): Promise<AuthResult> => {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error || !data.user) {
        return { ok: false, error: error?.message || 'Invalid email or password.' };
      }

      const next = await buildSessionFromUser(data.user);
      setSession(next);
      setLoginModalOpen(false);
      await fetchPortalData(next);
      addToast(
        `Welcome back, ${next.name}`,
        next.role === 'owner'
          ? 'Signed in to PG Owner / Warden Dashboard.'
          : 'Signed in to Student / Tenant Dashboard.',
        'success'
      );
      return { ok: true, role: next.role };
    },
    [addToast, buildSessionFromUser, fetchPortalData]
  );

  const signUp = useCallback(
    async ({ fullName, email, phone, password, role }: SignUpPayload): Promise<AuthResult> => {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            full_name: fullName.trim(),
            phone: phone.trim(),
            role,
          },
        },
      });

      if (error) {
        return { ok: false, error: error.message };
      }

      if (!data.session && data.user) {
        addToast(
          'Account Created — Check Email',
          'Please confirm your email address, then sign in.',
          'info'
        );
        return { ok: true, role, needsEmailConfirmation: true };
      }

      if (data.user) {
        const next = await buildSessionFromUser(data.user);
        setSession(next);
        setLoginModalOpen(false);
        await fetchPortalData(next);
        addToast(
          `Welcome to Aura Hive Stay, ${next.name}!`,
          next.role === 'owner'
            ? 'Your PG Owner console is ready.'
            : 'Your Student portal is ready.',
          'success'
        );
        return { ok: true, role: next.role };
      }

      return { ok: false, error: 'Could not complete signup. Please try again.' };
    },
    [addToast, buildSessionFromUser, fetchPortalData]
  );

  const logout = useCallback(async () => {
    await supabase.auth.signOut();
    setSession(null);
    addToast('Signed Out', 'You have been logged out of Aura Hive Portal.', 'info');
  }, [addToast]);

  const createProperty = useCallback(
    async (payload: CreatePropertyPayload) => {
      if (!session || session.role !== 'owner') {
        return { ok: false, error: 'Only PG Owners can create listings.' };
      }
      const { error } = await supabase.from('properties').insert({
        owner_id: session.userId,
        name: payload.name.trim(),
        location: payload.location,
        gender: payload.gender,
        room_types: payload.roomTypes,
        base_rent: payload.baseRent,
        commute_minutes: payload.commuteMinutes,
        distance_label:
          payload.distanceLabel?.trim() || `${payload.commuteMinutes} min from LPU Gate`,
        amenities: payload.amenities,
        description: payload.description.trim(),
        rooms_available: payload.roomsAvailable ?? 5,
        total_beds: payload.totalBeds ?? 24,
      });

      if (error) {
        addToast('Failed to Add PG', error.message, 'warning');
        return { ok: false, error: error.message };
      }

      await fetchProperties();
      addToast('PG Listing Published!', `${payload.name} is now live in Browse Stays.`, 'success');
      return { ok: true };
    },
    [addToast, fetchProperties, session]
  );

  const uploadPgPhotos = useCallback(
    async (propertyId: string, files: File[], tag: PgPhotoTag, caption?: string) => {
      if (!session || session.role !== 'owner') {
        addToast('Unauthorized', 'Only PG owners can upload photos.', 'warning');
        return;
      }

      const existingPg = pgListings.find((p) => p.id === propertyId);
      let hasCover = Boolean(existingPg?.photos.some((p) => p.isCover));

      for (const file of files) {
        if (!['image/jpeg', 'image/jpg', 'image/png', 'image/webp'].includes(file.type)) {
          addToast('Unsupported File', `${file.name} must be JPG, PNG, or WebP.`, 'warning');
          continue;
        }
        if (file.size > 5 * 1024 * 1024) {
          addToast('File Too Large', `${file.name} exceeds 5 MB limit.`, 'warning');
          continue;
        }

        const ext = file.name.split('.').pop() || 'jpg';
        const storagePath = `${session.userId}/${propertyId}/${Date.now()}-${Math.random()
          .toString(36)
          .slice(2, 7)}.${ext}`;

        const { error: uploadErr } = await supabase.storage
          .from('pg-photos')
          .upload(storagePath, file, { contentType: file.type, upsert: false });

        if (uploadErr) {
          addToast('Storage Upload Failed', uploadErr.message, 'warning');
          continue;
        }

        const { data: publicUrlData } = supabase.storage
          .from('pg-photos')
          .getPublicUrl(storagePath);

        const isCover = !hasCover;
        hasCover = true;

        const { error: insertErr } = await supabase.from('property_photos').insert({
          property_id: propertyId,
          owner_id: session.userId,
          url: publicUrlData.publicUrl,
          storage_path: storagePath,
          tag,
          caption: caption?.trim() || null,
          is_cover: isCover,
        });

        if (insertErr) {
          addToast('Photo Save Failed', insertErr.message, 'warning');
        }
      }

      await fetchProperties();
      addToast('Photos Uploaded', `Added to property gallery under "${tag}".`, 'success');
    },
    [addToast, fetchProperties, pgListings, session]
  );

  const setPgCoverPhoto = useCallback(
    async (propertyId: string, photoId: string) => {
      const { error: resetErr } = await supabase
        .from('property_photos')
        .update({ is_cover: false })
        .eq('property_id', propertyId);

      if (resetErr) {
        addToast('Update Failed', resetErr.message, 'warning');
        return;
      }

      const { error } = await supabase
        .from('property_photos')
        .update({ is_cover: true })
        .eq('id', photoId);

      if (error) {
        addToast('Update Failed', error.message, 'warning');
        return;
      }

      await fetchProperties();
      addToast('Cover Photo Updated', 'This photo is now the primary thumbnail.', 'success');
    },
    [addToast, fetchProperties]
  );

  const deletePgPhoto = useCallback(
    async (_propertyId: string, photoId: string, storagePath?: string) => {
      if (storagePath) {
        await supabase.storage.from('pg-photos').remove([storagePath]);
      }
      const { error } = await supabase.from('property_photos').delete().eq('id', photoId);
      if (error) {
        addToast('Delete Failed', error.message, 'warning');
        return;
      }
      await fetchProperties();
      addToast('Photo Deleted', 'Removed from property gallery.', 'info');
    },
    [addToast, fetchProperties]
  );

  const bookVisit = useCallback(
    async (payload: {
      propertyId: string;
      studentName: string;
      phone: string;
      preferredDate: string;
      moveInMonth: string;
      bookingType?: 'visit' | 'rent_request';
    }) => {
      if (!session) {
        openLoginModal('student');
        addToast('Sign In Required', 'Please sign in as a student to book a visit.', 'info');
        return false;
      }
      if (session.role !== 'student') {
        addToast('Student Account Required', 'Switch to a Student account to book visits.', 'warning');
        return false;
      }

      const { error } = await supabase.from('visit_bookings').insert({
        property_id: payload.propertyId,
        student_id: session.userId,
        student_name: payload.studentName.trim(),
        phone: payload.phone.trim(),
        preferred_date: payload.preferredDate,
        move_in_month: payload.moveInMonth,
        booking_type: payload.bookingType || 'visit',
        status: 'Pending',
      });

      if (error) {
        addToast('Booking Failed', error.message, 'warning');
        return false;
      }

      await fetchPortalData(session);
      addToast(
        payload.bookingType === 'rent_request' ? 'Room Request Sent!' : 'Free Visit Booked!',
        'The PG Owner will review and confirm your request shortly.',
        'success'
      );
      return true;
    },
    [addToast, fetchPortalData, openLoginModal, session]
  );

  const updateBookingStatus = useCallback(
    async (bookingId: string, status: 'Pending' | 'Confirmed' | 'Cancelled') => {
      const { error } = await supabase
        .from('visit_bookings')
        .update({ status })
        .eq('id', bookingId);
      if (error) {
        addToast('Update Failed', error.message, 'warning');
        return;
      }
      await fetchPortalData(session);
      addToast('Booking Updated', `Status changed to ${status}.`, 'info');
    },
    [addToast, fetchPortalData, session]
  );

  const approveBookingAsTenant = useCallback(
    async (payload: ApproveBookingPayload) => {
      if (!session || session.role !== 'owner') return false;

      const { error: tenancyErr } = await supabase.from('tenancies').insert({
        property_id: payload.propertyId,
        student_id: payload.studentId,
        owner_id: session.userId,
        room_number: payload.roomNumber.trim(),
        room_type: payload.roomType,
        monthly_rent: payload.monthlyRent,
        security_deposit: payload.securityDeposit,
        move_in_date: payload.moveInDate,
        status: 'Active',
      });

      if (tenancyErr) {
        addToast('Onboarding Failed', tenancyErr.message, 'warning');
        return false;
      }

      await supabase
        .from('visit_bookings')
        .update({ status: 'Onboarded' })
        .eq('id', payload.bookingId);

      await fetchPortalData(session);
      addToast(
        'Tenant Onboarded!',
        `Assigned Room ${payload.roomNumber}. You can now issue monthly bills.`,
        'success'
      );
      return true;
    },
    [addToast, fetchPortalData, session]
  );

  const issueNewBill = useCallback(
    async (payload: {
      tenancyId: string;
      monthLabel: string;
      baseRent: number;
      electricityUnits: number;
      electricityAmount: number;
      messAndWifi: number;
      dueDate: string;
    }) => {
      if (!session || session.role !== 'owner') return false;
      const tenancy = tenancies.find((t) => t.id === payload.tenancyId);
      if (!tenancy) {
        addToast('Tenant Not Found', 'Select an active tenant first.', 'warning');
        return false;
      }

      const totalAmount =
        payload.baseRent + payload.electricityAmount + payload.messAndWifi;

      const { error } = await supabase.from('bills').insert({
        tenancy_id: tenancy.id,
        property_id: tenancy.propertyId,
        student_id: tenancy.studentId,
        owner_id: session.userId,
        month_label: payload.monthLabel,
        base_rent: payload.baseRent,
        electricity_units: payload.electricityUnits,
        electricity_amount: payload.electricityAmount,
        mess_and_wifi: payload.messAndWifi,
        total_amount: totalAmount,
        due_date: payload.dueDate,
        status: 'Pending',
      });

      if (error) {
        addToast('Failed to Issue Bill', error.message, 'warning');
        return false;
      }

      await fetchPortalData(session);
      addToast(
        'Monthly Bill Generated',
        `${payload.monthLabel} bill (₹${totalAmount.toLocaleString('en-IN')}) sent to ${tenancy.studentName}.`,
        'success'
      );
      return true;
    },
    [addToast, fetchPortalData, session, tenancies]
  );

  const payBillViaUpi = useCallback(
    async (billId: string, upiRef: string) => {
      const cleanRef = upiRef.trim();
      const { error } = await supabase
        .from('bills')
        .update({
          status: 'Verifying',
          upi_ref: cleanRef,
          paid_at: new Date().toISOString(),
        })
        .eq('id', billId);

      if (error) {
        addToast('Payment Submission Failed', error.message, 'warning');
        return;
      }

      await fetchPortalData(session);
      addToast(
        'Payment Reference Submitted!',
        `UTR / Ref "${cleanRef}" sent to your PG Owner for confirmation.`,
        'success'
      );
    },
    [addToast, fetchPortalData, session]
  );

  const toggleBillStatus = useCallback(
    async (billId: string, nextStatus?: BillStatus) => {
      const target = bills.find((b) => b.id === billId);
      if (!target) return;
      const status: BillStatus =
        nextStatus || (target.status === 'Paid' ? 'Pending' : 'Paid');

      const { error } = await supabase
        .from('bills')
        .update({
          status,
          paid_at: status === 'Paid' ? target.paidAt || new Date().toISOString() : null,
        })
        .eq('id', billId);

      if (error) {
        addToast('Status Update Failed', error.message, 'warning');
        return;
      }

      await fetchPortalData(session);
      addToast('Ledger Updated', `Bill marked as ${status}.`, 'info');
    },
    [addToast, bills, fetchPortalData, session]
  );

  const publishNotice = useCallback(
    async (payload: {
      propertyId: string;
      title: string;
      category: NoticeCategory;
      message: string;
    }) => {
      if (!session || session.role !== 'owner') return false;
      const { error } = await supabase.from('notices').insert({
        property_id: payload.propertyId,
        owner_id: session.userId,
        title: payload.title.trim(),
        category: payload.category,
        message: payload.message.trim(),
        posted_by: session.name,
      });

      if (error) {
        addToast('Notice Failed', error.message, 'warning');
        return false;
      }

      await fetchPortalData(session);
      addToast('Notice Published', 'All active tenants in this PG can now see it.', 'success');
      return true;
    },
    [addToast, fetchPortalData, session]
  );

  const raiseTicket = useCallback(
    async (payload: {
      category: MaintenanceTicket['category'];
      subject: string;
      description: string;
    }) => {
      const active = tenancies.find((t) => t.status === 'Active');
      if (!session || !active) {
        addToast('Active Tenancy Required', 'Only active tenants can raise tickets.', 'warning');
        return false;
      }

      const { error } = await supabase.from('maintenance_tickets').insert({
        tenancy_id: active.id,
        property_id: active.propertyId,
        student_id: session.userId,
        category: payload.category,
        subject: payload.subject.trim(),
        description: payload.description.trim(),
        status: 'Open',
      });

      if (error) {
        addToast('Ticket Failed', error.message, 'warning');
        return false;
      }

      await fetchPortalData(session);
      addToast('Maintenance Ticket Raised', 'Your PG Owner / Warden has been notified.', 'success');
      return true;
    },
    [addToast, fetchPortalData, session, tenancies]
  );

  const resolveTicket = useCallback(
    async (ticketId: string, status: TicketStatus = 'Resolved') => {
      const { error } = await supabase
        .from('maintenance_tickets')
        .update({ status })
        .eq('id', ticketId);

      if (error) {
        addToast('Update Failed', error.message, 'warning');
        return;
      }

      await fetchPortalData(session);
      addToast('Ticket Updated', `Maintenance ticket marked ${status}.`, 'success');
    },
    [addToast, fetchPortalData, session]
  );

  const activeTenancy = tenancies.find((t) => t.status === 'Active') || null;

  return (
    <AuraHiveContext.Provider
      value={{
        session,
        authLoading,
        dataLoading,
        propertiesLoading,
        loginModalOpen,
        loginModalDefaultRole,
        openLoginModal,
        closeLoginModal,
        signIn,
        signUp,
        logout,
        refreshData,
        pgListings,
        createProperty,
        uploadPgPhotos,
        setPgCoverPhoto,
        deletePgPhoto,
        tenancies,
        activeTenancy,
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
        updateBookingStatus,
        approveBookingAsTenant,
      }}
    >
      {children}
    </AuraHiveContext.Provider>
  );
};

export const useAuraHive = (): AuraHiveContextValue => {
  const ctx = useContext(AuraHiveContext);
  if (!ctx) {
    throw new Error('useAuraHive must be used within an AuraHiveProvider');
  }
  return ctx;
};
