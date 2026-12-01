import React, { useState, useMemo, useEffect } from 'react';
import {
  Building2,
  Users,
  IndianRupee,
  Clock,
  Send,
  BellPlus,
  CheckCircle2,
  Wrench,
  Camera,
  Upload,
  Star,
  Trash2,
  Plus,
  Calendar,
  UserCheck,
  Loader2,
  X,
} from 'lucide-react';
import { useAuraHive } from '../../context/AuraHiveContext';
import type {
  NoticeCategory,
  PgGender,
  PgLocation,
  PgPhotoTag,
  RoomType,
  VisitBooking,
} from '../../types';

const PHOTO_TAGS: PgPhotoTag[] = [
  'AC Room',
  'Non-AC Room',
  'Mess / Dining',
  'Common Area',
  'Building Exterior',
];

const LOCATIONS: PgLocation[] = ['Law Gate', 'Phagwara', 'Chaheru', 'Jalandhar Cantt'];
const GENDERS: PgGender[] = ['Boys', 'Girls', 'Co-ed'];
const AMENITY_OPTIONS = [
  '100 Mbps Wi-Fi',
  '3-Time Homely Mess',
  'Biometric Entry',
  '24x7 CCTV',
  'Power Backup',
  'RO Drinking Water',
  'Laundry / Washing Machine',
  'Attached Washroom',
  'Study Table & Chair',
];

export const HostPortalTab: React.FC = () => {
  const {
    session,
    dataLoading,
    pgListings,
    createProperty,
    uploadPgPhotos,
    setPgCoverPhoto,
    deletePgPhoto,
    tenancies,
    bills,
    notices,
    tickets,
    bookings,
    toggleBillStatus,
    issueNewBill,
    publishNotice,
    resolveTicket,
    updateBookingStatus,
    approveBookingAsTenant,
  } = useAuraHive();

  const myProperties = useMemo(
    () => pgListings.filter((pg) => pg.ownerId === session?.userId),
    [pgListings, session?.userId]
  );

  const [selectedPgId, setSelectedPgId] = useState<string>('');
  useEffect(() => {
    if (myProperties.length > 0 && !myProperties.some((p) => p.id === selectedPgId)) {
      setSelectedPgId(myProperties[0].id);
    }
  }, [myProperties, selectedPgId]);

  const activePg = myProperties.find((p) => p.id === selectedPgId) || myProperties[0] || null;

  // Add New PG Modal / Drawer
  const [showAddPgForm, setShowAddPgForm] = useState(false);
  const [creatingPg, setCreatingPg] = useState(false);
  const [pgForm, setPgForm] = useState({
    name: '',
    location: 'Law Gate' as PgLocation,
    gender: 'Boys' as PgGender,
    roomTypes: ['AC', 'Non-AC'] as RoomType[],
    baseRent: 7500,
    commuteMinutes: 5,
    roomsAvailable: 8,
    totalBeds: 24,
    amenities: ['100 Mbps Wi-Fi', '24x7 CCTV', 'Power Backup'],
    description: '',
  });

  // Photo Upload State
  const [photoTag, setPhotoTag] = useState<PgPhotoTag>('AC Room');
  const [photoCaption, setPhotoCaption] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  // Approve Booking -> Onboard Tenant Modal
  const [onboardingBooking, setOnboardingBooking] = useState<VisitBooking | null>(null);
  const [onboardSubmitting, setOnboardSubmitting] = useState(false);
  const [onboardForm, setOnboardForm] = useState({
    roomNumber: '101',
    roomType: 'AC',
    monthlyRent: 7500,
    securityDeposit: 7500,
    moveInDate: new Date().toISOString().split('T')[0],
  });

  // Issue Bill State
  const activeTenancies = useMemo(
    () => tenancies.filter((t) => t.status === 'Active'),
    [tenancies]
  );
  const [billTenancyId, setBillTenancyId] = useState<string>('');
  useEffect(() => {
    if (activeTenancies.length > 0 && !activeTenancies.some((t) => t.id === billTenancyId)) {
      setBillTenancyId(activeTenancies[0].id);
    }
  }, [activeTenancies, billTenancyId]);

  const [billMonth, setBillMonth] = useState('December 2026');
  const [elecUnits, setElecUnits] = useState(110);
  const [dueDate, setDueDate] = useState('05 Dec 2026');
  const [issuingBill, setIssuingBill] = useState(false);

  // Publish Notice State
  const [noticePropertyId, setNoticePropertyId] = useState<string>('');
  useEffect(() => {
    if (myProperties.length > 0 && !myProperties.some((p) => p.id === noticePropertyId)) {
      setNoticePropertyId(myProperties[0].id);
    }
  }, [myProperties, noticePropertyId]);
  const [noticeTitle, setNoticeTitle] = useState('');
  const [noticeCat, setNoticeCat] = useState<NoticeCategory>('General');
  const [noticeMsg, setNoticeMsg] = useState('');
  const [publishingNotice, setPublishingNotice] = useState(false);

  // KPIs
  const collectedRent = bills
    .filter((b) => b.status === 'Paid')
    .reduce((sum, b) => sum + b.totalAmount, 0);
  const pendingRent = bills
    .filter((b) => b.status !== 'Paid')
    .reduce((sum, b) => sum + b.totalAmount, 0);

  const handleToggleRoomType = (rt: RoomType) => {
    setPgForm((prev) => {
      const exists = prev.roomTypes.includes(rt);
      if (exists && prev.roomTypes.length === 1) return prev;
      return {
        ...prev,
        roomTypes: exists ? prev.roomTypes.filter((r) => r !== rt) : [...prev.roomTypes, rt],
      };
    });
  };

  const handleToggleAmenity = (amenity: string) => {
    setPgForm((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter((a) => a !== amenity)
        : [...prev.amenities, amenity],
    }));
  };

  const handleCreateProperty = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pgForm.name.trim()) return;
    setCreatingPg(true);
    const res = await createProperty({
      name: pgForm.name,
      location: pgForm.location,
      gender: pgForm.gender,
      roomTypes: pgForm.roomTypes,
      baseRent: Number(pgForm.baseRent),
      commuteMinutes: Number(pgForm.commuteMinutes),
      amenities: pgForm.amenities,
      description: pgForm.description,
      roomsAvailable: Number(pgForm.roomsAvailable),
      totalBeds: Number(pgForm.totalBeds),
    });
    setCreatingPg(false);
    if (res.ok) {
      setShowAddPgForm(false);
      setPgForm({
        name: '',
        location: 'Law Gate',
        gender: 'Boys',
        roomTypes: ['AC', 'Non-AC'],
        baseRent: 7500,
        commuteMinutes: 5,
        roomsAvailable: 8,
        totalBeds: 24,
        amenities: ['100 Mbps Wi-Fi', '24x7 CCTV', 'Power Backup'],
        description: '',
      });
    }
  };

  const handlePhotoFiles = async (files: FileList | null) => {
    if (!files || files.length === 0 || !activePg) return;
    setIsUploading(true);
    await uploadPgPhotos(activePg.id, Array.from(files), photoTag, photoCaption);
    setPhotoCaption('');
    setIsUploading(false);
  };

  const openOnboardModal = (vb: VisitBooking) => {
    const pg = myProperties.find((p) => p.id === vb.propertyId);
    setOnboardForm({
      roomNumber: '101',
      roomType: pg?.roomTypes[0] || 'AC',
      monthlyRent: pg?.monthlyRent || 7500,
      securityDeposit: pg?.monthlyRent || 7500,
      moveInDate: new Date().toISOString().split('T')[0],
    });
    setOnboardingBooking(vb);
  };

  const handleOnboardSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onboardingBooking) return;
    setOnboardSubmitting(true);
    const ok = await approveBookingAsTenant({
      bookingId: onboardingBooking.id,
      propertyId: onboardingBooking.propertyId,
      studentId: onboardingBooking.studentId,
      roomNumber: onboardForm.roomNumber,
      roomType: onboardForm.roomType,
      monthlyRent: Number(onboardForm.monthlyRent),
      securityDeposit: Number(onboardForm.securityDeposit),
      moveInDate: onboardForm.moveInDate,
    });
    setOnboardSubmitting(false);
    if (ok) setOnboardingBooking(null);
  };

  const handleIssueBill = async (e: React.FormEvent) => {
    e.preventDefault();
    const tenancy = activeTenancies.find((t) => t.id === billTenancyId);
    if (!tenancy) return;
    setIssuingBill(true);
    await issueNewBill({
      tenancyId: tenancy.id,
      monthLabel: billMonth,
      baseRent: tenancy.monthlyRent,
      electricityUnits: elecUnits,
      electricityAmount: elecUnits * 8,
      messAndWifi: 0,
      dueDate,
    });
    setIssuingBill(false);
  };

  const handlePublishNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noticeTitle.trim() || !noticeMsg.trim() || !noticePropertyId) return;
    setPublishingNotice(true);
    const ok = await publishNotice({
      propertyId: noticePropertyId,
      title: noticeTitle,
      category: noticeCat,
      message: noticeMsg,
    });
    setPublishingNotice(false);
    if (ok) {
      setNoticeTitle('');
      setNoticeMsg('');
    }
  };

  return (
    <div className="space-y-8">
      {/* KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="glass-card rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-[#94A3B8]">
            <span>My Properties</span>
            <Building2 className="h-4 w-4 text-[#E2B45C]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#F5F0E6] tabular-nums">
            {myProperties.length} {myProperties.length === 1 ? 'PG' : 'PGs'}
          </p>
          <p className="mt-1 text-xs text-[#34D399] font-medium">
            {activeTenancies.length} active {activeTenancies.length === 1 ? 'tenant' : 'tenants'}
          </p>
        </div>

        <div className="glass-card rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-[#94A3B8]">
            <span>Rent Collected</span>
            <IndianRupee className="h-4 w-4 text-[#34D399]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#34D399] tabular-nums">
            ₹{collectedRent.toLocaleString('en-IN')}
          </p>
          <p className="mt-1 text-xs text-[#94A3B8]">Confirmed Paid Ledger</p>
        </div>

        <div className="glass-card rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-[#94A3B8]">
            <span>Pending / Verifying</span>
            <Clock className="h-4 w-4 text-[#F87171]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#F87171] tabular-nums">
            ₹{pendingRent.toLocaleString('en-IN')}
          </p>
          <p className="mt-1 text-xs text-[#94A3B8]">
            {bills.filter((b) => b.status !== 'Paid').length} unpaid invoices
          </p>
        </div>

        <div className="glass-card rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-[#94A3B8]">
            <span>Visit &amp; Room Requests</span>
            <Users className="h-4 w-4 text-[#E2B45C]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#F5F0E6] tabular-nums">
            {bookings.filter((b) => b.status === 'Pending').length} Pending
          </p>
          <p className="mt-1 text-xs text-[#94A3B8]">
            {tickets.filter((t) => t.status !== 'Resolved').length} open maintenance tickets
          </p>
        </div>
      </div>

      {/* My Properties + Add New PG Listing */}
      <div className="glass-card rounded-2xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-[#F5F0E6] flex items-center gap-2">
              <Building2 className="h-5 w-5 text-[#E2B45C]" />
              My PG Properties
            </h3>
            <p className="text-xs text-[#94A3B8] mt-0.5">
              Create verified PG listings and manage their live photo galleries.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowAddPgForm((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#E2B45C] px-4 py-2 text-xs font-bold text-[#0B1120] hover:bg-[#D4A143] transition-colors cursor-pointer"
          >
            {showAddPgForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            {showAddPgForm ? 'Close Form' : 'Add New PG Listing'}
          </button>
        </div>

        {showAddPgForm && (
          <form
            onSubmit={handleCreateProperty}
            className="rounded-2xl border border-[#E2B45C]/30 bg-[#0B1120]/80 p-5 space-y-4"
          >
            <h4 className="text-sm font-bold text-[#E2B45C]">Create New PG Listing</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#94A3B8] mb-1">
                  PG Name *
                </label>
                <input
                  type="text"
                  required
                  value={pgForm.name}
                  onChange={(e) => setPgForm({ ...pgForm, name: e.target.value })}
                  placeholder="e.g., Emerald Hive Residency"
                  className="w-full rounded-xl border border-[#E2B45C]/25 bg-[#131C31] px-3 py-2 text-sm text-[#F5F0E6] focus:border-[#E2B45C] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#94A3B8] mb-1">
                  Location *
                </label>
                <select
                  value={pgForm.location}
                  onChange={(e) => setPgForm({ ...pgForm, location: e.target.value as PgLocation })}
                  className="w-full rounded-xl border border-[#E2B45C]/25 bg-[#131C31] px-3 py-2 text-sm text-[#F5F0E6] focus:border-[#E2B45C] focus:outline-none"
                >
                  {LOCATIONS.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#94A3B8] mb-1">
                  Gender *
                </label>
                <select
                  value={pgForm.gender}
                  onChange={(e) => setPgForm({ ...pgForm, gender: e.target.value as PgGender })}
                  className="w-full rounded-xl border border-[#E2B45C]/25 bg-[#131C31] px-3 py-2 text-sm text-[#F5F0E6] focus:border-[#E2B45C] focus:outline-none"
                >
                  {GENDERS.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#94A3B8] mb-1">
                  Base Monthly Rent (₹) *
                </label>
                <input
                  type="number"
                  required
                  min={2000}
                  value={pgForm.baseRent}
                  onChange={(e) => setPgForm({ ...pgForm, baseRent: Number(e.target.value) })}
                  className="w-full rounded-xl border border-[#E2B45C]/25 bg-[#131C31] px-3 py-2 text-sm text-[#F5F0E6] focus:border-[#E2B45C] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#94A3B8] mb-1">
                  Commute Time to LPU (mins) *
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  max={60}
                  value={pgForm.commuteMinutes}
                  onChange={(e) =>
                    setPgForm({ ...pgForm, commuteMinutes: Number(e.target.value) })
                  }
                  className="w-full rounded-xl border border-[#E2B45C]/25 bg-[#131C31] px-3 py-2 text-sm text-[#F5F0E6] focus:border-[#E2B45C] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#94A3B8] mb-1">
                  Room Types
                </label>
                <div className="flex gap-2 pt-1">
                  {(['AC', 'Non-AC'] as RoomType[]).map((rt) => (
                    <button
                      key={rt}
                      type="button"
                      onClick={() => handleToggleRoomType(rt)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-bold border cursor-pointer ${
                        pgForm.roomTypes.includes(rt)
                          ? 'bg-[#E2B45C] text-[#0B1120] border-[#E2B45C]'
                          : 'bg-[#131C31] text-[#94A3B8] border-white/10'
                      }`}
                    >
                      {rt}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#94A3B8] mb-1.5">
                Amenities
              </label>
              <div className="flex flex-wrap gap-2">
                {AMENITY_OPTIONS.map((amenity) => {
                  const active = pgForm.amenities.includes(amenity);
                  return (
                    <button
                      key={amenity}
                      type="button"
                      onClick={() => handleToggleAmenity(amenity)}
                      className={`rounded-full px-3 py-1 text-xs font-semibold border transition-colors cursor-pointer ${
                        active
                          ? 'border-[#34D399]/50 bg-[#34D399]/15 text-[#34D399]'
                          : 'border-white/10 bg-[#131C31] text-[#94A3B8]'
                      }`}
                    >
                      {active ? '✓ ' : '+ '}
                      {amenity}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#94A3B8] mb-1">
                Description
              </label>
              <textarea
                rows={2}
                value={pgForm.description}
                onChange={(e) => setPgForm({ ...pgForm, description: e.target.value })}
                placeholder="Describe room setup, mess timings, security, and nearby landmarks..."
                className="w-full rounded-xl border border-[#E2B45C]/25 bg-[#131C31] px-3 py-2 text-sm text-[#F5F0E6] focus:border-[#E2B45C] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={creatingPg}
              className="inline-flex items-center gap-2 rounded-full bg-[#E2B45C] px-6 py-2.5 text-xs font-bold text-[#0B1120] hover:bg-[#D4A143] disabled:opacity-60 cursor-pointer"
            >
              {creatingPg ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Publishing...
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4" />
                  Publish PG Listing
                </>
              )}
            </button>
          </form>
        )}

        {myProperties.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#E2B45C]/30 bg-[#0B1120]/50 p-8 text-center space-y-2">
            <p className="text-sm font-bold text-[#F5F0E6]">You have no PG listings yet</p>
            <p className="text-xs text-[#94A3B8]">
              Click &ldquo;Add New PG Listing&rdquo; above to publish your first property on Aura Hive Stay.
            </p>
          </div>
        ) : (
          <div className="flex flex-wrap gap-2">
            {myProperties.map((pg) => (
              <button
                key={pg.id}
                type="button"
                onClick={() => setSelectedPgId(pg.id)}
                className={`rounded-xl border px-4 py-2.5 text-left transition-all cursor-pointer ${
                  activePg?.id === pg.id
                    ? 'border-[#E2B45C] bg-[#E2B45C]/15 text-[#F5F0E6]'
                    : 'border-white/10 bg-[#0B1120]/60 text-[#94A3B8] hover:text-[#F5F0E6]'
                }`}
              >
                <p className="text-xs font-bold">{pg.name}</p>
                <p className="text-[11px] opacity-80">
                  {pg.location} • ₹{pg.monthlyRent.toLocaleString('en-IN')}/mo • {pg.photos.length}{' '}
                  photos
                </p>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Property Photo Manager (Supabase Storage: pg-photos) */}
      {activePg && (
        <div className="glass-card rounded-2xl p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-bold text-[#F5F0E6] flex items-center gap-2">
                <Camera className="h-5 w-5 text-[#E2B45C]" />
                Photo Gallery — {activePg.name}
              </h3>
              <p className="text-xs text-[#94A3B8] mt-0.5">
                Upload real photos to Supabase Storage. Changes appear live on Browse Stays.
              </p>
            </div>
            <span className="rounded-full bg-[#34D399]/15 border border-[#34D399]/35 px-3 py-1 text-xs font-bold text-[#34D399]">
              {activePg.photos.length} Live Photos
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-5 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#94A3B8] mb-1">
                    Room / Area Tag
                  </label>
                  <select
                    value={photoTag}
                    onChange={(e) => setPhotoTag(e.target.value as PgPhotoTag)}
                    className="w-full rounded-xl border border-[#E2B45C]/25 bg-[#0B1120] px-3 py-2 text-xs text-[#F5F0E6] focus:border-[#E2B45C] focus:outline-none"
                  >
                    {PHOTO_TAGS.map((tag) => (
                      <option key={tag} value={tag}>
                        {tag}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#94A3B8] mb-1">
                    Caption (Optional)
                  </label>
                  <input
                    type="text"
                    value={photoCaption}
                    onChange={(e) => setPhotoCaption(e.target.value)}
                    placeholder="e.g., Twin AC Room"
                    className="w-full rounded-xl border border-[#E2B45C]/25 bg-[#0B1120] px-3 py-2 text-xs text-[#F5F0E6] focus:border-[#E2B45C] focus:outline-none"
                  />
                </div>
              </div>

              <label
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  handlePhotoFiles(e.dataTransfer.files);
                }}
                className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 text-center transition-colors cursor-pointer ${
                  isDragging
                    ? 'border-[#E2B45C] bg-[#E2B45C]/10'
                    : 'border-[#E2B45C]/30 bg-[#0B1120]/60 hover:border-[#E2B45C]/60'
                }`}
              >
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  multiple
                  className="hidden"
                  onChange={(e) => handlePhotoFiles(e.target.files)}
                  disabled={isUploading}
                />
                {isUploading ? (
                  <Loader2 className="h-7 w-7 text-[#E2B45C] animate-spin mb-2" />
                ) : (
                  <Upload className="h-7 w-7 text-[#E2B45C] mb-2" />
                )}
                <p className="text-xs font-bold text-[#F5F0E6]">
                  {isUploading ? 'Uploading to Supabase Storage...' : 'Click or Drag & Drop Photos'}
                </p>
                <p className="text-[11px] text-[#94A3B8] mt-1">
                  JPG, PNG, WebP (up to 5 MB each)
                </p>
              </label>
            </div>

            <div className="lg:col-span-7">
              {activePg.photos.length === 0 ? (
                <div className="rounded-xl border border-white/10 bg-[#0B1120]/50 p-8 text-center text-xs text-[#94A3B8]">
                  No photos uploaded for {activePg.name} yet. Upload photos on the left.
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {activePg.photos.map((photo) => (
                    <div
                      key={photo.id}
                      className={`group relative rounded-xl overflow-hidden border bg-[#0B1120] ${
                        photo.isCover ? 'border-[#E2B45C]' : 'border-white/10'
                      }`}
                    >
                      <img
                        src={photo.url}
                        alt={photo.caption || photo.tag}
                        className="h-28 w-full object-cover"
                      />
                      <div className="p-2 space-y-1">
                        <span className="inline-block rounded bg-[#E2B45C]/15 px-1.5 py-0.5 text-[10px] font-bold text-[#E2B45C]">
                          {photo.tag}
                        </span>
                        <div className="flex items-center justify-between gap-1 pt-1">
                          <button
                            type="button"
                            onClick={() => setPgCoverPhoto(activePg.id, photo.id)}
                            className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[10px] font-bold cursor-pointer ${
                              photo.isCover
                                ? 'bg-[#E2B45C] text-[#0B1120]'
                                : 'bg-white/5 text-[#94A3B8] hover:text-[#F5F0E6]'
                            }`}
                          >
                            <Star className="h-2.5 w-2.5" />
                            {photo.isCover ? 'Cover' : 'Set Cover'}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              deletePgPhoto(activePg.id, photo.id, photo.storagePath)
                            }
                            className="rounded-md bg-[#F87171]/15 p-1 text-[#F87171] hover:bg-[#F87171]/30 cursor-pointer"
                            aria-label="Delete photo"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Incoming Visit & Room Requests */}
      <div className="glass-card rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-[#F5F0E6] flex items-center gap-2">
              <Calendar className="h-5 w-5 text-[#E2B45C]" />
              Visit Bookings &amp; Room Requests
            </h3>
            <p className="text-xs text-[#94A3B8]">
              Confirm visits or onboard students directly into an active room tenancy.
            </p>
          </div>
        </div>

        {dataLoading ? (
          <div className="h-24 rounded-xl bg-[#1E293B]/60 animate-pulse" />
        ) : bookings.length === 0 ? (
          <div className="rounded-xl border border-white/10 bg-[#0B1120]/50 p-6 text-center text-xs text-[#94A3B8]">
            No visit or room requests yet. When students book a visit on Browse Stays, they appear here.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {bookings.map((vb) => (
              <div
                key={vb.id}
                className="rounded-xl border border-white/10 bg-[#0B1120]/70 p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-bold text-[#F5F0E6]">{vb.studentName}</p>
                      <span className="rounded-full bg-[#E2B45C]/15 px-2 py-0.5 text-[10px] font-bold text-[#E2B45C]">
                        {vb.bookingType === 'rent_request' ? 'Room Request' : 'Visit'}
                      </span>
                    </div>
                    <p className="text-xs text-[#94A3B8] mt-0.5">
                      {vb.propertyName} • {vb.phone}
                    </p>
                    <p className="text-[11px] text-[#94A3B8] mt-0.5">
                      Date: {vb.preferredDate} • Move-in: {vb.moveInMonth}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      vb.status === 'Onboarded'
                        ? 'bg-[#34D399]/15 text-[#34D399]'
                        : vb.status === 'Confirmed'
                        ? 'bg-sky-500/15 text-sky-300'
                        : vb.status === 'Cancelled'
                        ? 'bg-[#F87171]/15 text-[#F87171]'
                        : 'bg-[#E2B45C]/15 text-[#E2B45C]'
                    }`}
                  >
                    {vb.status}
                  </span>
                </div>

                {vb.status !== 'Onboarded' && vb.status !== 'Cancelled' && (
                  <div className="flex flex-wrap gap-2 pt-2 border-t border-white/5">
                    {vb.status === 'Pending' && (
                      <button
                        type="button"
                        onClick={() => updateBookingStatus(vb.id, 'Confirmed')}
                        className="rounded-full border border-sky-400/40 bg-sky-500/10 px-3 py-1.5 text-[11px] font-bold text-sky-300 hover:bg-sky-500/20 cursor-pointer"
                      >
                        Confirm Visit
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => openOnboardModal(vb)}
                      className="inline-flex items-center gap-1 rounded-full bg-[#34D399] px-3 py-1.5 text-[11px] font-bold text-[#0B1120] hover:bg-[#28b885] cursor-pointer"
                    >
                      <UserCheck className="h-3.5 w-3.5" />
                      Approve &amp; Add as Tenant
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Main Split: Generate Bill + Rent Ledger | Publish Notice + Maintenance Tickets */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: Generate Bill & Rent Ledger */}
        <div className="lg:col-span-7 space-y-6">
          <div className="glass-card rounded-2xl p-6 space-y-4">
            <h3 className="text-lg font-bold text-[#F5F0E6]">
              Generate Monthly Rent &amp; Electricity Bill
            </h3>
            {activeTenancies.length === 0 ? (
              <p className="text-xs text-[#94A3B8] rounded-xl border border-white/10 bg-[#0B1120]/50 p-4">
                No active tenants yet. Approve a student booking above to assign a room and generate bills.
              </p>
            ) : (
              <form
                onSubmit={handleIssueBill}
                className="grid grid-cols-1 sm:grid-cols-2 gap-4"
              >
                <div>
                  <label className="block text-xs font-semibold text-[#94A3B8] mb-1">
                    Select Active Tenant
                  </label>
                  <select
                    value={billTenancyId}
                    onChange={(e) => setBillTenancyId(e.target.value)}
                    className="w-full rounded-xl border border-[#E2B45C]/25 bg-[#0B1120] px-3 py-2.5 text-sm text-[#F5F0E6] focus:border-[#E2B45C] focus:outline-none"
                  >
                    {activeTenancies.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.studentName} — Room {t.roomNumber} (₹{t.monthlyRent}/mo)
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#94A3B8] mb-1">
                    Billing Month
                  </label>
                  <input
                    type="text"
                    value={billMonth}
                    onChange={(e) => setBillMonth(e.target.value)}
                    className="w-full rounded-xl border border-[#E2B45C]/25 bg-[#0B1120] px-3 py-2.5 text-sm text-[#F5F0E6] focus:border-[#E2B45C] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#94A3B8] mb-1">
                    Electricity Units (₹8/unit)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={elecUnits}
                    onChange={(e) => setElecUnits(Number(e.target.value))}
                    className="w-full rounded-xl border border-[#E2B45C]/25 bg-[#0B1120] px-3 py-2.5 text-sm text-[#F5F0E6] focus:border-[#E2B45C] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#94A3B8] mb-1">
                    Due Date
                  </label>
                  <input
                    type="text"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full rounded-xl border border-[#E2B45C]/25 bg-[#0B1120] px-3 py-2.5 text-sm text-[#F5F0E6] focus:border-[#E2B45C] focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2 flex items-center justify-between pt-2">
                  <p className="text-xs text-[#94A3B8]">
                    Total Invoice:{' '}
                    <strong className="text-[#E2B45C]">
                      ₹
                      {(
                        (activeTenancies.find((t) => t.id === billTenancyId)?.monthlyRent || 0) +
                        elecUnits * 8
                      ).toLocaleString('en-IN')}
                    </strong>
                  </p>
                  <button
                    type="submit"
                    disabled={issuingBill}
                    className="inline-flex items-center gap-2 rounded-full bg-[#E2B45C] px-5 py-2.5 text-xs font-bold text-[#0B1120] hover:bg-[#D4A143] disabled:opacity-60 cursor-pointer"
                  >
                    {issuingBill ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Send className="h-3.5 w-3.5" />
                    )}
                    Issue Bill
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Rent Ledger */}
          <div className="glass-card rounded-2xl p-6 space-y-4">
            <h3 className="text-lg font-bold text-[#F5F0E6]">Rent &amp; Payment Ledger</h3>
            {bills.length === 0 ? (
              <p className="text-xs text-[#94A3B8] text-center py-6">
                No bills issued yet.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-white/10 text-[#94A3B8]">
                      <th className="pb-2.5 font-semibold">Tenant</th>
                      <th className="pb-2.5 font-semibold">Month</th>
                      <th className="pb-2.5 font-semibold">Amount</th>
                      <th className="pb-2.5 font-semibold">UTR / Ref</th>
                      <th className="pb-2.5 font-semibold">Status</th>
                      <th className="pb-2.5 font-semibold text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {bills.map((bill) => (
                      <tr key={bill.id}>
                        <td className="py-3 font-medium text-[#F5F0E6]">
                          {bill.tenantName}
                          <span className="block text-[10px] text-[#94A3B8]">
                            Rm {bill.roomNumber}
                          </span>
                        </td>
                        <td className="py-3 text-[#94A3B8]">{bill.monthLabel}</td>
                        <td className="py-3 font-bold text-[#F5F0E6] tabular-nums">
                          ₹{bill.totalAmount.toLocaleString('en-IN')}
                        </td>
                        <td className="py-3 text-[#94A3B8] font-mono text-[11px]">
                          {bill.upiRef || '—'}
                        </td>
                        <td className="py-3">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                              bill.status === 'Paid'
                                ? 'bg-[#34D399]/15 text-[#34D399]'
                                : bill.status === 'Verifying'
                                ? 'bg-[#E2B45C]/15 text-[#E2B45C]'
                                : 'bg-[#F87171]/15 text-[#F87171]'
                            }`}
                          >
                            {bill.status}
                          </span>
                        </td>
                        <td className="py-3 text-right">
                          <button
                            type="button"
                            onClick={() => toggleBillStatus(bill.id)}
                            className="rounded-full border border-[#E2B45C]/30 px-3 py-1 text-[11px] font-semibold text-[#E2B45C] hover:bg-[#E2B45C]/15 cursor-pointer"
                          >
                            {bill.status === 'Paid' ? 'Mark Pending' : 'Confirm Paid'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Right: Publish Notice & Maintenance Tickets */}
        <div className="lg:col-span-5 space-y-6">
          <div className="glass-card rounded-2xl p-6 space-y-4">
            <h3 className="text-lg font-bold text-[#F5F0E6] flex items-center gap-2">
              <BellPlus className="h-5 w-5 text-[#E2B45C]" />
              Publish PG Notice
            </h3>
            {myProperties.length === 0 ? (
              <p className="text-xs text-[#94A3B8]">
                Add a PG property first to publish notices for its tenants.
              </p>
            ) : (
              <form onSubmit={handlePublishNotice} className="space-y-3">
                <select
                  value={noticePropertyId}
                  onChange={(e) => setNoticePropertyId(e.target.value)}
                  className="w-full rounded-xl border border-[#E2B45C]/25 bg-[#0B1120] px-3 py-2 text-sm text-[#F5F0E6] focus:border-[#E2B45C] focus:outline-none"
                >
                  {myProperties.map((pg) => (
                    <option key={pg.id} value={pg.id}>
                      {pg.name}
                    </option>
                  ))}
                </select>
                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="text"
                    required
                    value={noticeTitle}
                    onChange={(e) => setNoticeTitle(e.target.value)}
                    placeholder="Notice title..."
                    className="col-span-2 rounded-xl border border-[#E2B45C]/25 bg-[#0B1120] px-3 py-2 text-sm text-[#F5F0E6] focus:border-[#E2B45C] focus:outline-none"
                  />
                  <select
                    value={noticeCat}
                    onChange={(e) => setNoticeCat(e.target.value as NoticeCategory)}
                    className="rounded-xl border border-[#E2B45C]/25 bg-[#0B1120] px-2.5 py-2 text-xs text-[#F5F0E6] focus:border-[#E2B45C] focus:outline-none"
                  >
                    <option value="General">General</option>
                    <option value="Mess">Mess</option>
                    <option value="Maintenance">Maintenance</option>
                    <option value="Urgent">Urgent</option>
                  </select>
                </div>
                <textarea
                  rows={2}
                  required
                  value={noticeMsg}
                  onChange={(e) => setNoticeMsg(e.target.value)}
                  placeholder="Write announcement for your PG tenants..."
                  className="w-full rounded-xl border border-[#E2B45C]/25 bg-[#0B1120] px-3 py-2 text-sm text-[#F5F0E6] focus:border-[#E2B45C] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={publishingNotice}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#E2B45C] px-4 py-2.5 text-xs font-bold text-[#0B1120] hover:bg-[#D4A143] disabled:opacity-60 cursor-pointer"
                >
                  {publishingNotice ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <BellPlus className="h-3.5 w-3.5" />
                  )}
                  Publish Notice
                </button>
              </form>
            )}

            {notices.length > 0 && (
              <div className="pt-3 border-t border-white/10 space-y-2 max-h-48 overflow-y-auto">
                {notices.map((n) => (
                  <div
                    key={n.id}
                    className="rounded-lg border border-white/10 bg-[#0B1120]/60 p-2.5 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-[#F5F0E6]">{n.title}</span>
                      <span className="text-[10px] text-[#E2B45C]">{n.category}</span>
                    </div>
                    <p className="text-[11px] text-[#94A3B8] mt-1">{n.message}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Maintenance Tickets */}
          <div className="glass-card rounded-2xl p-6 space-y-4">
            <h3 className="text-lg font-bold text-[#F5F0E6] flex items-center gap-2">
              <Wrench className="h-5 w-5 text-[#E2B45C]" />
              Tenant Maintenance Tickets
            </h3>
            {tickets.length === 0 ? (
              <p className="text-xs text-[#94A3B8] text-center py-4">
                No maintenance tickets raised yet.
              </p>
            ) : (
              <div className="space-y-3 max-h-80 overflow-y-auto">
                {tickets.map((t) => (
                  <div
                    key={t.id}
                    className="rounded-xl border border-white/10 bg-[#0B1120]/70 p-3.5 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-bold text-[#F5F0E6]">
                        Rm {t.roomNumber} ({t.tenantName}) — {t.subject}
                      </p>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          t.status === 'Resolved'
                            ? 'bg-[#34D399]/15 text-[#34D399]'
                            : 'bg-[#F87171]/15 text-[#F87171]'
                        }`}
                      >
                        {t.status}
                      </span>
                    </div>
                    {t.description && (
                      <p className="text-[11px] text-[#94A3B8]">{t.description}</p>
                    )}
                    {t.status !== 'Resolved' && (
                      <button
                        type="button"
                        onClick={() => resolveTicket(t.id, 'Resolved')}
                        className="inline-flex items-center gap-1 rounded-full bg-[#34D399]/15 border border-[#34D399]/40 px-3 py-1 text-[11px] font-bold text-[#34D399] hover:bg-[#34D399]/25 cursor-pointer"
                      >
                        <CheckCircle2 className="h-3 w-3" />
                        Mark Resolved
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Approve & Add as Tenant Modal */}
      {onboardingBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="glass-card w-full max-w-md rounded-2xl p-6 relative space-y-4">
            <button
              onClick={() => setOnboardingBooking(null)}
              className="absolute right-4 top-4 text-[#94A3B8] hover:text-[#F5F0E6] cursor-pointer"
              aria-label="Close modal"
            >
              <X className="h-5 w-5" />
            </button>

            <div>
              <span className="text-xs font-bold text-[#34D399]">Onboard Student Tenant</span>
              <h3 className="text-lg font-bold text-[#F5F0E6] mt-0.5">
                Assign Room to {onboardingBooking.studentName}
              </h3>
              <p className="text-xs text-[#94A3B8]">{onboardingBooking.propertyName}</p>
            </div>

            <form onSubmit={handleOnboardSubmit} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#94A3B8] mb-1">
                    Room Number *
                  </label>
                  <input
                    type="text"
                    required
                    value={onboardForm.roomNumber}
                    onChange={(e) =>
                      setOnboardForm({ ...onboardForm, roomNumber: e.target.value })
                    }
                    placeholder="e.g., 204"
                    className="w-full rounded-xl border border-[#E2B45C]/25 bg-[#0B1120] px-3 py-2 text-sm text-[#F5F0E6] focus:border-[#E2B45C] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#94A3B8] mb-1">
                    Room Type
                  </label>
                  <select
                    value={onboardForm.roomType}
                    onChange={(e) =>
                      setOnboardForm({ ...onboardForm, roomType: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#E2B45C]/25 bg-[#0B1120] px-3 py-2 text-sm text-[#F5F0E6] focus:border-[#E2B45C] focus:outline-none"
                  >
                    <option value="AC">AC</option>
                    <option value="Non-AC">Non-AC</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#94A3B8] mb-1">
                    Monthly Rent (₹) *
                  </label>
                  <input
                    type="number"
                    required
                    min={1000}
                    value={onboardForm.monthlyRent}
                    onChange={(e) =>
                      setOnboardForm({ ...onboardForm, monthlyRent: Number(e.target.value) })
                    }
                    className="w-full rounded-xl border border-[#E2B45C]/25 bg-[#0B1120] px-3 py-2 text-sm text-[#F5F0E6] focus:border-[#E2B45C] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#94A3B8] mb-1">
                    Security Deposit (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={onboardForm.securityDeposit}
                    onChange={(e) =>
                      setOnboardForm({
                        ...onboardForm,
                        securityDeposit: Number(e.target.value),
                      })
                    }
                    className="w-full rounded-xl border border-[#E2B45C]/25 bg-[#0B1120] px-3 py-2 text-sm text-[#F5F0E6] focus:border-[#E2B45C] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#94A3B8] mb-1">
                  Move-in Date *
                </label>
                <input
                  type="date"
                  required
                  value={onboardForm.moveInDate}
                  onChange={(e) =>
                    setOnboardForm({ ...onboardForm, moveInDate: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#E2B45C]/25 bg-[#0B1120] px-3 py-2 text-sm text-[#F5F0E6] focus:border-[#E2B45C] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={onboardSubmitting}
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#34D399] px-5 py-2.5 text-sm font-bold text-[#0B1120] hover:bg-[#28b885] disabled:opacity-60 cursor-pointer"
              >
                {onboardSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Onboarding...
                  </>
                ) : (
                  <>
                    <UserCheck className="h-4 w-4" />
                    Confirm &amp; Add Tenant
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
