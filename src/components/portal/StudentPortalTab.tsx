import React, { useState } from 'react';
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
} from 'lucide-react';
import { useAuraHive } from '../../context/AuraHiveContext';
import type { MaintenanceTicket, RentBill } from '../../types';
import { BrandLogo } from '../BrandLogo';

export const StudentPortalTab: React.FC = () => {
  const { activeStudent, bills, notices, tickets, payBillViaUpi, raiseTicket } = useAuraHive();

  const studentBills = bills.filter((b) => b.tenantId === activeStudent.id);
  const currentBill = studentBills[0];
  const studentTickets = tickets.filter((t) => t.tenantId === activeStudent.id);

  // Modals
  const [payingBill, setPayingBill] = useState<RentBill | null>(null);
  const [upiId, setUpiId] = useState('aarav.sharma@okicici');
  const [receiptBill, setReceiptBill] = useState<RentBill | null>(null);

  // Maintenance ticket form
  const [ticketCategory, setTicketCategory] =
    useState<MaintenanceTicket['category']>('Electrical');
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketDesc, setTicketDesc] = useState('');

  const handleUpiSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!payingBill) return;
    payBillViaUpi(payingBill.id, upiId);
    setPayingBill(null);
  };

  const handleTicketSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketSubject.trim()) return;
    raiseTicket({
      category: ticketCategory,
      subject: ticketSubject,
      description: ticketDesc,
    });
    setTicketSubject('');
    setTicketDesc('');
  };

  const handleDownloadReceipt = (bill: RentBill) => {
    const content = [
      'AURA HIVE STAY — DIGITAL RENT RECEIPT',
      '======================================',
      `Transaction ID: ${bill.upiRef || bill.id}`,
      `Student: ${bill.tenantName} (${activeStudent.course})`,
      `Property: ${activeStudent.pgName}, ${activeStudent.location}`,
      `Room: ${bill.roomNumber} (${activeStudent.roomType})`,
      `Billing Month: ${bill.monthLabel}`,
      `Base Rent: INR ${bill.baseRent}`,
      `Electricity (${bill.electricityUnits} units @ INR 8/unit): INR ${bill.electricityAmount}`,
      `Wi-Fi & Maintenance: INR ${bill.messAndWifi} (Included)`,
      `Total Paid: INR ${bill.totalAmount}`,
      `Status: ${bill.status}`,
      `Paid Timestamp: ${bill.paidAt || 'N/A'}`,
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

  return (
    <div className="space-y-8">
      {/* Tenant Profile Card */}
      <div className="glass-card rounded-2xl p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start sm:items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#E2B45C] text-[#0B1120] font-extrabold text-xl">
              AS
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-extrabold text-[#F5F0E6]">
                  {activeStudent.name}{' '}
                  <span className="text-sm font-semibold text-[#E2B45C]">
                    ({activeStudent.course})
                  </span>
                </h2>
                <span className="rounded-full bg-[#34D399]/15 border border-[#34D399]/35 px-2.5 py-0.5 text-[11px] font-semibold text-[#34D399]">
                  Verified Tenant
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#94A3B8] flex items-center gap-1.5 mt-1">
                <MapPin className="h-3.5 w-3.5 text-[#E2B45C]" />
                {activeStudent.pgName}, {activeStudent.location} (10 min to LPU)
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="rounded-xl bg-[#0B1120]/70 border border-white/10 p-3">
              <p className="text-[#94A3B8]">Room &amp; Plan</p>
              <p className="font-bold text-[#F5F0E6] mt-0.5">
                {activeStudent.roomNumber} ({activeStudent.roomType})
              </p>
              <p className="text-[#E2B45C] font-semibold tabular-nums">
                ₹{activeStudent.monthlyRent.toLocaleString('en-IN')}/mo
              </p>
            </div>

            <div className="rounded-xl bg-[#0B1120]/70 border border-white/10 p-3">
              <p className="text-[#94A3B8] flex items-center gap-1">
                <Calendar className="h-3 w-3 text-[#E2B45C]" /> Move-in Date
              </p>
              <p className="font-bold text-[#F5F0E6] mt-1">{activeStudent.moveInDate}</p>
            </div>

            <div className="rounded-xl bg-[#0B1120]/70 border border-white/10 p-3">
              <p className="text-[#94A3B8]">Security Deposit</p>
              <p className="font-bold text-[#34D399] tabular-nums mt-0.5">
                ₹{activeStudent.securityDeposit.toLocaleString('en-IN')}
              </p>
              <p className="text-[10px] text-[#34D399]">Verified &amp; Held</p>
            </div>

            <div className="rounded-xl bg-[#0B1120]/70 border border-white/10 p-3">
              <p className="text-[#94A3B8] flex items-center gap-1">
                <Phone className="h-3 w-3 text-[#E2B45C]" /> Warden Contact
              </p>
              <p className="font-bold text-[#F5F0E6] mt-0.5">{activeStudent.wardenName}</p>
              <p className="text-[11px] text-[#94A3B8] tabular-nums">{activeStudent.wardenPhone}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left Column: Current Bill + Payment History */}
        <div className="lg:col-span-7 space-y-6">
          {/* Current Month Itemized Bill */}
          {currentBill && (
            <div className="glass-card rounded-2xl p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <Receipt className="h-5 w-5 text-[#E2B45C]" />
                  <div>
                    <h3 className="text-base font-bold text-[#F5F0E6]">
                      Current Bill ({currentBill.monthLabel})
                    </h3>
                    <p className="text-xs text-[#94A3B8]">Due: {currentBill.dueDate}</p>
                  </div>
                </div>

                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold border ${
                    currentBill.status === 'Paid'
                      ? 'bg-[#34D399]/15 text-[#34D399] border-[#34D399]/35'
                      : 'bg-[#F87171]/15 text-[#F87171] border-[#F87171]/35'
                  }`}
                >
                  {currentBill.status === 'Paid' ? (
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  ) : (
                    <Clock className="h-3.5 w-3.5" />
                  )}
                  {currentBill.status}
                </span>
              </div>

              <div className="rounded-xl bg-[#0B1120]/70 border border-white/10 p-4 space-y-2.5 text-sm">
                <div className="flex justify-between">
                  <span className="text-[#94A3B8]">Base Rent</span>
                  <span className="font-semibold text-[#F5F0E6] tabular-nums">
                    ₹{currentBill.baseRent.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#94A3B8]">
                    Electricity ({currentBill.electricityUnits} units @ ₹8/unit)
                  </span>
                  <span className="font-semibold text-[#F5F0E6] tabular-nums">
                    ₹{currentBill.electricityAmount.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#94A3B8]">Wi-Fi &amp; Maintenance</span>
                  <span className="font-semibold text-[#34D399] tabular-nums">
                    {currentBill.messAndWifi === 0
                      ? '₹0 (Included)'
                      : `₹${currentBill.messAndWifi.toLocaleString('en-IN')}`}
                  </span>
                </div>
                <div className="flex justify-between pt-2.5 border-t border-white/10 text-base font-extrabold">
                  <span className="text-[#F5F0E6]">Total Payable</span>
                  <span className="text-[#E2B45C] tabular-nums">
                    ₹{currentBill.totalAmount.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                {currentBill.status === 'Pending' ? (
                  <button
                    onClick={() => setPayingBill(currentBill)}
                    className="inline-flex items-center gap-2 rounded-full bg-[#E2B45C] px-6 py-2.5 text-sm font-bold text-[#0B1120] hover:bg-[#D4A143] transition-colors cursor-pointer"
                  >
                    <Smartphone className="h-4 w-4" />
                    Pay via UPI
                  </button>
                ) : (
                  <button
                    onClick={() => setReceiptBill(currentBill)}
                    className="inline-flex items-center gap-2 rounded-full bg-[#34D399]/15 border border-[#34D399]/40 px-5 py-2.5 text-sm font-bold text-[#34D399] hover:bg-[#34D399]/25 transition-colors cursor-pointer"
                  >
                    <Receipt className="h-4 w-4" />
                    Digital Rent Receipt
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Payment History Table */}
          <div className="glass-card-subtle rounded-2xl p-6">
            <h3 className="text-base font-bold text-[#F5F0E6] mb-4">Payment History</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-white/10 text-[#94A3B8]">
                    <th className="pb-3 font-semibold">Month</th>
                    <th className="pb-3 font-semibold">Amount</th>
                    <th className="pb-3 font-semibold">Status</th>
                    <th className="pb-3 font-semibold text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {studentBills.map((bill) => (
                    <tr key={bill.id}>
                      <td className="py-3 font-medium text-[#F5F0E6]">{bill.monthLabel}</td>
                      <td className="py-3 font-bold text-[#F5F0E6] tabular-nums">
                        ₹{bill.totalAmount.toLocaleString('en-IN')}
                      </td>
                      <td className="py-3">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            bill.status === 'Paid'
                              ? 'bg-[#34D399]/15 text-[#34D399]'
                              : 'bg-[#F87171]/15 text-[#F87171]'
                          }`}
                        >
                          {bill.status === 'Paid' ? 'Paid via UPI' : 'Pending'}
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        {bill.status === 'Pending' ? (
                          <button
                            onClick={() => setPayingBill(bill)}
                            className="text-xs font-bold text-[#E2B45C] hover:underline cursor-pointer"
                          >
                            Pay via UPI
                          </button>
                        ) : (
                          <button
                            onClick={() => setReceiptBill(bill)}
                            className="text-xs font-semibold text-[#34D399] hover:underline cursor-pointer"
                          >
                            Digital Receipt
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Column: Live Notice Board + Maintenance Requests */}
        <div className="lg:col-span-5 space-y-6">
          {/* Live Notice Board */}
          <div className="glass-card rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bell className="h-5 w-5 text-[#E2B45C]" />
                <h3 className="text-base font-bold text-[#F5F0E6]">Live Notice Board</h3>
              </div>
              <span className="text-[11px] text-[#34D399] font-semibold">
                {notices.length} Active
              </span>
            </div>

            <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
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
                    <span className="text-[11px] text-[#94A3B8]">{notice.createdAt}</span>
                  </div>
                  <p className="text-sm font-bold text-[#F5F0E6]">{notice.title}</p>
                  <p className="text-xs text-[#94A3B8] leading-relaxed">{notice.message}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Maintenance Requests */}
          <div className="glass-card-subtle rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Wrench className="h-5 w-5 text-[#E2B45C]" />
              <h3 className="text-base font-bold text-[#F5F0E6]">Maintenance Requests</h3>
            </div>

            <form onSubmit={handleTicketSubmit} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
                  placeholder="Issue title (e.g., AC filter)"
                  className="rounded-xl border border-[#E2B45C]/25 bg-[#0B1120] px-3 py-2 text-xs text-[#F5F0E6] focus:border-[#E2B45C] focus:outline-none"
                />
              </div>
              <textarea
                rows={2}
                required
                value={ticketDesc}
                onChange={(e) => setTicketDesc(e.target.value)}
                placeholder="Describe the issue in Room 204..."
                className="w-full rounded-xl border border-[#E2B45C]/25 bg-[#0B1120] px-3 py-2 text-xs text-[#F5F0E6] focus:border-[#E2B45C] focus:outline-none"
              />
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-full bg-[#E2B45C] px-4 py-2 text-xs font-bold text-[#0B1120] hover:bg-[#D4A143] transition-colors cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" />
                Submit Request
              </button>
            </form>

            {studentTickets.length > 0 && (
              <div className="pt-3 border-t border-white/10 space-y-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#94A3B8]">
                  Your Tickets ({studentTickets.length})
                </p>
                {studentTickets.map((t) => (
                  <div
                    key={t.id}
                    className="rounded-xl bg-[#0B1120]/60 border border-white/10 p-3 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#F5F0E6] truncate">{t.subject}</p>
                      <p className="text-[11px] text-[#94A3B8]">
                        {t.category} • {t.createdAt}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${ticketStatusColor(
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

      {/* Mock UPI QR / ID Payment Modal */}
      {payingBill && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="glass-card w-full max-w-md rounded-2xl p-6 relative">
            <button
              onClick={() => setPayingBill(null)}
              className="absolute right-4 top-4 text-[#94A3B8] hover:text-[#F5F0E6]"
              aria-label="Close UPI modal"
            >
              <X className="h-5 w-5" />
            </button>

            <h3 className="text-lg font-bold text-[#F5F0E6]">Pay Rent via UPI</h3>
            <p className="text-xs text-[#94A3B8] mt-1">
              {payingBill.monthLabel} • {payingBill.roomNumber} ({activeStudent.pgName})
            </p>

            <div className="my-4 rounded-xl bg-[#0B1120] border border-[#E2B45C]/25 p-4 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs text-[#94A3B8]">Amount Payable</p>
                <p className="text-3xl font-extrabold text-[#E2B45C] tabular-nums mt-0.5">
                  ₹{payingBill.totalAmount.toLocaleString('en-IN')}
                </p>
                <p className="text-[11px] text-[#34D399] mt-1">Zero Convenience Fee</p>
              </div>
              <div className="flex h-20 w-20 shrink-0 flex-col items-center justify-center rounded-xl bg-[#F5F0E6] text-[#0B1120] p-2">
                <QrCode className="h-12 w-12" />
                <span className="text-[9px] font-bold uppercase tracking-wider mt-0.5">
                  UPI QR
                </span>
              </div>
            </div>

            <form onSubmit={handleUpiSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#94A3B8] mb-1">
                  Enter UPI ID (GPay / PhonePe / Paytm)
                </label>
                <input
                  type="text"
                  required
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  className="w-full rounded-xl border border-[#E2B45C]/25 bg-[#0B1120] px-3.5 py-2.5 text-sm text-[#F5F0E6] focus:border-[#E2B45C] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#34D399] px-5 py-3 text-sm font-bold text-[#0B1120] hover:opacity-90 transition-opacity cursor-pointer"
              >
                <ShieldCheck className="h-4 w-4" />
                Confirm &amp; Pay ₹{payingBill.totalAmount.toLocaleString('en-IN')}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Printable Digital Rent Receipt Modal */}
      {receiptBill && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div
            id="digital-receipt-print"
            className="glass-card w-full max-w-md rounded-2xl p-6 relative"
          >
            <button
              onClick={() => setReceiptBill(null)}
              className="absolute right-4 top-4 text-[#94A3B8] hover:text-[#F5F0E6] print:hidden"
              aria-label="Close receipt modal"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-4">
              <BrandLogo size="sm" />
              <span className="rounded-full bg-[#34D399]/15 border border-[#34D399]/35 px-3 py-1 text-xs font-bold text-[#34D399]">
                PAID RECEIPT
              </span>
            </div>

            <div className="space-y-2.5 text-xs sm:text-sm">
              <div className="flex justify-between">
                <span className="text-[#94A3B8]">Tenant</span>
                <span className="font-semibold text-[#F5F0E6]">{receiptBill.tenantName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#94A3B8]">Property &amp; Room</span>
                <span className="font-semibold text-[#F5F0E6]">
                  {receiptBill.roomNumber}, {activeStudent.pgName}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#94A3B8]">Billing Month</span>
                <span className="font-semibold text-[#F5F0E6]">{receiptBill.monthLabel}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#94A3B8]">Base Rent</span>
                <span className="tabular-nums text-[#F5F0E6]">₹{receiptBill.baseRent.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#94A3B8]">Electricity ({receiptBill.electricityUnits}u @ ₹8)</span>
                <span className="tabular-nums text-[#F5F0E6]">₹{receiptBill.electricityAmount.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#94A3B8]">Wi-Fi &amp; Maintenance</span>
                <span className="tabular-nums text-[#34D399]">
                  {receiptBill.messAndWifi === 0
                    ? '₹0 (Included)'
                    : `₹${receiptBill.messAndWifi.toLocaleString('en-IN')}`}
                </span>
              </div>
              <div className="flex justify-between pt-2.5 border-t border-white/10 text-base font-extrabold">
                <span className="text-[#F5F0E6]">Total Paid</span>
                <span className="text-[#34D399] tabular-nums">
                  ₹{receiptBill.totalAmount.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="pt-2 text-[11px] text-[#94A3B8]">
                <p>Transaction ID: {receiptBill.upiRef}</p>
                <p>Paid on: {receiptBill.paidAt}</p>
              </div>
            </div>

            <div className="mt-6 flex gap-3 print:hidden">
              <button
                onClick={() => window.print()}
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full border border-[#E2B45C]/40 px-4 py-2.5 text-xs font-bold text-[#F5F0E6] hover:border-[#E2B45C] cursor-pointer"
              >
                <Printer className="h-3.5 w-3.5" />
                Print
              </button>
              <button
                onClick={() => handleDownloadReceipt(receiptBill)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full bg-[#E2B45C] px-4 py-2.5 text-xs font-bold text-[#0B1120] hover:bg-[#D4A143] cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                Download
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
