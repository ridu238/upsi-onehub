import React, { useState, useMemo } from 'react';
import {
  ShieldCheck,
  CalendarCheck,
  Clock,
  CheckCircle2,
  Building2,
  Plus,
  Pencil,
  Trash2,
  X,
  Check,
  XCircle,
  Ban,
  Eye,
  Tag,
  Search,
  MapPin,
  ExternalLink,
} from 'lucide-react';
import {
  FACILITY_CATEGORIES,
  PROMOTION_CATEGORIES,
  DEMO_PROFILES,
  buildGoogleMapsUrl,
  getFacilityMapUrl,
} from '../data/seedData';
import StatusBadge from '../components/StatusBadge';

const IMAGE_PRESETS = [
  { label: 'UPSI Sports Bowl', value: '/images/sports-bowl.jpg' },
  { label: 'Dewan SITC', value: '/images/dewan-sitc.jpg' },
  { label: 'Auditorium', value: '/images/auditorium.jpg' },
  { label: 'Seminar Room A', value: '/images/seminar-room.jpg' },
  { label: 'UPSI Football Field', value: '/images/football-field.jpg' },
  { label: 'Faculty Multipurpose Hall', value: '/images/faculty-hall.jpg' },
];

export default function AdminDashboardPage({
  activeProfile,
  onSwitchToAdmin,
  facilities,
  bookings,
  promotions,
  onUpdateBookingStatus,
  onAddFacility,
  onUpdateFacility,
  onDeleteFacility,
  onAddPromotion,
  onUpdatePromotion,
  onDeletePromotion,
}) {
  const [activeTab, setActiveTab] = useState('bookings');
  const [bookingStatusFilter, setBookingStatusFilter] = useState('All');
  const [bookingSearch, setBookingSearch] = useState('');

  // Demo Login state when currently in User mode
  const [loginEmail, setLoginEmail] = useState('admin.onehub@upsi.edu.my');
  const [loginPass, setLoginPass] = useState('upsi-admin-2026');
  const [loginError, setLoginError] = useState('');

  // Modals
  const [detailBooking, setDetailBooking] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectNote, setRejectNote] = useState('');

  const [facilityModalOpen, setFacilityModalOpen] = useState(false);
  const [editingFacility, setEditingFacility] = useState(null);
  const [facilityForm, setFacilityForm] = useState({
    name: '',
    category: FACILITY_CATEGORIES[0],
    capacity: 100,
    pricePerHour: 100,
    location: '',
    mapUrl: '',
    operatingHours: '8:00 AM – 6:00 PM',
    description: '',
    equipmentText: '',
    image: IMAGE_PRESETS[0].value,
    featured: false,
  });

  const [promoModalOpen, setPromoModalOpen] = useState(false);
  const [editingPromo, setEditingPromo] = useState(null);
  const [promoForm, setPromoForm] = useState({
    title: '',
    category: PROMOTION_CATEGORIES[0],
    badge: '',
    promoCode: '',
    discountPercent: 10,
    validUntil: '2026-12-31',
    facilityId: facilities[0]?.id || '',
    image: IMAGE_PRESETS[0].value,
    description: '',
    ctaText: 'Book Now',
  });

  // Overview stats
  const totalBookings = bookings.length;
  const pendingBookings = bookings.filter((b) => b.status === 'Pending').length;
  const approvedBookings = bookings.filter((b) => b.status === 'Approved').length;
  const approvedRevenue = bookings
    .filter((b) => b.status === 'Approved')
    .reduce((sum, b) => sum + Number(b.totalPrice || 0), 0);

  const filteredBookings = useMemo(() => {
    const q = bookingSearch.trim().toLowerCase();
    return [...bookings]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .filter((b) => {
        const matchesStatus =
          bookingStatusFilter === 'All' || b.status === bookingStatusFilter;
        const matchesSearch =
          !q ||
          b.id.toLowerCase().includes(q) ||
          b.applicantName.toLowerCase().includes(q) ||
          b.facilityName.toLowerCase().includes(q) ||
          b.applicantIdOrOrg.toLowerCase().includes(q);
        return matchesStatus && matchesSearch;
      });
  }, [bookings, bookingStatusFilter, bookingSearch]);

  // Role Gate: Demo Admin Login / One-Click Role Switch
  if (activeProfile.role !== 'admin') {
    const handleDemoLogin = (e) => {
      e.preventDefault();
      if (!loginEmail.trim() || !loginPass.trim()) {
        setLoginError('Please enter demo admin credentials or use One-Click Admin Switch.');
        return;
      }
      setLoginError('');
      onSwitchToAdmin();
    };

    return (
      <div className="mx-auto max-w-lg px-4 py-16 sm:px-6 animate-fade-slide-up">
        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl">
          <div className="bg-gradient-to-r from-[#081226] to-[#1D4ED8] px-6 py-7 text-white">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-blue-200">
                  Restricted Workspace
                </p>
                <h1 className="font-display text-xl font-extrabold">
                  Admin Dashboard Access
                </h1>
              </div>
            </div>
            <p className="mt-2.5 text-xs leading-relaxed text-blue-100">
              You are currently browsing as <span className="font-bold">{activeProfile.label}</span>.
              Switch to Facility Administrator mode to approve bookings, manage facilities, and
              publish promotions.
            </p>
          </div>

          <form onSubmit={handleDemoLogin} className="space-y-4 p-6">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Demo Admin Email
              </label>
              <input
                type="email"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-[#0B1B3A] focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Demo Passcode
              </label>
              <input
                type="password"
                value={loginPass}
                onChange={(e) => setLoginPass(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-[#0B1B3A] focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
              />
            </div>

            {loginError && <p className="text-xs font-medium text-rose-600">{loginError}</p>}

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[#1E40AF]"
            >
              <ShieldCheck className="h-4.5 w-4.5" />
              <span>Sign In to Admin Dashboard</span>
            </button>

            <div className="rounded-xl bg-blue-50/70 p-3 text-center text-xs text-slate-600">
              Demo Administrator:{' '}
              <span className="font-semibold text-[#0B1B3A]">
                {DEMO_PROFILES.find((p) => p.role === 'admin')?.name}
              </span>
            </div>
          </form>
        </div>
      </div>
    );
  }

  // Facility Modal Handlers
  const openAddFacility = () => {
    setEditingFacility(null);
    setFacilityForm({
      name: '',
      category: FACILITY_CATEGORIES[0],
      capacity: 100,
      pricePerHour: 100,
      location: 'Kampus Sultan Azlan Shah',
      mapUrl: '',
      operatingHours: '8:00 AM – 6:00 PM',
      description: '',
      equipmentText: 'Projector, PA Sound System, Air Conditioning',
      image: IMAGE_PRESETS[0].value,
      featured: false,
    });
    setFacilityModalOpen(true);
  };

  const openEditFacility = (facility) => {
    setEditingFacility(facility);
    setFacilityForm({
      name: facility.name,
      category: facility.category,
      capacity: facility.capacity,
      pricePerHour: facility.pricePerHour,
      location: facility.location,
      mapUrl: facility.mapUrl || '',
      operatingHours: facility.operatingHours,
      description: facility.description,
      equipmentText: (facility.equipment || []).join(', '),
      image: facility.image,
      featured: Boolean(facility.featured),
    });
    setFacilityModalOpen(true);
  };

  const handleSaveFacility = (e) => {
    e.preventDefault();
    if (!facilityForm.name.trim()) return;
    const equipment = facilityForm.equipmentText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      name: facilityForm.name.trim(),
      category: facilityForm.category,
      capacity: Math.max(1, Number(facilityForm.capacity) || 50),
      pricePerHour: Math.max(1, Number(facilityForm.pricePerHour) || 50),
      location: facilityForm.location.trim() || 'UPSI Campus',
      mapUrl:
        facilityForm.mapUrl.trim() ||
        buildGoogleMapsUrl(
          facilityForm.location.trim() || 'UPSI Campus',
          facilityForm.name.trim()
        ),
      operatingHours: facilityForm.operatingHours.trim() || '8:00 AM – 6:00 PM',
      description: facilityForm.description.trim() || 'Campus facility available for booking.',
      equipment,
      image: facilityForm.image || IMAGE_PRESETS[0].value,
      gallery: [facilityForm.image || IMAGE_PRESETS[0].value],
      featured: Boolean(facilityForm.featured),
    };

    if (editingFacility) {
      onUpdateFacility({ ...editingFacility, ...payload });
    } else {
      onAddFacility({
        id: `fac-${Date.now()}`,
        ...payload,
      });
    }
    setFacilityModalOpen(false);
  };

  // Promotion Modal Handlers
  const openAddPromo = () => {
    setEditingPromo(null);
    setPromoForm({
      title: '',
      category: PROMOTION_CATEGORIES[0],
      badge: 'Save 15%',
      promoCode: 'UPSI15',
      discountPercent: 15,
      validUntil: '2026-12-31',
      facilityId: facilities[0]?.id || '',
      image: facilities[0]?.image || IMAGE_PRESETS[0].value,
      description: '',
      ctaText: 'Book Now',
    });
    setPromoModalOpen(true);
  };

  const openEditPromo = (promo) => {
    setEditingPromo(promo);
    setPromoForm({
      title: promo.title,
      category: promo.category,
      badge: promo.badge,
      promoCode: promo.promoCode,
      discountPercent: promo.discountPercent,
      validUntil: promo.validUntil,
      facilityId: promo.facilityId || facilities[0]?.id || '',
      image: promo.image,
      description: promo.description,
      ctaText: promo.ctaText || 'Book Now',
    });
    setPromoModalOpen(true);
  };

  const handleSavePromo = (e) => {
    e.preventDefault();
    if (!promoForm.title.trim()) return;
    const linkedFacility = facilities.find((f) => f.id === promoForm.facilityId);
    const payload = {
      title: promoForm.title.trim(),
      category: promoForm.category,
      badge: promoForm.badge.trim() || 'Special Offer',
      promoCode: promoForm.promoCode.trim().toUpperCase() || 'UPSIOFFER',
      discountPercent: Math.min(90, Math.max(1, Number(promoForm.discountPercent) || 10)),
      validUntil: promoForm.validUntil || '2026-12-31',
      facilityId: linkedFacility?.id || '',
      facilityName: linkedFacility?.name || '',
      image: promoForm.image || IMAGE_PRESETS[0].value,
      description: promoForm.description.trim(),
      ctaText: promoForm.ctaText.trim() || 'Book Now',
    };

    if (editingPromo) {
      onUpdatePromotion({ ...editingPromo, ...payload });
    } else {
      onAddPromotion({
        id: `promo-${Date.now()}`,
        ...payload,
      });
    }
    setPromoModalOpen(false);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 animate-fade-slide-up">
      {/* Admin Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-[#1D4ED8]">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Administrator Control Center</span>
          </div>
          <h1 className="mt-2 font-display text-3xl font-extrabold text-[#0B1B3A]">
            Admin Management Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Review booking requests, manage university facilities, and publish promotional offers.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs">
          <p className="text-slate-400">Approved Revenue (Simulated)</p>
          <p className="font-display text-lg font-extrabold text-[#0B1B3A]">
            RM{approvedRevenue.toLocaleString()}
          </p>
        </div>
      </div>

      {/* Overview KPI Cards */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Total Bookings</span>
            <CalendarCheck className="h-5 w-5 text-[#1D4ED8]" />
          </div>
          <p className="mt-2 font-display text-3xl font-extrabold text-[#0B1B3A]">
            {totalBookings}
          </p>
          <p className="mt-1 text-xs text-slate-400">All-time requests in store</p>
        </div>

        <div className="rounded-2xl border border-amber-200 bg-amber-50/40 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-amber-800">Pending Requests</span>
            <Clock className="h-5 w-5 text-amber-600" />
          </div>
          <p className="mt-2 font-display text-3xl font-extrabold text-amber-900">
            {pendingBookings}
          </p>
          <p className="mt-1 text-xs text-amber-700">Awaiting admin decision</p>
        </div>

        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-emerald-800">Approved Bookings</span>
            <CheckCircle2 className="h-5 w-5 text-emerald-600" />
          </div>
          <p className="mt-2 font-display text-3xl font-extrabold text-emerald-900">
            {approvedBookings}
          </p>
          <p className="mt-1 text-xs text-emerald-700">Confirmed reservations</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Total Facilities</span>
            <Building2 className="h-5 w-5 text-[#0B1B3A]" />
          </div>
          <p className="mt-2 font-display text-3xl font-extrabold text-[#0B1B3A]">
            {facilities.length}
          </p>
          <p className="mt-1 text-xs text-slate-400">{promotions.length} active promotions</p>
        </div>
      </div>

      {/* Management Section Tabs */}
      <div className="mt-8 flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {[
          { id: 'bookings', label: `Booking Management (${bookings.length})` },
          { id: 'facilities', label: `Facility Management (${facilities.length})` },
          { id: 'promotions', label: `Promotion Management (${promotions.length})` },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`rounded-xl px-4 py-2.5 text-xs font-bold transition-all ${
              activeTab === tab.id
                ? 'bg-[#0B1B3A] text-white shadow-xs'
                : 'bg-white text-slate-600 hover:bg-slate-100'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: BOOKING MANAGEMENT */}
      {activeTab === 'bookings' && (
        <section className="mt-6 space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-2">
              {['All', 'Pending', 'Approved', 'Rejected', 'Cancelled'].map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setBookingStatusFilter(status)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                    bookingStatusFilter === status
                      ? 'bg-[#1D4ED8] text-white'
                      : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={bookingSearch}
                onChange={(e) => setBookingSearch(e.target.value)}
                placeholder="Search ID, applicant, venue..."
                className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs text-[#0B1B3A] focus:border-[#1D4ED8] focus:outline-none"
              />
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
                <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-4 py-3.5">Booking ID & Facility</th>
                    <th className="px-4 py-3.5">Customer Info</th>
                    <th className="px-4 py-3.5">Schedule & Fee</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-4 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredBookings.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-10 text-center text-sm text-slate-500">
                        No booking requests found.
                      </td>
                    </tr>
                  ) : (
                    filteredBookings.map((booking) => (
                      <tr key={booking.id} className="hover:bg-slate-50/70">
                        <td className="px-4 py-4">
                          <span className="font-mono font-bold text-[#1D4ED8]">{booking.id}</span>
                          <p className="mt-0.5 font-display text-sm font-bold text-[#0B1B3A]">
                            {booking.facilityName}
                          </p>
                          <p className="text-[11px] text-slate-500">{booking.purpose}</p>
                        </td>
                        <td className="px-4 py-4">
                          <p className="font-semibold text-[#0B1B3A]">{booking.applicantName}</p>
                          <p className="text-slate-500">{booking.applicantIdOrOrg}</p>
                          <p className="text-[11px] text-slate-400">
                            {booking.email} • {booking.phone}
                          </p>
                        </td>
                        <td className="px-4 py-4">
                          <p className="font-semibold text-[#0B1B3A]">{booking.date}</p>
                          <p className="text-slate-600">
                            {(booking.timeSlotLabels || []).join(', ')}
                          </p>
                          <p className="mt-0.5 font-bold text-[#0B1B3A]">
                            RM{booking.totalPrice} ({booking.participants} pax)
                          </p>
                        </td>
                        <td className="px-4 py-4">
                          <StatusBadge status={booking.status} />
                        </td>
                        <td className="px-4 py-4">
                          <div className="flex flex-wrap justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => setDetailBooking(booking)}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                            >
                              <Eye className="h-3.5 w-3.5" />
                              View
                            </button>
                            {booking.status !== 'Approved' && booking.status !== 'Cancelled' && (
                              <button
                                type="button"
                                onClick={() =>
                                  onUpdateBookingStatus(
                                    booking.id,
                                    'Approved',
                                    'Approved by Facility Administrator.'
                                  )
                                }
                                className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-emerald-700"
                              >
                                <Check className="h-3.5 w-3.5" />
                                Approve
                              </button>
                            )}
                            {booking.status !== 'Rejected' && booking.status !== 'Cancelled' && (
                              <button
                                type="button"
                                onClick={() => {
                                  setRejectTarget(booking);
                                  setRejectNote('');
                                }}
                                className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-rose-700"
                              >
                                <XCircle className="h-3.5 w-3.5" />
                                Reject
                              </button>
                            )}
                            {booking.status !== 'Cancelled' && (
                              <button
                                type="button"
                                onClick={() =>
                                  onUpdateBookingStatus(
                                    booking.id,
                                    'Cancelled',
                                    'Cancelled by Facility Administrator.'
                                  )
                                }
                                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-100 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-200"
                              >
                                <Ban className="h-3.5 w-3.5" />
                                Cancel
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* TAB 2: FACILITY MANAGEMENT */}
      {activeTab === 'facilities' && (
        <section className="mt-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-[#0B1B3A]">
              University Facilities ({facilities.length})
            </h2>
            <button
              type="button"
              onClick={openAddFacility}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#1D4ED8] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#1E40AF]"
            >
              <Plus className="h-4 w-4" />
              Add New Facility
            </button>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {facilities.map((facility) => (
              <div
                key={facility.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
              >
                <div className="relative h-40 bg-slate-100">
                  <img
                    src={facility.image}
                    alt={facility.name}
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-bold text-[#0B1B3A]">
                    {facility.category}
                  </span>
                  <span className="absolute bottom-3 right-3 rounded-lg bg-[#0B1B3A]/90 px-2.5 py-1 text-xs font-bold text-white">
                    RM{facility.pricePerHour}/hr
                  </span>
                </div>
                <div className="flex flex-1 flex-col justify-between p-4">
                  <div>
                    <h3 className="font-display text-base font-bold text-[#0B1B3A]">
                      {facility.name}
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Cap: {facility.capacity} people
                    </p>
                    <a
                      href={getFacilityMapUrl(facility)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-[#1D4ED8] hover:underline"
                    >
                      <MapPin className="h-3.5 w-3.5 shrink-0" />
                      <span className="line-clamp-1">{facility.location}</span>
                      <ExternalLink className="h-3 w-3 shrink-0" />
                    </a>
                    <p className="mt-2 line-clamp-2 text-xs text-slate-600">
                      {facility.description}
                    </p>
                  </div>

                  <div className="mt-4 flex gap-2 border-t border-slate-100 pt-3">
                    <button
                      type="button"
                      onClick={() => openEditFacility(facility)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 py-2 text-xs font-semibold text-[#0B1B3A] hover:bg-slate-50"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteFacility(facility.id)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* TAB 3: PROMOTION MANAGEMENT */}
      {activeTab === 'promotions' && (
        <section className="mt-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-[#0B1B3A]">
              Active Promotions ({promotions.length})
            </h2>
            <button
              type="button"
              onClick={openAddPromo}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#1D4ED8] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#1E40AF]"
            >
              <Plus className="h-4 w-4" />
              Create Promotion
            </button>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {promotions.map((promo) => (
              <div
                key={promo.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
              >
                <div className="flex gap-4">
                  <img
                    src={promo.image}
                    alt={promo.title}
                    className="h-24 w-28 shrink-0 rounded-xl object-cover"
                  />
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold text-[#1D4ED8]">
                        {promo.badge}
                      </span>
                      <span className="font-mono text-xs font-bold text-[#0B1B3A]">
                        {promo.promoCode} ({promo.discountPercent}% off)
                      </span>
                    </div>
                    <h3 className="mt-1.5 font-display text-base font-bold text-[#0B1B3A]">
                      {promo.title}
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      <Tag className="mr-1 inline h-3 w-3" />
                      {promo.category} • Valid until {promo.validUntil}
                    </p>
                  </div>
                </div>

                <p className="mt-3 text-xs leading-relaxed text-slate-600">{promo.description}</p>

                <div className="mt-4 flex justify-end gap-2 border-t border-slate-100 pt-3">
                  <button
                    type="button"
                    onClick={() => openEditPromo(promo)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-[#0B1B3A] hover:bg-slate-50"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeletePromotion(promo.id)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Booking Details Modal (Admin) */}
      {detailBooking && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          onClick={() => setDetailBooking(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="font-mono text-xs font-bold text-[#1D4ED8]">{detailBooking.id}</p>
                <h3 className="font-display text-lg font-bold text-[#0B1B3A]">
                  {detailBooking.facilityName}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setDetailBooking(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 space-y-2 text-xs text-slate-600">
              <p>
                <strong>Applicant:</strong> {detailBooking.applicantName} (
                {detailBooking.applicantIdOrOrg})
              </p>
              <p>
                <strong>Contact:</strong> {detailBooking.email} | {detailBooking.phone}
              </p>
              <p>
                <strong>Date & Slots:</strong> {detailBooking.date} —{' '}
                {(detailBooking.timeSlotLabels || []).join(', ')}
              </p>
              <p>
                <strong>Location:</strong>{' '}
                {(() => {
                  const fac = facilities.find((f) => f.id === detailBooking.facilityId);
                  const locText =
                    fac?.location || detailBooking.facilityLocation || 'UPSI Campus';
                  const mapLink =
                    detailBooking.facilityMapUrl ||
                    getFacilityMapUrl(
                      fac || { name: detailBooking.facilityName, location: locText }
                    );
                  return (
                    <a
                      href={mapLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-[#1D4ED8] hover:underline"
                    >
                      <span>{locText}</span>
                      <ExternalLink className="h-3 w-3 shrink-0" />
                    </a>
                  );
                })()}
              </p>
              <p>
                <strong>Participants:</strong> {detailBooking.participants} people
              </p>
              <p>
                <strong>Purpose:</strong> {detailBooking.purpose}
              </p>
              <p>
                <strong>Total Fee:</strong> RM{detailBooking.totalPrice}
              </p>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  onUpdateBookingStatus(
                    detailBooking.id,
                    'Approved',
                    'Approved by Facility Administrator.'
                  );
                  setDetailBooking(null);
                }}
                className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
              >
                Approve Booking
              </button>
              <button
                type="button"
                onClick={() => {
                  setRejectTarget(detailBooking);
                  setDetailBooking(null);
                }}
                className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700"
              >
                Reject Booking
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reject Reason Modal */}
      {rejectTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          onClick={() => setRejectTarget(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-display text-lg font-bold text-[#0B1B3A]">
              Reject Booking {rejectTarget.id}
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Provide a brief reason for rejecting {rejectTarget.applicantName}&apos;s request.
            </p>
            <textarea
              rows={3}
              value={rejectNote}
              onChange={(e) => setRejectNote(e.target.value)}
              placeholder="e.g., Facility reserved for university maintenance or senate event."
              className="mt-3 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-[#0B1B3A] focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
            />
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRejectTarget(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onUpdateBookingStatus(
                    rejectTarget.id,
                    'Rejected',
                    rejectNote.trim() || 'Request declined by Facility Administrator.'
                  );
                  setRejectTarget(null);
                }}
                className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700"
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add/Edit Facility Modal */}
      {facilityModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          onClick={() => setFacilityModalOpen(false)}
        >
          <div
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-display text-lg font-bold text-[#0B1B3A]">
                {editingFacility ? 'Edit Facility' : 'Add New Facility'}
              </h3>
              <button
                type="button"
                onClick={() => setFacilityModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveFacility} className="mt-4 space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-700">Facility Name *</label>
                <input
                  type="text"
                  required
                  value={facilityForm.name}
                  onChange={(e) => setFacilityForm({ ...facilityForm, name: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#1D4ED8] focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700">Category</label>
                  <select
                    value={facilityForm.category}
                    onChange={(e) =>
                      setFacilityForm({ ...facilityForm, category: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#1D4ED8] focus:outline-none"
                  >
                    {FACILITY_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-slate-700">Campus Image</label>
                  <select
                    value={facilityForm.image}
                    onChange={(e) => setFacilityForm({ ...facilityForm, image: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#1D4ED8] focus:outline-none"
                  >
                    {IMAGE_PRESETS.map((preset) => (
                      <option key={preset.value} value={preset.value}>
                        {preset.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700">Capacity (people)</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={facilityForm.capacity}
                    onChange={(e) =>
                      setFacilityForm({ ...facilityForm, capacity: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#1D4ED8] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700">Price (RM/hour)</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={facilityForm.pricePerHour}
                    onChange={(e) =>
                      setFacilityForm({ ...facilityForm, pricePerHour: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#1D4ED8] focus:outline-none"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700">Location</label>
                  <input
                    type="text"
                    value={facilityForm.location}
                    onChange={(e) =>
                      setFacilityForm({ ...facilityForm, location: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#1D4ED8] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700">Operating Hours</label>
                  <input
                    type="text"
                    value={facilityForm.operatingHours}
                    onChange={(e) =>
                      setFacilityForm({ ...facilityForm, operatingHours: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#1D4ED8] focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="font-semibold text-slate-700">
                  Google Maps Link (optional — auto-generated from location if blank)
                </label>
                <input
                  type="url"
                  value={facilityForm.mapUrl}
                  onChange={(e) => setFacilityForm({ ...facilityForm, mapUrl: e.target.value })}
                  placeholder="https://www.google.com/maps/..."
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#1D4ED8] focus:outline-none"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700">
                  Available Equipment (comma-separated)
                </label>
                <input
                  type="text"
                  value={facilityForm.equipmentText}
                  onChange={(e) =>
                    setFacilityForm({ ...facilityForm, equipmentText: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#1D4ED8] focus:outline-none"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700">Description</label>
                <textarea
                  rows={3}
                  value={facilityForm.description}
                  onChange={(e) =>
                    setFacilityForm({ ...facilityForm, description: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#1D4ED8] focus:outline-none"
                />
              </div>
              <label className="flex items-center gap-2 pt-1 font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={facilityForm.featured}
                  onChange={(e) =>
                    setFacilityForm({ ...facilityForm, featured: e.target.checked })
                  }
                />
                Feature on Homepage
              </label>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setFacilityModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 font-semibold text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#1D4ED8] px-5 py-2 font-bold text-white hover:bg-[#1E40AF]"
                >
                  {editingFacility ? 'Save Changes' : 'Add Facility'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add/Edit Promotion Modal */}
      {promoModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          onClick={() => setPromoModalOpen(false)}
        >
          <div
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-display text-lg font-bold text-[#0B1B3A]">
                {editingPromo ? 'Edit Promotion' : 'Create Promotion'}
              </h3>
              <button
                type="button"
                onClick={() => setPromoModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSavePromo} className="mt-4 space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-700">Promotion Title *</label>
                <input
                  type="text"
                  required
                  value={promoForm.title}
                  onChange={(e) => setPromoForm({ ...promoForm, title: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#1D4ED8] focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700">Category</label>
                  <select
                    value={promoForm.category}
                    onChange={(e) => setPromoForm({ ...promoForm, category: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#1D4ED8] focus:outline-none"
                  >
                    {PROMOTION_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-slate-700">Linked Facility</label>
                  <select
                    value={promoForm.facilityId}
                    onChange={(e) => setPromoForm({ ...promoForm, facilityId: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#1D4ED8] focus:outline-none"
                  >
                    {facilities.map((fac) => (
                      <option key={fac.id} value={fac.id}>
                        {fac.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-semibold text-slate-700">Badge Label</label>
                  <input
                    type="text"
                    value={promoForm.badge}
                    onChange={(e) => setPromoForm({ ...promoForm, badge: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#1D4ED8] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700">Promo Code</label>
                  <input
                    type="text"
                    value={promoForm.promoCode}
                    onChange={(e) => setPromoForm({ ...promoForm, promoCode: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm uppercase focus:border-[#1D4ED8] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700">Discount (%)</label>
                  <input
                    type="number"
                    min={1}
                    max={90}
                    value={promoForm.discountPercent}
                    onChange={(e) =>
                      setPromoForm({ ...promoForm, discountPercent: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#1D4ED8] focus:outline-none"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700">Valid Until</label>
                  <input
                    type="date"
                    value={promoForm.validUntil}
                    onChange={(e) => setPromoForm({ ...promoForm, validUntil: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#1D4ED8] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700">Banner Image</label>
                  <select
                    value={promoForm.image}
                    onChange={(e) => setPromoForm({ ...promoForm, image: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#1D4ED8] focus:outline-none"
                  >
                    {IMAGE_PRESETS.map((preset) => (
                      <option key={preset.value} value={preset.value}>
                        {preset.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="font-semibold text-slate-700">Description</label>
                <textarea
                  rows={3}
                  value={promoForm.description}
                  onChange={(e) => setPromoForm({ ...promoForm, description: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#1D4ED8] focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setPromoModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 font-semibold text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#1D4ED8] px-5 py-2 font-bold text-white hover:bg-[#1E40AF]"
                >
                  {editingPromo ? 'Save Changes' : 'Create Promotion'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
