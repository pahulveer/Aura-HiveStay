import React, { useState } from 'react';
import {
  Building2,
  Users,
  IndianRupee,
  Clock,
  Send,
  BellPlus,
  MessageCircle,
  CheckCircle2,
  ShieldCheck,
  Leaf,
  Wrench,
  Camera,
  Upload,
  Star,
  Trash2,
} from 'lucide-react';
import { useAuraHive } from '../../context/AuraHiveContext';
import type { NoticeCategory, PgPhotoTag } from '../../types';

const PHOTO_TAGS: PgPhotoTag[] = [
  'AC Room',
  'Non-AC Room',
  'Mess / Dining',
  'Common Area',
  'Building Exterior',
];

function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        const maxWidth = 1000;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.75));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

export const HostPortalTab: React.FC = () => {
  const {
    pgListings,
    addPgPhoto,
    setPgCoverPhoto,
    deletePgPhoto,
    tenants,
    bills,
    tickets,
    toggleBillStatus,
    issueNewBill,
    publishNotice,
    resolveTicket,
    addToast,
  } = useAuraHive();

  const emeraldPg = pgListings.find((pg) => pg.id === 'pg-emerald-hive') || pgListings[0];
  const [photoTag, setPhotoTag] = useState<PgPhotoTag>('AC Room');
  const [photoCaption, setPhotoCaption] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const handlePhotoFiles = async (files: FileList | null) => {
    if (!files || files.length === 0 || !emeraldPg) return;
    setIsUploading(true);
    try {
      for (const file of Array.from(files)) {
        if (!['image/jpeg', 'image/jpg', 'image/png', 'image/webp'].includes(file.type)) {
          addToast('Unsupported File', `${file.name} must be JPG, PNG, or WebP.`, 'warning');
          continue;
        }
        const compressedUrl = await compressImageToDataUrl(file);
        addPgPhoto(emeraldPg.id, {
          url: compressedUrl,
          tag: photoTag,
          caption: photoCaption,
        });
      }
      setPhotoCaption('');
    } catch {
      addToast('Upload Failed', 'Could not process image. Try another photo.', 'warning');
    } finally {
      setIsUploading(false);
    }
  };

  // KPI calculations: base ₹1,16,500 from earlier beds + live Paid bills from Nov 2026 = ₹1,42,000 initially
  const totalBeds = 24;
  const occupiedBeds = 21;
  const occupancyPct = ((occupiedBeds / totalBeds) * 100).toFixed(1);

  const novPaidSum = bills
    .filter((b) => b.monthLabel === 'Nov 2026' && b.status === 'Paid')
    .reduce((sum, b) => sum + b.totalAmount, 0);
  const extraPaidSum = bills
    .filter((b) => !['Nov 2026', 'Oct 2026', 'Sep 2026', 'Aug 2026'].includes(b.monthLabel) && b.status === 'Paid')
    .reduce((sum, b) => sum + b.totalAmount, 0);

  const collectedRent = 116500 + novPaidSum + extraPaidSum;
  const pendingRent = bills
    .filter((b) => b.status === 'Pending')
    .reduce((sum, b) => sum + b.totalAmount, 0);

  // Issue New Bill Form State
  const [billForm, setBillForm] = useState({
    tenantId: tenants[0].id,
    monthLabel: 'Dec 2026',
    baseRent: 8000,
    electricityUnits: 65,
    dueDate: '5th Jan 2027',
  });

  // Post Notice Form State
  const [noticeForm, setNoticeForm] = useState({
    title: '',
    category: 'General' as NoticeCategory,
    message: '',
  });

  const computedElectricityAmount = billForm.electricityUnits * 8;
  const computedTotal = billForm.baseRent + computedElectricityAmount;

  const handleIssueBill = (e: React.FormEvent) => {
    e.preventDefault();
    issueNewBill({
      tenantId: billForm.tenantId,
      monthLabel: billForm.monthLabel,
      baseRent: billForm.baseRent,
      electricityUnits: billForm.electricityUnits,
      electricityAmount: computedElectricityAmount,
      messAndWifi: 0,
      dueDate: billForm.dueDate,
    });
  };

  const handlePublishNotice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noticeForm.title.trim() || !noticeForm.message.trim()) return;
    publishNotice(noticeForm);
    setNoticeForm({ title: '', category: 'General', message: '' });
  };

  const handleSendReminder = (tenantName: string, amount: number) => {
    addToast(
      'WhatsApp Reminder Sent',
      `Payment reminder for ₹${amount.toLocaleString('en-IN')} sent to ${tenantName}.`,
      'info'
    );
  };

  // Show latest bill per tenant in the 6-tenant roster
  const rosterRows = tenants.map((tenant) => {
    const latestBill = bills.find((b) => b.tenantId === tenant.id);
    return { tenant, latestBill };
  });

  return (
    <div className="space-y-8">
      {/* Owner & Property Profile */}
      <div className="glass-card rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#34D399] text-[#0B1120] font-extrabold text-xl">
            RK
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-extrabold text-[#F5F0E6]">
                Rajesh Kumar{' '}
                <span className="text-sm font-semibold text-[#E2B45C]">
                  (Verified Aura Hive Host)
                </span>
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-[#94A3B8] mt-0.5">
              Emerald Hive Residency, Law Gate, Jalandhar
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#34D399]/15 border border-[#34D399]/35 px-3.5 py-1.5 text-xs font-bold text-[#34D399]">
            <ShieldCheck className="h-4 w-4" />
            Safety Score: 9.2/10
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E2B45C]/15 border border-[#E2B45C]/35 px-3.5 py-1.5 text-xs font-bold text-[#E2B45C]">
            <Leaf className="h-4 w-4" />
            Green Hive Badge: Active
          </span>
        </div>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          {
            icon: Building2,
            label: 'Total Beds',
            value: `${totalBeds}`,
            sub: 'Emerald Hive Residency',
            color: 'text-[#F5F0E6]',
          },
          {
            icon: Users,
            label: 'Occupied',
            value: `${occupiedBeds} / ${occupancyPct}%`,
            sub: 'High semester demand',
            color: 'text-[#34D399]',
          },
          {
            icon: IndianRupee,
            label: 'Rent Collected This Month',
            value: `₹${collectedRent.toLocaleString('en-IN')}`,
            sub: 'UPI & Host Ledger',
            color: 'text-[#34D399]',
          },
          {
            icon: Clock,
            label: 'Pending Dues',
            value: `₹${pendingRent.toLocaleString('en-IN')}`,
            sub: 'Synced with Tenant Portal',
            color: pendingRent > 0 ? 'text-[#F87171]' : 'text-[#34D399]',
          },
        ].map((kpi) => (
          <div key={kpi.label} className="glass-card rounded-2xl p-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-[#94A3B8]">{kpi.label}</span>
              <kpi.icon className="h-4 w-4 text-[#E2B45C]" />
            </div>
            <p className={`text-2xl sm:text-3xl font-extrabold tabular-nums ${kpi.color}`}>
              {kpi.value}
            </p>
            <p className="text-[11px] text-[#94A3B8] mt-1">{kpi.sub}</p>
          </div>
        ))}
      </div>

      {/* Tenant Roster & Rent Tracker Table */}
      <div className="glass-card rounded-2xl p-6">
        <div className="mb-5">
          <h3 className="text-lg font-bold text-[#F5F0E6]">Tenant Roster &amp; Rent Tracker</h3>
          <p className="text-xs text-[#94A3B8]">
            Clicking &ldquo;Mark Paid&rdquo; updates the Student / Tenant Dashboard immediately.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-white/10 text-[#94A3B8]">
                <th className="pb-3 font-semibold">Tenant</th>
                <th className="pb-3 font-semibold">Room &amp; Type</th>
                <th className="pb-3 font-semibold">Latest Bill</th>
                <th className="pb-3 font-semibold">Status</th>
                <th className="pb-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {rosterRows.map(({ tenant, latestBill }) => (
                <tr key={tenant.id}>
                  <td className="py-3.5">
                    <p className="font-bold text-[#F5F0E6]">{tenant.name}</p>
                    <p className="text-[11px] text-[#94A3B8]">{tenant.email}</p>
                  </td>
                  <td className="py-3.5">
                    <p className="font-semibold text-[#F5F0E6]">{tenant.roomNumber}</p>
                    <p className="text-[11px] text-[#94A3B8]">{tenant.roomType}</p>
                  </td>
                  <td className="py-3.5 font-bold text-[#F5F0E6] tabular-nums">
                    {latestBill ? (
                      <>
                        ₹{latestBill.totalAmount.toLocaleString('en-IN')}
                        <span className="block text-[10px] font-normal text-[#94A3B8]">
                          {latestBill.monthLabel}
                        </span>
                      </>
                    ) : (
                      '—'
                    )}
                  </td>
                  <td className="py-3.5">
                    {latestBill && (
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          latestBill.status === 'Paid'
                            ? 'bg-[#34D399]/15 text-[#34D399]'
                            : 'bg-[#F87171]/15 text-[#F87171]'
                        }`}
                      >
                        {latestBill.status}
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 text-right space-x-2 whitespace-nowrap">
                    {latestBill && (
                      <>
                        <button
                          onClick={() => toggleBillStatus(latestBill.id)}
                          className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold transition-colors cursor-pointer ${
                            latestBill.status === 'Paid'
                              ? 'border border-white/15 text-[#94A3B8] hover:text-[#F5F0E6]'
                              : 'bg-[#34D399] text-[#0B1120] hover:opacity-90'
                          }`}
                        >
                          <CheckCircle2 className="h-3 w-3" />
                          {latestBill.status === 'Paid' ? 'Mark Pending' : 'Mark Paid'}
                        </button>
                        {latestBill.status === 'Pending' && (
                          <button
                            onClick={() =>
                              handleSendReminder(tenant.name, latestBill.totalAmount)
                            }
                            className="inline-flex items-center gap-1 rounded-full border border-[#34D399]/40 bg-[#34D399]/10 px-3 py-1 text-xs font-semibold text-[#34D399] hover:bg-[#34D399]/20 cursor-pointer"
                          >
                            <MessageCircle className="h-3 w-3" />
                            Send Reminder
                          </button>
                        )}
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Live Sync Forms: Issue New Bill + Publish Notice */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Issue New Bill Form */}
        <div className="glass-card-subtle rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <IndianRupee className="h-5 w-5 text-[#E2B45C]" />
            <div>
              <h3 className="text-base font-bold text-[#F5F0E6]">Issue New Bill (Live Sync)</h3>
              <p className="text-xs text-[#94A3B8]">
                Immediately adds the bill to the Student / Tenant Dashboard
              </p>
            </div>
          </div>

          <form onSubmit={handleIssueBill} className="space-y-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#94A3B8] mb-1">
                  Select Tenant
                </label>
                <select
                  value={billForm.tenantId}
                  onChange={(e) => setBillForm({ ...billForm, tenantId: e.target.value })}
                  className="w-full rounded-xl border border-[#E2B45C]/25 bg-[#0B1120] px-3 py-2 text-sm text-[#F5F0E6] focus:border-[#E2B45C] focus:outline-none"
                >
                  {tenants.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} - {t.roomNumber}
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
                  required
                  value={billForm.monthLabel}
                  onChange={(e) => setBillForm({ ...billForm, monthLabel: e.target.value })}
                  className="w-full rounded-xl border border-[#E2B45C]/25 bg-[#0B1120] px-3 py-2 text-sm text-[#F5F0E6] focus:border-[#E2B45C] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#94A3B8] mb-1">
                  Base Rent (₹)
                </label>
                <input
                  type="number"
                  required
                  min={1000}
                  value={billForm.baseRent}
                  onChange={(e) => setBillForm({ ...billForm, baseRent: Number(e.target.value) })}
                  className="w-full rounded-xl border border-[#E2B45C]/25 bg-[#0B1120] px-3 py-2 text-sm text-[#F5F0E6] tabular-nums focus:border-[#E2B45C] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#94A3B8] mb-1">
                  Electricity Units (@ ₹8)
                </label>
                <input
                  type="number"
                  required
                  min={0}
                  value={billForm.electricityUnits}
                  onChange={(e) =>
                    setBillForm({ ...billForm, electricityUnits: Number(e.target.value) })
                  }
                  className="w-full rounded-xl border border-[#E2B45C]/25 bg-[#0B1120] px-3 py-2 text-sm text-[#F5F0E6] tabular-nums focus:border-[#E2B45C] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#94A3B8] mb-1">
                  Due Date
                </label>
                <input
                  type="text"
                  required
                  value={billForm.dueDate}
                  onChange={(e) => setBillForm({ ...billForm, dueDate: e.target.value })}
                  className="w-full rounded-xl border border-[#E2B45C]/25 bg-[#0B1120] px-3 py-2 text-sm text-[#F5F0E6] focus:border-[#E2B45C] focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#E2B45C] px-5 py-2.5 text-sm font-bold text-[#0B1120] hover:bg-[#D4A143] transition-colors cursor-pointer"
            >
              <Send className="h-4 w-4" />
              Generate &amp; Send Bill (₹{computedTotal.toLocaleString('en-IN')})
            </button>
          </form>
        </div>

        {/* Publish Notice Form */}
        <div className="glass-card-subtle rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <BellPlus className="h-5 w-5 text-[#E2B45C]" />
            <div>
              <h3 className="text-base font-bold text-[#F5F0E6]">Publish Notice (Live Sync)</h3>
              <p className="text-xs text-[#94A3B8]">
                Pushes directly to the top of the Tenant Notice Board
              </p>
            </div>
          </div>

          <form onSubmit={handlePublishNotice} className="space-y-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#94A3B8] mb-1">
                  Notice Title *
                </label>
                <input
                  type="text"
                  required
                  value={noticeForm.title}
                  onChange={(e) => setNoticeForm({ ...noticeForm, title: e.target.value })}
                  placeholder="e.g., Water Tank Cleaning Tomorrow"
                  className="w-full rounded-xl border border-[#E2B45C]/25 bg-[#0B1120] px-3 py-2 text-sm text-[#F5F0E6] focus:border-[#E2B45C] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#94A3B8] mb-1">
                  Priority Tag
                </label>
                <select
                  value={noticeForm.category}
                  onChange={(e) =>
                    setNoticeForm({ ...noticeForm, category: e.target.value as NoticeCategory })
                  }
                  className="w-full rounded-xl border border-[#E2B45C]/25 bg-[#0B1120] px-3 py-2 text-sm text-[#F5F0E6] focus:border-[#E2B45C] focus:outline-none"
                >
                  <option value="General">General</option>
                  <option value="Urgent">Urgent</option>
                  <option value="Maintenance">Maintenance</option>
                  <option value="Mess">Mess</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#94A3B8] mb-1">
                Message *
              </label>
              <textarea
                rows={3}
                required
                value={noticeForm.message}
                onChange={(e) => setNoticeForm({ ...noticeForm, message: e.target.value })}
                placeholder="Write notice details for all residents..."
                className="w-full rounded-xl border border-[#E2B45C]/25 bg-[#0B1120] px-3 py-2 text-sm text-[#F5F0E6] focus:border-[#E2B45C] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#34D399] px-5 py-2.5 text-sm font-bold text-[#0B1120] hover:opacity-90 transition-opacity cursor-pointer"
            >
              <BellPlus className="h-4 w-4" />
              Publish Notice
            </button>
          </form>
        </div>
      </div>

      {/* Maintenance Queue */}
      <div className="glass-card rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Wrench className="h-5 w-5 text-[#E2B45C]" />
            <div>
              <h3 className="text-lg font-bold text-[#F5F0E6]">Maintenance Queue</h3>
              <p className="text-xs text-[#94A3B8]">
                Resolving a ticket updates its status on the Tenant Dashboard immediately.
              </p>
            </div>
          </div>
          <span className="text-xs font-bold text-[#E2B45C]">
            {tickets.filter((t) => t.status !== 'Resolved').length} Open
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {tickets.map((ticket) => (
            <div
              key={ticket.id}
              className="rounded-xl border border-white/10 bg-[#0B1120]/70 p-4 flex items-start justify-between gap-4"
            >
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-[#E2B45C]">{ticket.roomNumber}</span>
                  <span className="text-[11px] text-[#94A3B8]">• {ticket.tenantName}</span>
                  <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] text-[#F5F0E6]">
                    {ticket.category}
                  </span>
                </div>
                <p className="text-sm font-bold text-[#F5F0E6]">{ticket.subject}</p>
                <p className="text-xs text-[#94A3B8]">{ticket.description}</p>
              </div>

              {ticket.status === 'Resolved' ? (
                <span className="shrink-0 rounded-full bg-[#34D399]/15 px-3 py-1 text-xs font-bold text-[#34D399]">
                  Resolved
                </span>
              ) : (
                <button
                  onClick={() => resolveTicket(ticket.id)}
                  className="shrink-0 rounded-full bg-[#34D399] px-3.5 py-1.5 text-xs font-bold text-[#0B1120] hover:opacity-90 transition-opacity cursor-pointer"
                >
                  Mark Resolved
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Property Photos & Gallery (Live Sync to Public Browse Stays) */}
      {emeraldPg && (
        <div className="glass-card rounded-2xl p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Camera className="h-5 w-5 text-[#E2B45C]" />
              <div>
                <h3 className="text-lg font-bold text-[#F5F0E6]">
                  Property Photos &amp; Gallery — {emeraldPg.name}
                </h3>
                <p className="text-xs text-[#94A3B8]">
                  Uploaded photos automatically sync to the public Browse Stays card &amp; gallery.
                </p>
              </div>
            </div>
            <span className="text-xs font-bold text-[#34D399]">
              {emeraldPg.photos.length} Live Photos
            </span>
          </div>

          {/* Upload Controls + Drag & Drop Zone */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            <div className="lg:col-span-5 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#94A3B8] mb-1">
                  Room / Area Tag
                </label>
                <select
                  value={photoTag}
                  onChange={(e) => setPhotoTag(e.target.value as PgPhotoTag)}
                  className="w-full rounded-xl border border-[#E2B45C]/25 bg-[#0B1120] px-3 py-2.5 text-sm text-[#F5F0E6] focus:border-[#E2B45C] focus:outline-none"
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
                  Short Caption (Optional)
                </label>
                <input
                  type="text"
                  value={photoCaption}
                  onChange={(e) => setPhotoCaption(e.target.value)}
                  placeholder="e.g., Newly painted Room 204 study desk"
                  className="w-full rounded-xl border border-[#E2B45C]/25 bg-[#0B1120] px-3.5 py-2.5 text-sm text-[#F5F0E6] focus:border-[#E2B45C] focus:outline-none"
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
                void handlePhotoFiles(e.dataTransfer.files);
              }}
              className={`lg:col-span-7 flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 text-center transition-colors cursor-pointer ${
                isDragging
                  ? 'border-[#E2B45C] bg-[#E2B45C]/10'
                  : 'border-[#E2B45C]/30 bg-[#0B1120]/60 hover:border-[#E2B45C]/60'
              }`}
            >
              <Upload className="h-7 w-7 text-[#E2B45C] mb-2" />
              <p className="text-sm font-bold text-[#F5F0E6]">
                {isUploading
                  ? 'Compressing & syncing photo...'
                  : 'Drag & drop PG photos here, or click to browse'}
              </p>
              <p className="text-xs text-[#94A3B8] mt-1">
                Accepts .jpg, .jpeg, .png, .webp (auto-compressed for instant sync)
              </p>
              <input
                type="file"
                accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                multiple
                onChange={(e) => void handlePhotoFiles(e.target.files)}
                className="hidden"
              />
            </label>
          </div>

          {/* Warden Gallery Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {emeraldPg.photos.map((photo) => (
              <div
                key={photo.id}
                className={`rounded-xl overflow-hidden border bg-[#0B1120]/80 flex flex-col ${
                  photo.isCover ? 'border-[#E2B45C]' : 'border-white/10'
                }`}
              >
                <div className="relative h-36">
                  <img
                    src={photo.url}
                    alt={photo.caption || photo.tag}
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute top-2 left-2 rounded-full bg-[#0B1120]/85 px-2.5 py-0.5 text-[10px] font-bold text-[#E2B45C]">
                    {photo.tag}
                  </span>
                  {photo.isCover && (
                    <span className="absolute top-2 right-2 rounded-full bg-[#E2B45C] px-2 py-0.5 text-[10px] font-bold text-[#0B1120]">
                      Cover
                    </span>
                  )}
                </div>

                <div className="p-3 flex-1 flex flex-col justify-between gap-2.5">
                  <p className="text-xs text-[#F5F0E6] line-clamp-2">
                    {photo.caption || photo.tag}
                  </p>
                  <div className="flex items-center justify-between gap-2 pt-1 border-t border-white/5">
                    {photo.isCover ? (
                      <span className="text-[11px] font-bold text-[#34D399]">Active Cover</span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setPgCoverPhoto(emeraldPg.id, photo.id)}
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-[#E2B45C] hover:underline cursor-pointer"
                      >
                        <Star className="h-3 w-3" />
                        Set as Cover
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => deletePgPhoto(emeraldPg.id, photo.id)}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#F87171] hover:underline cursor-pointer"
                      title="Delete photo"
                    >
                      <Trash2 className="h-3 w-3" />
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
