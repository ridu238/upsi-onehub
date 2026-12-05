import React, { useState, useMemo } from 'react';
import {
  Search,
  Calendar,
  Clock,
  Users,
  Eye,
  XCircle,
  X,
  FileText,
  CalendarPlus,
  AlertTriangle,
  MapPin,
  ExternalLink,
} from 'lucide-react';
import { getFacilityMapUrl } from '../data/seedData';
import StatusBadge from '../components/StatusBadge';

const STATUS_TABS = ['All', 'Pending', 'Approved', 'Rejected', 'Cancelled'];

export default function MyBookingsPage({
  bookings,
  facilities = [],
  onCancelBooking,
  onNavigate,
}) {
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [confirmCancelBooking, setConfirmCancelBooking] = useState(null);

  const facilityMap = useMemo(() => {
    const map = {};
    for (const f of facilities) {
      map[f.id] = f;
    }
    return map;
  }, [facilities]);

  const sortedBookings = useMemo(() => {
    return [...bookings].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }, [bookings]);

  const statusCounts = useMemo(() => {
    const counts = { All: bookings.length, Pending: 0, Approved: 0, Rejected: 0, Cancelled: 0 };
    for (const b of bookings) {
      if (counts[b.status] !== undefined) counts[b.status] += 1;
    }
    return counts;
  }, [bookings]);

  const filteredBookings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return sortedBookings.filter((booking) => {
      const matchesStatus = statusFilter === 'All' || booking.status === statusFilter;
      const matchesSearch =
        !q ||
        booking.id.toLowerCase().includes(q) ||
        booking.facilityName.toLowerCase().includes(q) ||
        booking.applicantName.toLowerCase().includes(q) ||
        booking.purpose.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [sortedBookings, statusFilter, searchQuery]);

  const handleConfirmCancel = () => {
    if (!confirmCancelBooking) return;
    onCancelBooking(confirmCancelBooking.id);
    if (selectedBooking?.id === confirmCancelBooking.id) {
      setSelectedBooking({ ...confirmCancelBooking, status: 'Cancelled' });
    }
    setConfirmCancelBooking(null);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 animate-fade-slide-up">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
            Reservation Tracker
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-[#0B1B3A]">
            My Bookings
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Track real-time approval statuses, inspect booking IDs, or cancel pending requests.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('book')}
          className="inline-flex items-center gap-2 self-start rounded-xl bg-[#1D4ED8] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#1E40AF]"
        >
          <CalendarPlus className="h-4 w-4" />
          <span>New Booking</span>
        </button>
      </div>

      {/* Filters & Search */}
      <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {STATUS_TABS.map((tab) => {
            const active = statusFilter === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
                  active
                    ? 'bg-[#0B1B3A] text-white shadow-xs'
                    : 'border border-slate-200 bg-white text-slate-600 hover:border-blue-200 hover:text-[#1D4ED8]'
                }`}
              >
                <span>{tab}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                    active ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {statusCounts[tab] ?? 0}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-80">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search Booking ID or facility..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-[#0B1B3A] placeholder-slate-400 focus:border-[#1D4ED8] focus:outline-none"
          />
        </div>
      </div>

      {/* Bookings List */}
      {filteredBookings.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
          <FileText className="mx-auto h-10 w-10 text-slate-300" />
          <h2 className="mt-3 font-display text-lg font-bold text-[#0B1B3A]">
            No bookings match this view
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Submit a new facility reservation or switch your status filter.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('book')}
            className="mt-5 rounded-xl bg-[#1D4ED8] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1E40AF]"
          >
            Book a Facility
          </button>
        </div>
      ) : (
        <div className="mt-6 grid gap-4">
          {filteredBookings.map((booking) => (
            <div
              key={booking.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-all hover:border-blue-200 hover:shadow-md md:flex-row md:items-center"
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="rounded-lg bg-slate-100 px-2.5 py-1 font-mono text-xs font-bold text-[#0B1B3A]">
                    {booking.id}
                  </span>
                  <StatusBadge status={booking.status} />
                  <span className="text-xs font-medium text-slate-400">
                    {booking.facilityCategory}
                  </span>
                </div>

                <h2 className="font-display text-lg font-bold text-[#0B1B3A]">
                  {booking.facilityName}
                </h2>
                {(() => {
                  const fac = facilityMap[booking.facilityId];
                  const locText = fac?.location || booking.facilityLocation || 'UPSI Campus';
                  const mapLink =
                    booking.facilityMapUrl ||
                    getFacilityMapUrl(fac || { name: booking.facilityName, location: locText });
                  return (
                    <a
                      href={mapLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1D4ED8] hover:underline"
                    >
                      <MapPin className="h-3.5 w-3.5 shrink-0" />
                      <span>{locText}</span>
                      <ExternalLink className="h-3 w-3 shrink-0" />
                    </a>
                  );
                })()}

                <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <Calendar className="h-3.5 w-3.5 text-[#1D4ED8]" />
                    {booking.date}
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <Clock className="h-3.5 w-3.5 text-[#1D4ED8]" />
                    {(booking.timeSlotLabels || []).join(', ')} ({booking.durationHours} hrs)
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Users className="h-3.5 w-3.5 text-slate-400" />
                    {booking.participants} participants
                  </span>
                </div>

                <p className="text-xs text-slate-500">
                  Applicant: <span className="font-semibold text-slate-700">{booking.applicantName}</span> ({booking.applicantIdOrOrg}) • {booking.purpose}
                </p>

                {booking.adminNote && (
                  <p className="rounded-lg bg-slate-50 px-3 py-1.5 text-xs text-slate-600">
                    <span className="font-semibold text-[#0B1B3A]">Admin Note:</span>{' '}
                    {booking.adminNote}
                  </p>
                )}
              </div>

              <div className="flex flex-row items-center justify-between gap-4 border-t border-slate-100 pt-4 md:flex-col md:items-end md:border-t-0 md:pt-0">
                <div className="text-left md:text-right">
                  <p className="text-[11px] font-medium text-slate-400">Total Fee</p>
                  <p className="font-display text-xl font-extrabold text-[#0B1B3A]">
                    RM{booking.totalPrice}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedBooking(booking)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#0B1B3A] transition-colors hover:border-blue-200 hover:bg-blue-50/50 hover:text-[#1D4ED8]"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>Details</span>
                  </button>

                  {booking.status === 'Pending' && (
                    <button
                      type="button"
                      onClick={() => setConfirmCancelBooking(booking)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      <span>Cancel</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Details Modal */}
      {selectedBooking && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          onClick={() => setSelectedBooking(null)}
        >
          <div
            className="w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 bg-[#0B1B3A] px-6 py-4 text-white">
              <div>
                <p className="font-mono text-xs text-blue-200">{selectedBooking.id}</p>
                <h2 className="font-display text-lg font-bold">{selectedBooking.facilityName}</h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedBooking(null)}
                aria-label="Close modal"
                className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4 p-6 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Current Status
                </span>
                <StatusBadge
                  status={selectedBooking.status}
                  showApprovalSuffix={selectedBooking.status === 'Pending'}
                  size="md"
                />
              </div>

              <div className="grid gap-3 rounded-xl bg-slate-50 p-4 text-xs sm:grid-cols-2">
                <div>
                  <p className="text-slate-400">Booking Date</p>
                  <p className="mt-0.5 font-bold text-[#0B1B3A]">{selectedBooking.date}</p>
                </div>
                <div>
                  <p className="text-slate-400">Time Slots</p>
                  <p className="mt-0.5 font-bold text-[#1D4ED8]">
                    {(selectedBooking.timeSlotLabels || []).join(', ')}
                  </p>
                </div>
                <div>
                  <p className="text-slate-400">Applicant Name</p>
                  <p className="mt-0.5 font-bold text-[#0B1B3A]">{selectedBooking.applicantName}</p>
                </div>
                <div>
                  <p className="text-slate-400">ID / Organization</p>
                  <p className="mt-0.5 font-bold text-[#0B1B3A]">
                    {selectedBooking.applicantIdOrOrg}
                  </p>
                </div>
                <div>
                  <p className="text-slate-400">Email & Phone</p>
                  <p className="mt-0.5 font-semibold text-slate-700">
                    {selectedBooking.email} • {selectedBooking.phone}
                  </p>
                </div>
                <div>
                  <p className="text-slate-400">Participants</p>
                  <p className="mt-0.5 font-bold text-[#0B1B3A]">
                    {selectedBooking.participants} people
                  </p>
                </div>
                <div className="sm:col-span-2">
                  <p className="text-slate-400">Facility Location (Google Maps)</p>
                  {(() => {
                    const fac = facilityMap[selectedBooking.facilityId];
                    const locText =
                      fac?.location || selectedBooking.facilityLocation || 'UPSI Campus';
                    const mapLink =
                      selectedBooking.facilityMapUrl ||
                      getFacilityMapUrl(
                        fac || { name: selectedBooking.facilityName, location: locText }
                      );
                    return (
                      <a
                        href={mapLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-0.5 inline-flex items-center gap-1 font-semibold text-[#1D4ED8] hover:underline"
                      >
                        <MapPin className="h-3.5 w-3.5 shrink-0" />
                        <span>{locText}</span>
                        <ExternalLink className="h-3 w-3 shrink-0" />
                      </a>
                    );
                  })()}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-slate-500">Purpose of Booking</p>
                <p className="mt-1 text-sm text-[#0B1B3A]">{selectedBooking.purpose}</p>
              </div>

              {selectedBooking.adminNote && (
                <div className="rounded-xl border border-blue-100 bg-blue-50/60 p-3 text-xs text-slate-700">
                  <span className="font-bold text-[#0B1B3A]">Administrator Note: </span>
                  {selectedBooking.adminNote}
                </div>
              )}

              <div className="flex items-center justify-between border-t border-slate-100 pt-4">
                <div>
                  <p className="text-xs text-slate-500">
                    {selectedBooking.durationHours} hrs × RM{selectedBooking.hourlyRate}/hr
                    {selectedBooking.promoCode ? ` (Promo: ${selectedBooking.promoCode})` : ''}
                  </p>
                  <p className="font-display text-2xl font-extrabold text-[#1D4ED8]">
                    RM{selectedBooking.totalPrice}
                  </p>
                </div>

                {selectedBooking.status === 'Pending' && (
                  <button
                    type="button"
                    onClick={() => setConfirmCancelBooking(selectedBooking)}
                    className="rounded-xl bg-rose-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-rose-700"
                  >
                    Cancel Pending Booking
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Cancel Confirmation Modal */}
      {confirmCancelBooking && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          onClick={() => setConfirmCancelBooking(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 text-rose-600">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <h3 className="font-display text-lg font-bold text-[#0B1B3A]">
                Cancel Booking Request?
              </h3>
            </div>
            <p className="mt-3 text-sm text-slate-600">
              Are you sure you want to cancel{' '}
              <span className="font-mono font-bold text-[#0B1B3A]">
                {confirmCancelBooking.id}
              </span>{' '}
              for <span className="font-semibold">{confirmCancelBooking.facilityName}</span> on{' '}
              {confirmCancelBooking.date}? This will release the reserved time slots immediately.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmCancelBooking(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Keep Booking
              </button>
              <button
                type="button"
                onClick={handleConfirmCancel}
                className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700"
              >
                Confirm Cancellation
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
