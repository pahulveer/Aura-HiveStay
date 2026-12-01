import React, { useState, useMemo } from 'react';
import {
  Search,
  MapPin,
  ShieldCheck,
  Leaf,
  Calendar,
  X,
  CheckCircle2,
  SlidersHorizontal,
  Camera,
  ChevronLeft,
  ChevronRight,
  Building2,
  Loader2,
} from 'lucide-react';
import type { PgGender, PgListing, PgLocation, RoomType } from '../../types';
import { useAuraHive } from '../../context/AuraHiveContext';

const LOCATIONS: ('All' | PgLocation)[] = ['All', 'Law Gate', 'Phagwara', 'Chaheru', 'Jalandhar Cantt'];
const GENDERS: ('All' | PgGender)[] = ['All', 'Boys', 'Girls', 'Co-ed'];
const ROOM_TYPES: ('All' | RoomType)[] = ['All', 'AC', 'Non-AC'];

export const BrowsePgsTab: React.FC = () => {
  const { pgListings, propertiesLoading, session, openLoginModal, bookVisit, addToast } =
    useAuraHive();

  const [searchQuery, setSearchQuery] = useState('');
  const [locationFilter, setLocationFilter] = useState<'All' | PgLocation>('All');
  const [genderFilter, setGenderFilter] = useState<'All' | PgGender>('All');
  const [roomTypeFilter, setRoomTypeFilter] = useState<'All' | RoomType>('All');
  const [maxRent, setMaxRent] = useState(15000);

  // Property Detail Modal state
  const [detailPgId, setDetailPgId] = useState<string | null>(null);
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);

  // Book Visit / Request Room Modal state
  const [bookingPg, setBookingPg] = useState<PgListing | null>(null);
  const [bookingType, setBookingType] = useState<'visit' | 'rent_request'>('visit');
  const [submittingBooking, setSubmittingBooking] = useState(false);
  const [visitForm, setVisitForm] = useState({
    studentName: '',
    phone: '',
    preferredDate: '',
    moveInMonth: 'December 2026',
  });

  const detailPg = useMemo(
    () => pgListings.find((pg) => pg.id === detailPgId) || null,
    [pgListings, detailPgId]
  );

  const filteredPgs = useMemo(() => {
    return pgListings.filter((pg) => {
      const matchesSearch =
        pg.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        pg.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
        pg.amenities.some((a) => a.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchesLocation = locationFilter === 'All' || pg.location === locationFilter;
      const matchesGender = genderFilter === 'All' || pg.gender === genderFilter;
      const matchesRoomType = roomTypeFilter === 'All' || pg.roomTypes.includes(roomTypeFilter);
      const matchesRent = pg.monthlyRent <= maxRent;
      return matchesSearch && matchesLocation && matchesGender && matchesRoomType && matchesRent;
    });
  }, [pgListings, searchQuery, locationFilter, genderFilter, roomTypeFilter, maxRent]);

  const openDetailModal = (pg: PgListing) => {
    setDetailPgId(pg.id);
    setActivePhotoIdx(0);
  };

  const handleOpenBooking = (pg: PgListing, type: 'visit' | 'rent_request' = 'visit') => {
    if (!session) {
      addToast('Sign In Required', 'Please sign in as a student to book a visit or request a room.', 'info');
      openLoginModal('student');
      return;
    }
    if (session.role !== 'student') {
      addToast(
        'Student Account Required',
        'You are signed in as a PG Owner. Sign in with a Student account to book visits.',
        'warning'
      );
      return;
    }
    setBookingType(type);
    setVisitForm({
      studentName: session.name || '',
      phone: session.phone || '',
      preferredDate: new Date().toISOString().split('T')[0],
      moveInMonth: 'December 2026',
    });
    setBookingPg(pg);
  };

  const handleBookVisit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingPg) return;
    setSubmittingBooking(true);
    const ok = await bookVisit({
      propertyId: bookingPg.id,
      studentName: visitForm.studentName,
      phone: visitForm.phone,
      preferredDate: visitForm.preferredDate,
      moveInMonth: visitForm.moveInMonth,
      bookingType,
    });
    setSubmittingBooking(false);
    if (ok) {
      setBookingPg(null);
    }
  };

  return (
    <div className="space-y-8">
      {/* Search & Filter Bar */}
      <div className="glass-card rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#94A3B8]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search PG name, Law Gate, Wi-Fi, Mess..."
              className="w-full rounded-xl border border-[#E2B45C]/25 bg-[#0B1120]/80 pl-10 pr-4 py-2.5 text-sm text-[#F5F0E6] placeholder-[#94A3B8]/60 focus:border-[#E2B45C] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 lg:w-[520px]">
            <select
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value as 'All' | PgLocation)}
              className="rounded-xl border border-[#E2B45C]/25 bg-[#0B1120]/80 px-3.5 py-2.5 text-sm text-[#F5F0E6] focus:border-[#E2B45C] focus:outline-none"
              aria-label="Filter by location"
            >
              {LOCATIONS.map((loc) => (
                <option key={loc} value={loc}>
                  {loc === 'All' ? 'All Locations' : loc}
                </option>
              ))}
            </select>

            <select
              value={genderFilter}
              onChange={(e) => setGenderFilter(e.target.value as 'All' | PgGender)}
              className="rounded-xl border border-[#E2B45C]/25 bg-[#0B1120]/80 px-3.5 py-2.5 text-sm text-[#F5F0E6] focus:border-[#E2B45C] focus:outline-none"
              aria-label="Filter by gender"
            >
              {GENDERS.map((g) => (
                <option key={g} value={g}>
                  {g === 'All' ? 'All Genders' : g}
                </option>
              ))}
            </select>

            <select
              value={roomTypeFilter}
              onChange={(e) => setRoomTypeFilter(e.target.value as 'All' | RoomType)}
              className="rounded-xl border border-[#E2B45C]/25 bg-[#0B1120]/80 px-3.5 py-2.5 text-sm text-[#F5F0E6] focus:border-[#E2B45C] focus:outline-none"
              aria-label="Filter by room type"
            >
              {ROOM_TYPES.map((rt) => (
                <option key={rt} value={rt}>
                  {rt === 'All' ? 'AC & Non-AC' : `${rt} Rooms`}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Max Rent Slider */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-t border-white/5">
          <div className="flex items-center gap-3 flex-1 max-w-md">
            <SlidersHorizontal className="h-4 w-4 text-[#E2B45C] shrink-0" />
            <span className="text-xs font-semibold text-[#94A3B8] whitespace-nowrap">
              Max Rent:
            </span>
            <input
              type="range"
              min={4000}
              max={15000}
              step={250}
              value={maxRent}
              onChange={(e) => setMaxRent(Number(e.target.value))}
              className="gold-slider flex-1"
            />
            <span className="text-sm font-bold text-[#E2B45C] tabular-nums w-20 text-right">
              ₹{maxRent.toLocaleString('en-IN')}
            </span>
          </div>

          <p className="text-xs text-[#94A3B8]">
            Showing <strong className="text-[#F5F0E6]">{filteredPgs.length}</strong> of{' '}
            {pgListings.length} verified PGs
          </p>
        </div>
      </div>

      {/* Loading Skeletons */}
      {propertiesLoading ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="glass-card rounded-2xl overflow-hidden animate-pulse space-y-4 pb-5"
            >
              <div className="h-48 w-full bg-[#1E293B]" />
              <div className="px-5 space-y-3">
                <div className="h-5 w-2/3 rounded bg-[#1E293B]" />
                <div className="h-3 w-1/2 rounded bg-[#1E293B]" />
                <div className="h-10 w-full rounded bg-[#1E293B]" />
              </div>
            </div>
          ))}
        </div>
      ) : pgListings.length === 0 ? (
        <div className="glass-card-subtle rounded-2xl p-12 text-center space-y-3">
          <Building2 className="h-10 w-10 text-[#E2B45C]/60 mx-auto" />
          <p className="text-lg font-bold text-[#F5F0E6]">No PG listings published yet</p>
          <p className="text-sm text-[#94A3B8] max-w-md mx-auto">
            PG Owners can sign in to the Owner Console to publish verified listings and upload room photos.
          </p>
          <button
            type="button"
            onClick={() => openLoginModal('owner')}
            className="rounded-full bg-[#E2B45C] px-5 py-2.5 text-xs font-bold text-[#0B1120] hover:bg-[#D4A143] transition-colors cursor-pointer"
          >
            List Your PG as Owner
          </button>
        </div>
      ) : filteredPgs.length === 0 ? (
        <div className="glass-card-subtle rounded-2xl p-10 text-center space-y-3">
          <p className="text-base font-bold text-[#F5F0E6]">No PGs match your current filters</p>
          <p className="text-sm text-[#94A3B8]">
            Try increasing your max rent slider or clearing location filters.
          </p>
          <button
            onClick={() => {
              setSearchQuery('');
              setLocationFilter('All');
              setGenderFilter('All');
              setRoomTypeFilter('All');
              setMaxRent(15000);
            }}
            className="rounded-full bg-[#E2B45C] px-5 py-2 text-xs font-bold text-[#0B1120] cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredPgs.map((pg) => {
            const coverPhoto = pg.photos.find((p) => p.isCover) || pg.photos[0];
            return (
              <div
                key={pg.id}
                className="glass-card glass-card-hover rounded-2xl overflow-hidden flex flex-col group"
              >
                {/* Cover Photo Header */}
                <button
                  type="button"
                  onClick={() => openDetailModal(pg)}
                  className="relative h-48 w-full overflow-hidden text-left cursor-pointer focus:outline-none bg-[#131C31]"
                >
                  {coverPhoto ? (
                    <img
                      src={coverPhoto.url}
                      alt={pg.name}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                  ) : (
                    <div className="h-full w-full flex flex-col items-center justify-center bg-gradient-to-br from-[#131C31] via-[#1B2744] to-[#0B1120] text-[#94A3B8]">
                      <Building2 className="h-10 w-10 text-[#E2B45C]/40 mb-1" />
                      <span className="text-[11px]">No photos uploaded yet</span>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B1120] via-[#0B1120]/30 to-transparent" />

                  <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#0B1120]/85 backdrop-blur-md border border-[#34D399]/40 px-2.5 py-1 text-[11px] font-bold text-[#34D399]">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      Safety {pg.safetyScore}/10
                    </span>
                    {pg.greenHiveBadge && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#0B1120]/85 backdrop-blur-md border border-[#34D399]/35 px-2.5 py-1 text-[11px] font-semibold text-[#34D399]">
                        <Leaf className="h-3 w-3" />
                        Green Hive
                      </span>
                    )}
                  </div>

                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
                    <span className="rounded-full bg-[#0B1120]/85 border border-[#E2B45C]/35 px-2.5 py-0.5 text-[11px] font-semibold text-[#E2B45C]">
                      {pg.gender} • {pg.roomTypes.join(' / ')}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#0B1120]/85 px-2.5 py-0.5 text-[11px] font-semibold text-[#F5F0E6]">
                      <Camera className="h-3 w-3 text-[#E2B45C]" />
                      {pg.photos.length} Photos
                    </span>
                  </div>
                </button>

                {/* Card Body */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div onClick={() => openDetailModal(pg)} className="space-y-2.5 cursor-pointer">
                    <div>
                      <h3 className="text-lg font-bold text-[#F5F0E6] group-hover:text-[#E2B45C] transition-colors">
                        {pg.name}
                      </h3>
                      <p className="text-xs text-[#94A3B8] flex items-center gap-1 mt-0.5">
                        <MapPin className="h-3 w-3 text-[#E2B45C]" />
                        {pg.location} • {pg.commuteMinutes} min to LPU
                      </p>
                    </div>

                    <p className="text-xs text-[#94A3B8] leading-relaxed line-clamp-2">
                      {pg.description || 'Verified student accommodation with transparent billing.'}
                    </p>

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {pg.amenities.slice(0, 4).map((amenity) => (
                        <span
                          key={amenity}
                          className="rounded-lg border border-white/10 bg-[#0B1120]/60 px-2 py-0.5 text-[11px] text-[#F5F0E6]/85"
                        >
                          {amenity}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-white/10 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-[11px] text-[#94A3B8]">Starting at</p>
                      <p className="text-xl font-extrabold text-[#E2B45C] tabular-nums">
                        ₹{pg.monthlyRent.toLocaleString('en-IN')}
                        <span className="text-xs font-medium text-[#94A3B8]">/mo</span>
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openDetailModal(pg)}
                        className="rounded-full border border-[#E2B45C]/35 px-3 py-2 text-xs font-semibold text-[#F5F0E6] hover:border-[#E2B45C] transition-colors cursor-pointer"
                      >
                        Details
                      </button>
                      <button
                        type="button"
                        onClick={() => handleOpenBooking(pg, 'visit')}
                        className="rounded-full bg-[#E2B45C] px-4 py-2 text-xs font-bold text-[#0B1120] hover:bg-[#D4A143] transition-colors cursor-pointer"
                      >
                        Book Free Visit
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Property Detail Modal */}
      {detailPg && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label={detailPg.name}
        >
          <div className="glass-card w-full max-w-3xl rounded-3xl overflow-hidden relative my-auto">
            <button
              onClick={() => setDetailPgId(null)}
              className="absolute right-4 top-4 z-20 rounded-full bg-[#0B1120]/80 p-2 text-[#F5F0E6] hover:bg-[#0B1120] border border-white/15 cursor-pointer"
              aria-label="Close property detail"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="relative h-64 sm:h-80 bg-[#0B1120]">
              {detailPg.photos.length > 0 ? (
                <img
                  src={detailPg.photos[activePhotoIdx]?.url || detailPg.photos[0].url}
                  alt={detailPg.photos[activePhotoIdx]?.caption || detailPg.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="h-full w-full flex flex-col items-center justify-center text-[#94A3B8]">
                  <Building2 className="h-12 w-12 text-[#E2B45C]/40 mb-2" />
                  <span className="text-xs">No photos uploaded yet</span>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B1120] via-transparent to-black/30" />

              {detailPg.photos.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setActivePhotoIdx((prev) =>
                        prev === 0 ? detailPg.photos.length - 1 : prev - 1
                      )
                    }
                    className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-[#0B1120]/80 p-2 text-[#F5F0E6] hover:bg-[#E2B45C] hover:text-[#0B1120] transition-colors cursor-pointer"
                    aria-label="Previous photo"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setActivePhotoIdx((prev) =>
                        prev === detailPg.photos.length - 1 ? 0 : prev + 1
                      )
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-[#0B1120]/80 p-2 text-[#F5F0E6] hover:bg-[#E2B45C] hover:text-[#0B1120] transition-colors cursor-pointer"
                    aria-label="Next photo"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}

              {detailPg.photos[activePhotoIdx] && (
                <div className="absolute bottom-3 left-4 right-4 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-[#E2B45C] px-3 py-0.5 text-[11px] font-bold text-[#0B1120]">
                      {detailPg.photos[activePhotoIdx].tag}
                    </span>
                    <span className="text-xs font-semibold text-[#F5F0E6] drop-shadow">
                      {detailPg.photos[activePhotoIdx].caption}
                    </span>
                  </div>
                  <span className="text-[11px] text-[#F5F0E6]/80 bg-[#0B1120]/70 px-2.5 py-0.5 rounded-full">
                    {activePhotoIdx + 1} / {detailPg.photos.length}
                  </span>
                </div>
              )}
            </div>

            {detailPg.photos.length > 1 && (
              <div className="flex gap-2 overflow-x-auto px-6 py-3 bg-[#080D1A] border-b border-white/10">
                {detailPg.photos.map((photo, idx) => (
                  <button
                    key={photo.id}
                    type="button"
                    onClick={() => setActivePhotoIdx(idx)}
                    className={`relative h-14 w-20 shrink-0 rounded-lg overflow-hidden border-2 transition-all cursor-pointer ${
                      idx === activePhotoIdx
                        ? 'border-[#E2B45C] scale-105'
                        : 'border-transparent opacity-65 hover:opacity-100'
                    }`}
                  >
                    <img src={photo.url} alt={photo.tag} className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}

            <div className="p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-2xl font-extrabold text-[#F5F0E6]">{detailPg.name}</h2>
                    <span className="rounded-full bg-[#34D399]/15 border border-[#34D399]/35 px-2.5 py-0.5 text-xs font-bold text-[#34D399]">
                      Safety {detailPg.safetyScore}/10
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-[#94A3B8] mt-1">
                    {detailPg.location} • {detailPg.distanceLabel} ({detailPg.commuteMinutes} min to LPU)
                  </p>
                </div>

                <div className="sm:text-right">
                  <p className="text-xs text-[#94A3B8]">Monthly Rent</p>
                  <p className="text-2xl font-extrabold text-[#E2B45C] tabular-nums">
                    ₹{detailPg.monthlyRent.toLocaleString('en-IN')}
                    <span className="text-xs font-normal text-[#94A3B8]">/mo</span>
                  </p>
                </div>
              </div>

              {detailPg.description && (
                <p className="text-xs sm:text-sm text-[#94A3B8] leading-relaxed">
                  {detailPg.description}
                </p>
              )}

              <div className="rounded-2xl border border-[#34D399]/25 bg-[#0B1120]/70 p-4 space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-[#34D399]">
                  4-Point Safety Audit Breakdown
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#F5F0E6]">
                  <p className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#34D399] shrink-0" />
                    {detailPg.safetyBreakdown.cctv}
                  </p>
                  <p className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#34D399] shrink-0" />
                    {detailPg.safetyBreakdown.access}
                  </p>
                  <p className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#34D399] shrink-0" />
                    {detailPg.safetyBreakdown.lighting}
                  </p>
                  <p className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#34D399] shrink-0" />
                    {detailPg.safetyBreakdown.hygiene}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#94A3B8] mb-2">
                  Verified Amenities
                </p>
                <div className="flex flex-wrap gap-2">
                  {detailPg.amenities.map((a) => (
                    <span
                      key={a}
                      className="rounded-xl border border-[#E2B45C]/25 bg-[#131C31] px-3 py-1 text-xs font-medium text-[#F5F0E6]"
                    >
                      {a}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-white/10">
                <span className="text-xs text-[#34D399] font-semibold">
                  {detailPg.roomsAvailable} rooms available • Zero brokerage
                </span>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const target = detailPg;
                      setDetailPgId(null);
                      handleOpenBooking(target, 'rent_request');
                    }}
                    className="inline-flex items-center gap-2 rounded-full border border-[#E2B45C]/40 px-5 py-2.5 text-sm font-bold text-[#E2B45C] hover:bg-[#E2B45C]/10 transition-colors cursor-pointer"
                  >
                    Request to Rent
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const target = detailPg;
                      setDetailPgId(null);
                      handleOpenBooking(target, 'visit');
                    }}
                    className="inline-flex items-center gap-2 rounded-full bg-[#E2B45C] px-6 py-2.5 text-sm font-bold text-[#0B1120] hover:bg-[#D4A143] transition-colors cursor-pointer"
                  >
                    <Calendar className="h-4 w-4" />
                    Book Free Visit
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Book Free Visit / Request Room Modal */}
      {bookingPg && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="glass-card w-full max-w-md rounded-2xl p-6 relative">
            <button
              onClick={() => setBookingPg(null)}
              className="absolute right-4 top-4 text-[#94A3B8] hover:text-[#F5F0E6] cursor-pointer"
              aria-label="Close modal"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="mb-5">
              <span className="inline-flex items-center gap-1 text-xs font-bold text-[#34D399]">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Zero Brokerage • Direct Owner Request
              </span>
              <h3 className="text-xl font-bold text-[#F5F0E6] mt-1">
                {bookingType === 'rent_request' ? 'Request to Rent' : 'Book Free Visit'} —{' '}
                {bookingPg.name}
              </h3>
              <p className="text-xs text-[#94A3B8] mt-0.5">
                {bookingPg.location} • ₹{bookingPg.monthlyRent.toLocaleString('en-IN')}/mo • Safety{' '}
                {bookingPg.safetyScore}/10
              </p>
            </div>

            <form onSubmit={handleBookVisit} className="space-y-4">
              <div className="grid grid-cols-2 gap-2 rounded-xl bg-[#0B1120] p-1 border border-[#E2B45C]/20">
                <button
                  type="button"
                  onClick={() => setBookingType('visit')}
                  className={`rounded-lg py-2 text-xs font-bold transition-colors cursor-pointer ${
                    bookingType === 'visit'
                      ? 'bg-[#E2B45C] text-[#0B1120]'
                      : 'text-[#94A3B8] hover:text-[#F5F0E6]'
                  }`}
                >
                  Book Free Visit
                </button>
                <button
                  type="button"
                  onClick={() => setBookingType('rent_request')}
                  className={`rounded-lg py-2 text-xs font-bold transition-colors cursor-pointer ${
                    bookingType === 'rent_request'
                      ? 'bg-[#E2B45C] text-[#0B1120]'
                      : 'text-[#94A3B8] hover:text-[#F5F0E6]'
                  }`}
                >
                  Request to Rent
                </button>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#94A3B8] mb-1">
                  Student / Parent Name *
                </label>
                <input
                  type="text"
                  required
                  value={visitForm.studentName}
                  onChange={(e) => setVisitForm({ ...visitForm, studentName: e.target.value })}
                  placeholder="Enter your name"
                  className="w-full rounded-xl border border-[#E2B45C]/25 bg-[#0B1120] px-3.5 py-2.5 text-sm text-[#F5F0E6] focus:border-[#E2B45C] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#94A3B8] mb-1">
                  WhatsApp Phone Number *
                </label>
                <input
                  type="tel"
                  required
                  value={visitForm.phone}
                  onChange={(e) => setVisitForm({ ...visitForm, phone: e.target.value })}
                  placeholder="+91 98765 43210"
                  className="w-full rounded-xl border border-[#E2B45C]/25 bg-[#0B1120] px-3.5 py-2.5 text-sm text-[#F5F0E6] focus:border-[#E2B45C] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#94A3B8] mb-1">
                    {bookingType === 'rent_request' ? 'Expected Move-in *' : 'Visit Date *'}
                  </label>
                  <input
                    type="date"
                    required
                    value={visitForm.preferredDate}
                    onChange={(e) => setVisitForm({ ...visitForm, preferredDate: e.target.value })}
                    className="w-full rounded-xl border border-[#E2B45C]/25 bg-[#0B1120] px-3 py-2.5 text-sm text-[#F5F0E6] focus:border-[#E2B45C] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#94A3B8] mb-1">
                    Move-in Month
                  </label>
                  <select
                    value={visitForm.moveInMonth}
                    onChange={(e) => setVisitForm({ ...visitForm, moveInMonth: e.target.value })}
                    className="w-full rounded-xl border border-[#E2B45C]/25 bg-[#0B1120] px-3 py-2.5 text-sm text-[#F5F0E6] focus:border-[#E2B45C] focus:outline-none"
                  >
                    <option>December 2026</option>
                    <option>January 2027</option>
                    <option>February 2027</option>
                    <option>July 2027</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                disabled={submittingBooking}
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#E2B45C] px-5 py-3 text-sm font-bold text-[#0B1120] hover:bg-[#D4A143] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {submittingBooking ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <Calendar className="h-4 w-4" />
                    {bookingType === 'rent_request' ? 'Send Room Request' : 'Confirm Free Visit'}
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
