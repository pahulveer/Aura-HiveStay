import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Receipt,
  Bell,
  Wrench,
  CheckCircle2,
  Clock,
  Smartphone,
  Printer,
  Download,
  X,
  ShieldCheck,
  Send,
  Phone,
  MapPin,
  Calendar,
  QrCode,
  Search,
  Building2,
  Loader2,
} from 'lucide-react';
import { useAuraHive } from '../../context/AuraHiveContext';
import type { MaintenanceTicket, RentBill } from '../../types';
import { BrandLogo } from '../BrandLogo';

export const StudentPortalTab: React.FC = () => {
  const {
    session,
    dataLoading,
    activeTenancy,
    bills,
    notices,
    tickets,
    bookings,
    payBillViaUpi,
    raiseTicket,
  } = useAuraHive();

  const [payingBill, setPayingBill] = useState<RentBill | null>(null);
  const [upiRef, setUpiRef] = useState('');
  const [submittingPayment, setSubmittingPayment] = useState(false);
  const [receiptBill, setReceiptBill] = useState<RentBill | null>(null);

  const [ticketCategory, setTicketCategory] =
    useState<MaintenanceTicket['category']>('Electrical');
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketDesc, setTicketDesc] = useState('');
  const [submittingTicket, setSubmittingTicket] = useState(false);

  const initials = (session?.name || 'AH')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleUpiSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payingBill || !upiRef.trim()) return;
    setSubmittingPayment(true);
    await payBillViaUpi(payingBill.id, upiRef);
    setSubmittingPayment(false);
    setUpiRef('');
    setPayingBill(null);
  };

  const handleTicketSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketSubject.trim()) return;
    setSubmittingTicket(true);
    const ok = await raiseTicket({
      category: ticketCategory,
      subject: ticketSubject,
      description: ticketDesc,
    });
    setSubmittingTicket(false);
    if (ok) {
      setTicketSubject('');
      setTicketDesc('');
    }
  };

  const handleDownloadReceipt = (bill: RentBill) => {
    if (!activeTenancy) return;
    const content = [
      'AURA HIVE STAY — DIGITAL RENT RECEIPT',
      '======================================',
      `UTR / Reference: ${bill.upiRef || bill.id}`,
      `Student: ${bill.tenantName}`,
      `Property: ${activeTenancy.propertyName}, ${activeTenancy.propertyLocation}`,
      `Room: ${bill.roomNumber} (${activeTenancy.roomType})`,
      `Billing Month: ${bill.monthLabel}`,
      `Base Rent: INR ${bill.baseRent}`,
      `Electricity (${bill.electricityUnits} units @ INR 8/unit): INR ${bill.electricityAmount}`,
      `Wi-Fi & Maintenance: INR ${bill.messAndWifi}`,
      `Total Amount: INR ${bill.totalAmount}`,
      `Status: ${bill.status}`,
      `Submitted Timestamp: ${bill.paidAt || 'N/A'}`,
      'Verified by Aura Hive Stay Digital Ledger',
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `AuraHive-Receipt-${bill.monthLabel.replace(/\s+/g, '-')}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const categoryBadgeColor = (cat: string) => {
    if (cat === 'Urgent') return 'bg-[#F87171]/15 text-[#F87171] border-[#F87171]/35';
    if (cat === 'Maintenance') return 'bg-[#E2B45C]/15 text-[#E2B45C] border-[#E2B45C]/35';
    if (cat === 'Mess') return 'bg-[#34D399]/15 text-[#34D399] border-[#34D399]/35';
    return 'bg-sky-500/15 text-sky-300 border-sky-400/35';
  };

  const ticketStatusColor = (status: MaintenanceTicket['status']) => {
    if (status === 'Resolved') return 'bg-[#34D399]/15 text-[#34D399]';
    if (status === 'In Progress') return 'bg-[#E2B45C]/15 text-[#E2B45C]';
    return 'bg-[#F87171]/15 text-[#F87171]';
  };

  if (dataLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-32 rounded-2xl bg-[#131C31]" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 h-64 rounded-2xl bg-[#131C31]" />
          <div className="lg:col-span-5 h-64 rounded-2xl bg-[#131C31]" />
        </div>
      </div>
    );
  }

  // Empty State: Student has no active tenancy yet
  if (!activeTenancy) {
    return (
      <div className="space-y-8">
        <div className="glass-card rounded-2xl p-8 text-center space-y-4">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#E2B45C]/15 border border-[#E2B45C]/35 text-[#E2B45C]">
            <Building2 className="h-8 w-8" />
          </div>
          <div className="space-y-1.5 max-w-lg mx-auto">
            <h2 className="text-xl font-extrabold text-[#F5F0E6]">
              Welcome, {session?.name || 'Student'}!
            </h2>
            <p className="text-sm text-[#94A3B8]">
              You don&apos;t have an active PG room assigned yet. Browse verified PGs near LPU and book a free visit or send a room request to get onboarded.
            </p>
          </div>
          <Link
            to="/stays"
            className="inline-flex items-center gap-2 rounded-full bg-[#E2B45C] px-6 py-3 text-sm font-bold text-[#0B1120] hover:bg-[#D4A143] transition-colors"
          >
            <Search className="h-4 w-4" />
            Browse Verified PGs
          </Link>
        </div>

        {/* Student's Visit Bookings & Room Requests */}
        <div className="glass-card rounded-2xl p-6 space-y-4">
          <h3 className="text-lg font-bold text-[#F5F0E6] flex items-center gap-2">
            <Calendar className="h-5 w-5 text-[#E2B45C]" />
            My Visit Bookings &amp; Room Requests
          </h3>

          {bookings.length === 0 ? (
            <p className="text-xs text-[#94A3B8] py-4">
              You haven&apos;t booked any PG visits yet. Visit &ldquo;Browse Stays&rdquo; to schedule a zero-brokerage tour.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {bookings.map((vb) => (
                <div
                  key={vb.id}
                  className="rounded-xl border border-white/10 bg-[#0B1120]/70 p-4 flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-sm font-bold text-[#F5F0E6]">{vb.propertyName}</p>
                    <p className="text-xs text-[#94A3B8] mt-0.5">
                      {vb.bookingType === 'rent_request' ? 'Room Request' : 'Free Visit'} •{' '}
                      {vb.preferredDate} • Move-in: {vb.moveInMonth}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                      vb.status === 'Confirmed' || vb.status === 'Onboarded'
                        ? 'bg-[#34D399]/15 text-[#34D399]'
                        : vb.status === 'Cancelled'
                        ? 'bg-[#F87171]/15 text-[#F87171]'
                        : 'bg-[#E2B45C]/15 text-[#E2B45C]'
                    }`}
                  >
                    {vb.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // Active Tenancy View
  const currentBill = bills[0];

  return (
    <div className="space-y-8">
      {/* Tenant Profile Card */}
      <div className="glass-card rounded-2xl p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start sm:items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#E2B45C] text-[#0B1120] font-extrabold text-xl">
              {initials}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-extrabold text-[#F5F0E6]">
                  {activeTenancy.studentName}
                </h2>
                <span className="rounded-full bg-[#34D399]/15 border border-[#34D399]/35 px-2.5 py-0.5 text-[11px] font-semibold text-[#34D399]">
                  Active Tenant
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#94A3B8] mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-[#E2B45C]" />
                  {activeTenancy.propertyName} ({activeTenancy.propertyLocation})
                </span>
                <span>•</span>
                <span className="text-[#F5F0E6] font-semibold">
                  Room {activeTenancy.roomNumber} ({activeTenancy.roomType})
                </span>
                <span>•</span>
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5 text-[#E2B45C]" />
                  Move-in: {activeTenancy.moveInDate}
                </span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-xl border border-white/10 bg-[#0B1120]/70 px-4 py-2.5 text-xs">
              <p className="text-[#94A3B8]">Warden ({activeTenancy.wardenName})</p>
              <p className="font-bold text-[#F5F0E6] flex items-center gap-1 mt-0.5">
                <Phone className="h-3 w-3 text-[#34D399]" />
                {activeTenancy.wardenPhone}
              </p>
            </div>
            <div className="rounded-xl border border-[#E2B45C]/30 bg-[#E2B45C]/10 px-4 py-2.5 text-xs">
              <p className="text-[#E2B45C]">Security Deposit</p>
              <p className="font-extrabold text-[#F5F0E6] mt-0.5">
                ₹{activeTenancy.securityDeposit.toLocaleString('en-IN')}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Rent & Bills (Left) + Notices & Tickets (Right) */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left 7 cols: Current Bill + Bill History */}
        <div className="lg:col-span-7 space-y-6">
          <div className="glass-card rounded-2xl p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Receipt className="h-5 w-5 text-[#E2B45C]" />
                <h3 className="text-lg font-bold text-[#F5F0E6]">Latest Rent Invoice</h3>
              </div>
              {currentBill && (
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                    currentBill.status === 'Paid'
                      ? 'bg-[#34D399]/15 text-[#34D399] border border-[#34D399]/35'
                      : currentBill.status === 'Verifying'
                      ? 'bg-[#E2B45C]/15 text-[#E2B45C] border border-[#E2B45C]/35'
                      : 'bg-[#F87171]/15 text-[#F87171] border border-[#F87171]/35'
                  }`}
                >
                  {currentBill.status === 'Paid' ? (
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  ) : (
                    <Clock className="h-3.5 w-3.5" />
                  )}
                  {currentBill.status}
                </span>
              )}
            </div>

            {!currentBill ? (
              <p className="text-xs text-[#94A3B8] py-4">
                No bills generated yet. Your PG Owner will issue your monthly invoice here.
              </p>
            ) : (
              <>
                <div className="rounded-xl border border-white/10 bg-[#0B1120]/70 p-4 space-y-2.5 text-sm">
                  <div className="flex justify-between text-[#94A3B8]">
                    <span>Billing Month</span>
                    <span className="font-semibold text-[#F5F0E6]">{currentBill.monthLabel}</span>
                  </div>
                  <div className="flex justify-between text-[#94A3B8]">
                    <span>Base Room Rent</span>
                    <span className="text-[#F5F0E6] tabular-nums">
                      ₹{currentBill.baseRent.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#94A3B8]">
                    <span>Electricity ({currentBill.electricityUnits} units)</span>
                    <span className="text-[#F5F0E6] tabular-nums">
                      ₹{currentBill.electricityAmount.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#94A3B8]">
                    <span>Wi-Fi &amp; Maintenance</span>
                    <span className="text-[#34D399] font-medium">
                      {currentBill.messAndWifi === 0
                        ? 'Included'
                        : `₹${currentBill.messAndWifi.toLocaleString('en-IN')}`}
                    </span>
                  </div>
                  <div className="pt-2.5 border-t border-white/10 flex justify-between items-center">
                    <div>
                      <span className="font-bold text-[#F5F0E6]">Total Payable</span>
                      <p className="text-[11px] text-[#94A3B8]">Due by {currentBill.dueDate}</p>
                    </div>
                    <span className="text-2xl font-extrabold text-[#E2B45C] tabular-nums">
                      ₹{currentBill.totalAmount.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>

                {currentBill.status === 'Pending' ? (
                  <button
                    onClick={() => setPayingBill(currentBill)}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#E2B45C] px-6 py-3.5 text-sm font-bold text-[#0B1120] shadow-[0_0_25px_rgba(226,180,92,0.3)] hover:bg-[#D4A143] transition-all cursor-pointer"
                  >
                    <Smartphone className="h-4 w-4" />
                    Submit Payment / UTR Ref
                  </button>
                ) : (
                  <div className="flex flex-wrap gap-3">
                    <button
                      onClick={() => setReceiptBill(currentBill)}
                      className="flex-1 inline-flex items-center justify-center gap-2 rounded-full border border-[#34D399]/40 bg-[#34D399]/10 px-4 py-2.5 text-xs font-bold text-[#34D399] hover:bg-[#34D399]/20 cursor-pointer"
                    >
                      <Receipt className="h-4 w-4" />
                      View Digital Receipt
                    </button>
                    <button
                      onClick={() => handleDownloadReceipt(currentBill)}
                      className="inline-flex items-center justify-center gap-2 rounded-full border border-[#E2B45C]/30 px-4 py-2.5 text-xs font-bold text-[#E2B45C] hover:border-[#E2B45C] cursor-pointer"
                    >
                      <Download className="h-4 w-4" />
                      Download
                    </button>
                  </div>
                )}
              </>
            )}
          </div>

          {/* All Bills Ledger */}
          <div className="glass-card rounded-2xl p-6 space-y-4">
            <h3 className="text-lg font-bold text-[#F5F0E6]">Rent &amp; Payment History</h3>
            {bills.length === 0 ? (
              <p className="text-xs text-[#94A3B8] py-4 text-center">No invoices found.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-white/10 text-[#94A3B8]">
                      <th className="pb-2.5 font-semibold">Month</th>
                      <th className="pb-2.5 font-semibold">Total</th>
                      <th className="pb-2.5 font-semibold">Status</th>
                      <th className="pb-2.5 font-semibold text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {bills.map((bill) => (
                      <tr key={bill.id}>
                        <td className="py-3 font-medium text-[#F5F0E6]">{bill.monthLabel}</td>
                        <td className="py-3 font-bold text-[#F5F0E6] tabular-nums">
                          ₹{bill.totalAmount.toLocaleString('en-IN')}
                        </td>
                        <td className="py-3">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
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
                          {bill.status === 'Pending' ? (
                            <button
                              onClick={() => setPayingBill(bill)}
                              className="text-xs font-bold text-[#E2B45C] hover:underline cursor-pointer"
                            >
                              Submit UTR
                            </button>
                          ) : (
                            <button
                              onClick={() => setReceiptBill(bill)}
                              className="text-xs font-semibold text-[#34D399] hover:underline cursor-pointer"
                            >
                              Receipt
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Right 5 cols: PG Notice Board & Maintenance Tickets */}
        <div className="lg:col-span-5 space-y-6">
          <div className="glass-card rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bell className="h-5 w-5 text-[#E2B45C]" />
                <h3 className="text-lg font-bold text-[#F5F0E6]">PG Notice Board</h3>
              </div>
              <span className="text-[11px] font-semibold text-[#34D399]">Live</span>
            </div>

            {notices.length === 0 ? (
              <p className="text-xs text-[#94A3B8] py-4 text-center">
                No notices posted by your PG Owner yet.
              </p>
            ) : (
              <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                {notices.map((notice) => (
                  <div
                    key={notice.id}
                    className="rounded-xl border border-white/10 bg-[#0B1120]/70 p-3.5 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${categoryBadgeColor(
                          notice.category
                        )}`}
                      >
                        {notice.category}
                      </span>
                      <span className="text-[10px] text-[#94A3B8]">
                        {new Date(notice.createdAt).toLocaleDateString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                        })}
                      </span>
                    </div>
                    <p className="text-sm font-bold text-[#F5F0E6]">{notice.title}</p>
                    <p className="text-xs text-[#94A3B8] leading-relaxed">{notice.message}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="glass-card rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Wrench className="h-5 w-5 text-[#E2B45C]" />
              <h3 className="text-lg font-bold text-[#F5F0E6]">Maintenance &amp; Support</h3>
            </div>

            <form onSubmit={handleTicketSubmit} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={ticketCategory}
                  onChange={(e) =>
                    setTicketCategory(e.target.value as MaintenanceTicket['category'])
                  }
                  className="rounded-xl border border-[#E2B45C]/25 bg-[#0B1120] px-3 py-2 text-xs text-[#F5F0E6] focus:border-[#E2B45C] focus:outline-none"
                >
                  <option value="Electrical">Electrical</option>
                  <option value="Plumbing">Plumbing</option>
                  <option value="Wi-Fi">Wi-Fi</option>
                  <option value="Cleaning">Cleaning</option>
                </select>
                <input
                  type="text"
                  required
                  value={ticketSubject}
                  onChange={(e) => setTicketSubject(e.target.value)}
                  placeholder="Issue subject..."
                  className="rounded-xl border border-[#E2B45C]/25 bg-[#0B1120] px-3 py-2 text-xs text-[#F5F0E6] focus:border-[#E2B45C] focus:outline-none"
                />
              </div>
              <textarea
                rows={2}
                value={ticketDesc}
                onChange={(e) => setTicketDesc(e.target.value)}
                placeholder="Describe the issue..."
                className="w-full rounded-xl border border-[#E2B45C]/25 bg-[#0B1120] px-3 py-2 text-xs text-[#F5F0E6] focus:border-[#E2B45C] focus:outline-none"
              />
              <button
                type="submit"
                disabled={submittingTicket}
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#E2B45C] px-4 py-2.5 text-xs font-bold text-[#0B1120] hover:bg-[#D4A143] disabled:opacity-60 cursor-pointer"
              >
                {submittingTicket ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Send className="h-3.5 w-3.5" />
                )}
                Raise Maintenance Ticket
              </button>
            </form>

            {tickets.length > 0 && (
              <div className="pt-2 border-t border-white/10 space-y-2 max-h-48 overflow-y-auto">
                {tickets.map((t) => (
                  <div
                    key={t.id}
                    className="flex items-center justify-between gap-2 rounded-lg bg-[#0B1120]/60 px-3 py-2 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-[#F5F0E6]">{t.subject}</p>
                      <p className="text-[10px] text-[#94A3B8]">{t.category}</p>
                    </div>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${ticketStatusColor(
                        t.status
                      )}`}
                    >
                      {t.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Submit Payment / UTR Modal */}
      {payingBill && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="glass-card w-full max-w-md rounded-2xl p-6 relative space-y-5">
            <button
              onClick={() => setPayingBill(null)}
              className="absolute right-4 top-4 text-[#94A3B8] hover:text-[#F5F0E6] cursor-pointer"
              aria-label="Close modal"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="text-center space-y-1">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#E2B45C]/15 text-[#E2B45C]">
                <QrCode className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold text-[#F5F0E6]">Submit Payment / UTR Ref</h3>
              <p className="text-xs text-[#94A3B8]">
                {payingBill.monthLabel} • {activeTenancy.propertyName}
              </p>
              <p className="text-3xl font-extrabold text-[#E2B45C] pt-1">
                ₹{payingBill.totalAmount.toLocaleString('en-IN')}
              </p>
            </div>

            <form onSubmit={handleUpiSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#94A3B8] mb-1">
                  UPI Transaction ID / UTR Reference *
                </label>
                <input
                  type="text"
                  required
                  value={upiRef}
                  onChange={(e) => setUpiRef(e.target.value)}
                  placeholder="e.g., UTR432198765432 or GPay Ref"
                  className="w-full rounded-xl border border-[#E2B45C]/30 bg-[#0B1120] px-3.5 py-2.5 text-sm text-[#F5F0E6] focus:border-[#E2B45C] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submittingPayment}
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#34D399] px-5 py-3 text-sm font-bold text-[#0B1120] hover:bg-[#28b885] disabled:opacity-60 cursor-pointer"
              >
                {submittingPayment ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <ShieldCheck className="h-4 w-4" />
                )}
                Submit Payment Reference
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Printable Digital Receipt Modal */}
      {receiptBill && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="glass-card w-full max-w-md rounded-2xl p-6 relative space-y-5">
            <button
              onClick={() => setReceiptBill(null)}
              className="absolute right-4 top-4 text-[#94A3B8] hover:text-[#F5F0E6] print:hidden cursor-pointer"
              aria-label="Close modal"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <BrandLogo size="sm" />
              <span className="rounded-full bg-[#34D399]/15 border border-[#34D399]/35 px-2.5 py-0.5 text-[11px] font-bold text-[#34D399]">
                {receiptBill.status === 'Paid' ? 'PAID RECEIPT' : 'SUBMITTED FOR VERIFICATION'}
              </span>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-[#94A3B8]">UTR / Reference</span>
                <span className="font-mono font-bold text-[#E2B45C]">
                  {receiptBill.upiRef || receiptBill.id}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#94A3B8]">Student</span>
                <span className="font-semibold text-[#F5F0E6]">{receiptBill.tenantName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#94A3B8]">PG &amp; Room</span>
                <span className="font-semibold text-[#F5F0E6]">
                  {activeTenancy.propertyName} • Rm {receiptBill.roomNumber}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#94A3B8]">Billing Month</span>
                <span className="font-semibold text-[#F5F0E6]">{receiptBill.monthLabel}</span>
              </div>
              <div className="pt-2 border-t border-white/10 flex justify-between text-sm font-extrabold">
                <span className="text-[#F5F0E6]">Total Amount</span>
                <span className="text-[#34D399]">
                  ₹{receiptBill.totalAmount.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <div className="flex gap-3 print:hidden">
              <button
                onClick={() => window.print()}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-full border border-[#E2B45C]/40 px-4 py-2.5 text-xs font-bold text-[#E2B45C] cursor-pointer"
              >
                <Printer className="h-4 w-4" />
                Print
              </button>
              <button
                onClick={() => handleDownloadReceipt(receiptBill)}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-[#E2B45C] px-4 py-2.5 text-xs font-bold text-[#0B1120] cursor-pointer"
              >
                <Download className="h-4 w-4" />
                Download
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
