import React, { useState, useEffect, useMemo } from 'react';
import {
  Building2,
  Calendar,
  Clock,
  User,
  Calculator,
  ClipboardCheck,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  Users,
  ArrowRight,
  Tag,
  UserPlus,
  MapPin,
  ExternalLink,
} from 'lucide-react';
import { TIME_SLOTS, getRelativeDate, getFacilityMapUrl } from '../data/seedData';
import {
  getBookedSlotMap,
  findBookingConflict,
  generateBookingId,
} from '../utils/storage';
import StatusBadge from '../components/StatusBadge';

export default function BookingPage({
  facilities,
  bookings,
  promotions,
  activeProfile,
  initialFacilityId,
  initialDate,
  initialPromoCode,
  onCreateBooking,
  onNavigate,
}) {
  const [selectedFacilityId, setSelectedFacilityId] = useState(
    initialFacilityId || facilities[0]?.id || ''
  );
  const [selectedDate, setSelectedDate] = useState(initialDate || getRelativeDate(1));
  const [selectedSlotIds, setSelectedSlotIds] = useState([]);
  const [promoCodeInput, setPromoCodeInput] = useState(initialPromoCode || '');
  const [appliedPromo, setAppliedPromo] = useState(null);
  const [promoFeedback, setPromoFeedback] = useState('');

  const [formData, setFormData] = useState({
    applicantName: activeProfile?.role === 'user' ? activeProfile.name : '',
    applicantIdOrOrg: activeProfile?.role === 'user' ? activeProfile.idOrOrg : '',
    email: activeProfile?.role === 'user' ? activeProfile.email : '',
    phone: activeProfile?.role === 'user' ? activeProfile.phone : '',
    purpose: '',
    participants: '',
  });

  const [errors, setErrors] = useState({});
  const [submitConflictError, setSubmitConflictError] = useState('');
  const [submittedBooking, setSubmittedBooking] = useState(null);

  // Sync pre-selected props when navigating from facility details or promotions
  useEffect(() => {
    if (initialFacilityId && facilities.some((f) => f.id === initialFacilityId)) {
      setSelectedFacilityId(initialFacilityId);
      setSelectedSlotIds([]);
    }
  }, [initialFacilityId, facilities]);

  useEffect(() => {
    if (initialDate) {
      setSelectedDate(initialDate);
      setSelectedSlotIds([]);
    }
  }, [initialDate]);

  useEffect(() => {
    if (initialPromoCode) {
      setPromoCodeInput(initialPromoCode);
      const match = promotions.find(
        (p) => p.promoCode?.toUpperCase() === initialPromoCode.toUpperCase()
      );
      if (match) {
        setAppliedPromo(match);
        setPromoFeedback(`Applied ${match.promoCode} (${match.discountPercent}% off)`);
      }
    }
  }, [initialPromoCode, promotions]);

  const selectedFacility = useMemo(
    () => facilities.find((f) => f.id === selectedFacilityId) || facilities[0] || null,
    [facilities, selectedFacilityId]
  );

  // Real-time booked slot map for chosen facility & date
  const slotMap = useMemo(
    () => getBookedSlotMap(bookings, selectedFacility?.id, selectedDate),
    [bookings, selectedFacility, selectedDate]
  );

  // Clear selected slots that become unavailable if facility or date changes
  useEffect(() => {
    setSelectedSlotIds((prev) => prev.filter((slotId) => !slotMap[slotId]));
    setSubmitConflictError('');
  }, [selectedFacility?.id, selectedDate, slotMap]);

  const selectedSlotObjects = useMemo(
    () => TIME_SLOTS.filter((slot) => selectedSlotIds.includes(slot.id)),
    [selectedSlotIds]
  );

  const durationHours = selectedSlotObjects.reduce((sum, slot) => sum + slot.hours, 0);
  const hourlyRate = selectedFacility?.pricePerHour || 0;
  const subtotal = hourlyRate * durationHours;
  const discountAmount = appliedPromo
    ? Math.round((subtotal * (appliedPromo.discountPercent || 0)) / 100)
    : 0;
  const totalPrice = Math.max(0, subtotal - discountAmount);

  const handleToggleSlot = (slotId) => {
    if (slotMap[slotId]) return;
    setSelectedSlotIds((prev) =>
      prev.includes(slotId) ? prev.filter((id) => id !== slotId) : [...prev, slotId]
    );
    setErrors((prev) => ({ ...prev, slots: undefined }));
    setSubmitConflictError('');
  };

  const handleApplyPromo = () => {
    const code = promoCodeInput.trim().toUpperCase();
    if (!code) {
      setAppliedPromo(null);
      setPromoFeedback('');
      return;
    }
    const found = promotions.find((p) => p.promoCode?.toUpperCase() === code);
    if (!found) {
      setAppliedPromo(null);
      setPromoFeedback('Invalid promo code. Check the Promotions page for active codes.');
      return;
    }
    if (found.facilityId && selectedFacility && found.facilityId !== selectedFacility.id) {
      setAppliedPromo(found);
      setPromoFeedback(
        `Applied ${found.promoCode} (${found.discountPercent}% off — typically for ${found.facilityName}).`
      );
      return;
    }
    setAppliedPromo(found);
    setPromoFeedback(`Applied ${found.promoCode}: ${found.discountPercent}% discount active!`);
  };

  const handleFillFromProfile = () => {
    if (!activeProfile) return;
    setFormData((prev) => ({
      ...prev,
      applicantName: activeProfile.name,
      applicantIdOrOrg: activeProfile.idOrOrg,
      email: activeProfile.email,
      phone: activeProfile.phone,
    }));
    setErrors((prev) => ({
      ...prev,
      applicantName: undefined,
      applicantIdOrOrg: undefined,
      email: undefined,
      phone: undefined,
    }));
  };

  const validateForm = () => {
    const nextErrors = {};
    if (!selectedFacility) nextErrors.facility = 'Please select a facility.';
    if (!selectedDate) {
      nextErrors.date = 'Please choose a booking date.';
    } else if (selectedDate < getRelativeDate(0)) {
      nextErrors.date = 'Booking date cannot be in the past.';
    }
    if (selectedSlotIds.length === 0) {
      nextErrors.slots = 'Please select at least one available time slot.';
    }
    if (!formData.applicantName.trim()) {
      nextErrors.applicantName = 'Full name is required.';
    }
    if (!formData.applicantIdOrOrg.trim()) {
      nextErrors.applicantIdOrOrg = 'Student/Staff ID or Organization is required.';
    }
    if (!formData.email.trim()) {
      nextErrors.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!formData.phone.trim()) {
      nextErrors.phone = 'Phone number is required.';
    } else if (formData.phone.replace(/\D/g, '').length < 8) {
      nextErrors.phone = 'Please enter a valid phone number (at least 8 digits).';
    }
    if (!formData.purpose.trim()) {
      nextErrors.purpose = 'Purpose of booking is required.';
    }
    const participantNum = Number(formData.participants);
    if (!formData.participants || Number.isNaN(participantNum) || participantNum < 1) {
      nextErrors.participants = 'Enter a valid number of participants (minimum 1).';
    } else if (selectedFacility && participantNum > selectedFacility.capacity) {
      nextErrors.participants = `Exceeds ${selectedFacility.name} maximum capacity of ${selectedFacility.capacity} people.`;
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitConflictError('');

    if (!validateForm()) return;

    // Strict conflict check before saving
    const conflict = findBookingConflict(
      bookings,
      selectedFacility.id,
      selectedDate,
      selectedSlotIds
    );
    if (conflict) {
      setSubmitConflictError(
        `Slot conflict detected! ${selectedFacility.name} on ${selectedDate} already has an active booking (${conflict.booking.id} — ${conflict.booking.status}) for the selected slot.`
      );
      return;
    }

    // Generate unique booking ID
    let bookingId = generateBookingId();
    const existingIds = new Set(bookings.map((b) => b.id));
    while (existingIds.has(bookingId)) {
      bookingId = generateBookingId();
    }

    const newBooking = {
      id: bookingId,
      facilityId: selectedFacility.id,
      facilityName: selectedFacility.name,
      facilityCategory: selectedFacility.category,
      facilityLocation: selectedFacility.location,
      facilityMapUrl: getFacilityMapUrl(selectedFacility),
      date: selectedDate,
      timeSlots: selectedSlotObjects.map((s) => s.id),
      timeSlotLabels: selectedSlotObjects.map((s) => s.label),
      durationHours,
      hourlyRate,
      subtotal,
      discountAmount,
      promoCode: appliedPromo?.promoCode || null,
      totalPrice,
      applicantName: formData.applicantName.trim(),
      applicantIdOrOrg: formData.applicantIdOrOrg.trim(),
      email: formData.email.trim(),
      phone: formData.phone.trim(),
      purpose: formData.purpose.trim(),
      participants: Number(formData.participants),
      status: 'Pending',
      adminNote: '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    onCreateBooking(newBooking);
    setSubmittedBooking(newBooking);
    setSelectedSlotIds([]);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartAnother = () => {
    setSubmittedBooking(null);
    setFormData((prev) => ({
      ...prev,
      purpose: '',
      participants: '',
    }));
    setErrors({});
    setSubmitConflictError('');
  };

  // Confirmation View (Step 7 Result)
  if (submittedBooking) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8 animate-fade-slide-up">
        <div className="overflow-hidden rounded-3xl border border-emerald-200 bg-white shadow-lg">
          <div className="bg-gradient-to-r from-[#0B1B3A] to-[#1D4ED8] px-6 py-8 text-white sm:px-8">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500 text-white shadow-md">
                <CheckCircle2 className="h-7 w-7" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-blue-200">
                  Booking Request Submitted
                </p>
                <h1 className="font-display text-2xl font-extrabold sm:text-3xl">
                  Reservation Received!
                </h1>
              </div>
            </div>
            <p className="mt-3 text-sm text-blue-100">
              Your request has been saved to the system and queued for Facility Administrator review.
            </p>
          </div>

          <div className="p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Unique Booking ID
                </p>
                <p className="mt-0.5 font-mono text-xl font-extrabold text-[#0B1B3A]">
                  {submittedBooking.id}
                </p>
              </div>
              <StatusBadge status={submittedBooking.status} showApprovalSuffix size="md" />
            </div>

            <div className="mt-6 grid gap-4 text-sm sm:grid-cols-2">
              <div className="rounded-xl border border-slate-100 p-3.5">
                <p className="text-xs text-slate-500">Facility</p>
                <p className="mt-0.5 font-bold text-[#0B1B3A]">{submittedBooking.facilityName}</p>
                <p className="text-xs text-slate-500">{submittedBooking.facilityCategory}</p>
                <a
                  href={
                    submittedBooking.facilityMapUrl ||
                    getFacilityMapUrl({
                      name: submittedBooking.facilityName,
                      location: submittedBooking.facilityLocation,
                    })
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-[#1D4ED8] hover:underline"
                >
                  <MapPin className="h-3.5 w-3.5 shrink-0" />
                  <span>{submittedBooking.facilityLocation || 'View on Google Maps'}</span>
                  <ExternalLink className="h-3 w-3 shrink-0" />
                </a>
              </div>
              <div className="rounded-xl border border-slate-100 p-3.5">
                <p className="text-xs text-slate-500">Date & Time Slots</p>
                <p className="mt-0.5 font-bold text-[#0B1B3A]">{submittedBooking.date}</p>
                <p className="text-xs text-[#1D4ED8] font-medium">
                  {submittedBooking.timeSlotLabels.join(', ')} ({submittedBooking.durationHours} hrs)
                </p>
              </div>
              <div className="rounded-xl border border-slate-100 p-3.5">
                <p className="text-xs text-slate-500">Applicant</p>
                <p className="mt-0.5 font-bold text-[#0B1B3A]">{submittedBooking.applicantName}</p>
                <p className="text-xs text-slate-500">
                  {submittedBooking.applicantIdOrOrg} • {submittedBooking.email}
                </p>
              </div>
              <div className="rounded-xl border border-slate-100 p-3.5">
                <p className="text-xs text-slate-500">Total Estimated Fee</p>
                <p className="mt-0.5 font-display text-xl font-extrabold text-[#0B1B3A]">
                  RM{submittedBooking.totalPrice}
                </p>
                <p className="text-xs text-slate-500">
                  {submittedBooking.participants} participants • {submittedBooking.purpose}
                </p>
              </div>
            </div>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => onNavigate('my-bookings')}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[#1E40AF]"
              >
                <span>Track in My Bookings</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleStartAnother}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-[#0B1B3A] transition-colors hover:bg-slate-50"
              >
                <span>Make Another Booking</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 animate-fade-slide-up">
      {/* Page Title */}
      <div className="border-b border-slate-200 pb-6">
        <p className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
          Interactive Reservation Engine
        </p>
        <h1 className="mt-1 font-display text-3xl font-extrabold text-[#0B1B3A]">
          Book a Campus Facility
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">
          Complete the steps below. Real-time slot conflict protection prevents duplicate bookings
          for the same facility, date, and time slot.
        </p>
      </div>

      {/* Stepper Progress Indicator */}
      <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
        {[
          { num: '1', label: 'Facility', done: Boolean(selectedFacility) },
          { num: '2', label: 'Date', done: Boolean(selectedDate) },
          { num: '3', label: 'Time Slots', done: selectedSlotIds.length > 0 },
          {
            num: '4',
            label: 'Applicant Info',
            done: Boolean(formData.applicantName && formData.email && formData.purpose),
          },
          { num: '5', label: 'Price Calc', done: durationHours > 0 },
          { num: '6', label: 'Review & Submit', done: false },
        ].map((step) => (
          <div
            key={step.num}
            className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold ${
              step.done
                ? 'border-emerald-200 bg-emerald-50/70 text-emerald-800'
                : 'border-slate-200 bg-white text-slate-600'
            }`}
          >
            <span
              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                step.done ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-700'
              }`}
            >
              {step.done ? '✓' : step.num}
            </span>
            <span className="truncate">{step.label}</span>
          </div>
        ))}
      </div>

      {submitConflictError && (
        <div
          role="alert"
          className="mt-6 flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800"
        >
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
          <div>
            <p className="font-bold">Booking Conflict Prevented</p>
            <p className="mt-0.5 text-xs">{submitConflictError}</p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="mt-6 grid gap-8 lg:grid-cols-12">
        {/* Left Main Form Steps (1-4) */}
        <div className="space-y-6 lg:col-span-7">
          {/* STEP 1: Select Facility */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-[#1D4ED8]">
                <Building2 className="h-4.5 w-4.5" />
              </div>
              <div>
                <h2 className="font-display text-base font-bold text-[#0B1B3A]">
                  Step 1: Select Facility
                </h2>
                <p className="text-xs text-slate-500">Choose the venue you wish to reserve</p>
              </div>
            </div>

            <div className="mt-4">
              <label htmlFor="booking-facility" className="sr-only">
                Select Facility
              </label>
              <select
                id="booking-facility"
                value={selectedFacility?.id || ''}
                onChange={(e) => {
                  setSelectedFacilityId(e.target.value);
                  setSelectedSlotIds([]);
                }}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-[#0B1B3A] focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
              >
                {facilities.map((facility) => (
                  <option key={facility.id} value={facility.id}>
                    {facility.name} — {facility.category} (Cap: {facility.capacity}, RM
                    {facility.pricePerHour}/hr)
                  </option>
                ))}
              </select>
            </div>

            {selectedFacility && (
              <div className="mt-4 flex flex-col gap-4 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 sm:flex-row sm:items-center">
                <img
                  src={selectedFacility.image}
                  alt={selectedFacility.name}
                  className="h-20 w-full rounded-lg object-cover sm:w-32"
                />
                <div className="flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-display text-sm font-bold text-[#0B1B3A]">
                      {selectedFacility.name}
                    </h3>
                    <span className="rounded-lg bg-blue-100 px-2.5 py-0.5 text-xs font-bold text-[#1D4ED8]">
                      RM{selectedFacility.pricePerHour}/hour
                    </span>
                  </div>
                  <a
                    href={getFacilityMapUrl(selectedFacility)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-[#1D4ED8] hover:underline"
                  >
                    <MapPin className="h-3.5 w-3.5 shrink-0" />
                    <span>{selectedFacility.location}</span>
                    <ExternalLink className="h-3 w-3 shrink-0" />
                  </a>
                  <p className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-slate-700">
                    <Users className="h-3.5 w-3.5 text-[#1D4ED8]" />
                    Max Capacity: {selectedFacility.capacity} people • {selectedFacility.operatingHours}
                  </p>
                </div>
              </div>
            )}
            {errors.facility && (
              <p className="mt-2 text-xs font-medium text-rose-600">{errors.facility}</p>
            )}
          </section>

          {/* STEP 2: Select Booking Date */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-[#1D4ED8]">
                <Calendar className="h-4.5 w-4.5" />
              </div>
              <div>
                <h2 className="font-display text-base font-bold text-[#0B1B3A]">
                  Step 2: Select Booking Date
                </h2>
                <p className="text-xs text-slate-500">Pick your preferred event date</p>
              </div>
            </div>

            <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="flex-1">
                <label htmlFor="booking-date" className="sr-only">
                  Booking Date
                </label>
                <input
                  id="booking-date"
                  type="date"
                  min={getRelativeDate(0)}
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-[#0B1B3A] focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
                />
              </div>
              <div className="flex flex-wrap gap-2">
                {[
                  { label: 'Today', offset: 0 },
                  { label: 'Tomorrow', offset: 1 },
                  { label: '+2 Days', offset: 2 },
                  { label: '+3 Days', offset: 3 },
                ].map((quick) => {
                  const targetDate = getRelativeDate(quick.offset);
                  const active = selectedDate === targetDate;
                  return (
                    <button
                      key={quick.label}
                      type="button"
                      onClick={() => setSelectedDate(targetDate)}
                      className={`rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
                        active
                          ? 'bg-[#0B1B3A] text-white'
                          : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {quick.label}
                    </button>
                  );
                })}
              </div>
            </div>
            {errors.date && (
              <p className="mt-2 text-xs font-medium text-rose-600">{errors.date}</p>
            )}
          </section>

          {/* STEP 3: Available Time Slots */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-[#1D4ED8]">
                  <Clock className="h-4.5 w-4.5" />
                </div>
                <div>
                  <h2 className="font-display text-base font-bold text-[#0B1B3A]">
                    Step 3: Select Available Time Slots
                  </h2>
                  <p className="text-xs text-slate-500">
                    Click one or more available slots ({selectedDate})
                  </p>
                </div>
              </div>

              <span className="text-xs font-semibold text-[#1D4ED8]">
                {selectedSlotIds.length} selected ({durationHours} hrs)
              </span>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {TIME_SLOTS.map((slot) => {
                const conflict = slotMap[slot.id];
                const isBooked = Boolean(conflict);
                const isSelected = selectedSlotIds.includes(slot.id);

                return (
                  <button
                    key={slot.id}
                    type="button"
                    disabled={isBooked}
                    onClick={() => handleToggleSlot(slot.id)}
                    className={`flex flex-col items-start rounded-xl border p-4 text-left transition-all ${
                      isBooked
                        ? 'cursor-not-allowed border-rose-200 bg-rose-50/60 opacity-80'
                        : isSelected
                        ? 'border-[#1D4ED8] bg-blue-50/70 ring-2 ring-blue-500/20'
                        : 'border-slate-200 bg-white hover:border-blue-300 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex w-full items-center justify-between gap-2">
                      <span className="font-display text-sm font-bold text-[#0B1B3A]">
                        {slot.label}
                      </span>
                      {isBooked ? (
                        <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[11px] font-bold text-rose-800">
                          {conflict.status === 'Pending' ? 'Pending' : 'Booked'}
                        </span>
                      ) : isSelected ? (
                        <span className="rounded-full bg-[#1D4ED8] px-2 py-0.5 text-[11px] font-bold text-white">
                          Selected
                        </span>
                      ) : (
                        <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-800">
                          Available
                        </span>
                      )}
                    </div>
                    <p className="mt-1.5 text-xs text-slate-500">
                      {isBooked
                        ? `Reserved (${conflict.bookingId})`
                        : `${slot.hours} hours • RM${hourlyRate * slot.hours}`}
                    </p>
                  </button>
                );
              })}
            </div>
            {errors.slots && (
              <p className="mt-2.5 text-xs font-medium text-rose-600">{errors.slots}</p>
            )}
          </section>

          {/* STEP 4: Applicant & Event Information */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-[#1D4ED8]">
                  <User className="h-4.5 w-4.5" />
                </div>
                <div>
                  <h2 className="font-display text-base font-bold text-[#0B1B3A]">
                    Step 4: Booking Information
                  </h2>
                  <p className="text-xs text-slate-500">
                    Provide applicant details and event specifications
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleFillFromProfile}
                className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50/70 px-3 py-1.5 text-xs font-semibold text-[#1D4ED8] hover:bg-blue-100"
              >
                <UserPlus className="h-3.5 w-3.5" />
                <span>Use Profile ({activeProfile?.label})</span>
              </button>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="applicant-name"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Full Name *
                </label>
                <input
                  id="applicant-name"
                  type="text"
                  value={formData.applicantName}
                  onChange={(e) => {
                    setFormData({ ...formData, applicantName: e.target.value });
                    setErrors((prev) => ({ ...prev, applicantName: undefined }));
                  }}
                  placeholder="e.g., Muhammad Amirul Hakim"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-[#0B1B3A] focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
                />
                {errors.applicantName && (
                  <p className="mt-1 text-xs text-rose-600">{errors.applicantName}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="applicant-id"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Student/Staff ID or Organization *
                </label>
                <input
                  id="applicant-id"
                  type="text"
                  value={formData.applicantIdOrOrg}
                  onChange={(e) => {
                    setFormData({ ...formData, applicantIdOrOrg: e.target.value });
                    setErrors((prev) => ({ ...prev, applicantIdOrOrg: undefined }));
                  }}
                  placeholder="e.g., D2023104821 or Organization Name"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-[#0B1B3A] focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
                />
                {errors.applicantIdOrOrg && (
                  <p className="mt-1 text-xs text-rose-600">{errors.applicantIdOrOrg}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="applicant-email"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Email Address *
                </label>
                <input
                  id="applicant-email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => {
                    setFormData({ ...formData, email: e.target.value });
                    setErrors((prev) => ({ ...prev, email: undefined }));
                  }}
                  placeholder="name@siswa.upsi.edu.my"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-[#0B1B3A] focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
                />
                {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email}</p>}
              </div>

              <div>
                <label
                  htmlFor="applicant-phone"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Phone Number *
                </label>
                <input
                  id="applicant-phone"
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => {
                    setFormData({ ...formData, phone: e.target.value });
                    setErrors((prev) => ({ ...prev, phone: undefined }));
                  }}
                  placeholder="e.g., 017-4490312"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-[#0B1B3A] focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
                />
                {errors.phone && <p className="mt-1 text-xs text-rose-600">{errors.phone}</p>}
              </div>

              <div>
                <label
                  htmlFor="booking-participants"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Number of Participants * (Max: {selectedFacility?.capacity || 0})
                </label>
                <input
                  id="booking-participants"
                  type="number"
                  min={1}
                  max={selectedFacility?.capacity || 1000}
                  value={formData.participants}
                  onChange={(e) => {
                    setFormData({ ...formData, participants: e.target.value });
                    setErrors((prev) => ({ ...prev, participants: undefined }));
                  }}
                  placeholder={`1 – ${selectedFacility?.capacity || 100}`}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-[#0B1B3A] focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
                />
                {errors.participants && (
                  <p className="mt-1 text-xs text-rose-600">{errors.participants}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="booking-promo"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Promo Code (Optional)
                </label>
                <div className="mt-1.5 flex gap-2">
                  <input
                    id="booking-promo"
                    type="text"
                    value={promoCodeInput}
                    onChange={(e) => setPromoCodeInput(e.target.value)}
                    placeholder="e.g., VARSITY15"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm uppercase text-[#0B1B3A] focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleApplyPromo}
                    className="shrink-0 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-[#0B1B3A] hover:bg-slate-50"
                  >
                    Apply
                  </button>
                </div>
                {promoFeedback && (
                  <p
                    className={`mt-1 text-xs ${
                      appliedPromo ? 'text-emerald-700' : 'text-amber-700'
                    }`}
                  >
                    {promoFeedback}
                  </p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="booking-purpose"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Purpose of Booking *
                </label>
                <textarea
                  id="booking-purpose"
                  rows={3}
                  value={formData.purpose}
                  onChange={(e) => {
                    setFormData({ ...formData, purpose: e.target.value });
                    setErrors((prev) => ({ ...prev, purpose: undefined }));
                  }}
                  placeholder="Describe your event, tournament, seminar, or activity..."
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-[#0B1B3A] focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
                />
                {errors.purpose && (
                  <p className="mt-1 text-xs text-rose-600">{errors.purpose}</p>
                )}
              </div>
            </div>
          </section>
        </div>

        {/* Right Sticky Panel: Steps 5, 6 & 7 */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 space-y-5">
            {/* STEP 5: Price Calculation */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-[#1D4ED8]">
                  <Calculator className="h-4.5 w-4.5" />
                </div>
                <h2 className="font-display text-base font-bold text-[#0B1B3A]">
                  Step 5: Price Calculation
                </h2>
              </div>

              <div className="mt-4 space-y-2.5 text-sm">
                <div className="flex items-center justify-between text-slate-600">
                  <span>Hourly Rate</span>
                  <span className="font-semibold text-[#0B1B3A]">RM{hourlyRate}/hour</span>
                </div>
                <div className="flex items-center justify-between text-slate-600">
                  <span>Selected Duration</span>
                  <span className="font-semibold text-[#0B1B3A]">
                    {durationHours} {durationHours === 1 ? 'hour' : 'hours'} ({selectedSlotIds.length}{' '}
                    {selectedSlotIds.length === 1 ? 'slot' : 'slots'})
                  </span>
                </div>
                <div className="flex items-center justify-between text-slate-600">
                  <span>Subtotal</span>
                  <span className="font-semibold text-[#0B1B3A]">RM{subtotal}</span>
                </div>
                {appliedPromo && discountAmount > 0 && (
                  <div className="flex items-center justify-between text-emerald-700">
                    <span className="inline-flex items-center gap-1">
                      <Tag className="h-3.5 w-3.5" />
                      Promo ({appliedPromo.promoCode} • {appliedPromo.discountPercent}%)
                    </span>
                    <span className="font-semibold">-RM{discountAmount}</span>
                  </div>
                )}
                <div className="border-t border-slate-100 pt-3 flex items-center justify-between">
                  <span className="font-display text-base font-bold text-[#0B1B3A]">
                    Total Estimated Fee
                  </span>
                  <span className="font-display text-2xl font-extrabold text-[#1D4ED8]">
                    RM{totalPrice}
                  </span>
                </div>
              </div>
            </section>

            {/* STEP 6 & 7: Booking Summary & Submit */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-[#1D4ED8]">
                  <ClipboardCheck className="h-4.5 w-4.5" />
                </div>
                <h2 className="font-display text-base font-bold text-[#0B1B3A]">
                  Step 6: Booking Summary
                </h2>
              </div>

              <dl className="mt-4 space-y-2.5 text-xs">
                <div className="flex justify-between gap-4 border-b border-slate-100 pb-2">
                  <dt className="text-slate-500">Facility</dt>
                  <dd className="text-right font-semibold text-[#0B1B3A]">
                    {selectedFacility?.name || '—'}
                  </dd>
                </div>
                {selectedFacility && (
                  <div className="flex justify-between gap-4 border-b border-slate-100 pb-2">
                    <dt className="text-slate-500">Location</dt>
                    <dd className="text-right">
                      <a
                        href={getFacilityMapUrl(selectedFacility)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-end gap-1 font-semibold text-[#1D4ED8] hover:underline"
                      >
                        <span>{selectedFacility.location}</span>
                        <ExternalLink className="h-3 w-3 shrink-0" />
                      </a>
                    </dd>
                  </div>
                )}
                <div className="flex justify-between gap-4 border-b border-slate-100 pb-2">
                  <dt className="text-slate-500">Date</dt>
                  <dd className="text-right font-semibold text-[#0B1B3A]">
                    {selectedDate || '—'}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 border-b border-slate-100 pb-2">
                  <dt className="text-slate-500">Time Slots</dt>
                  <dd className="text-right font-semibold text-[#1D4ED8]">
                    {selectedSlotObjects.length > 0
                      ? selectedSlotObjects.map((s) => s.label).join(', ')
                      : 'None selected'}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 border-b border-slate-100 pb-2">
                  <dt className="text-slate-500">Applicant</dt>
                  <dd className="text-right font-semibold text-[#0B1B3A]">
                    {formData.applicantName || '—'}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 border-b border-slate-100 pb-2">
                  <dt className="text-slate-500">ID / Organization</dt>
                  <dd className="text-right font-semibold text-[#0B1B3A]">
                    {formData.applicantIdOrOrg || '—'}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 border-b border-slate-100 pb-2">
                  <dt className="text-slate-500">Participants</dt>
                  <dd className="text-right font-semibold text-[#0B1B3A]">
                    {formData.participants ? `${formData.participants} people` : '—'}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500">Initial Status</dt>
                  <dd className="text-right font-semibold text-amber-700">Pending Approval</dd>
                </div>
              </dl>

              <button
                type="submit"
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0B1B3A] to-[#1D4ED8] px-5 py-3.5 text-sm font-bold text-white shadow-md transition-all hover:opacity-95"
              >
                <Sparkles className="h-4 w-4" />
                <span>Step 7: Submit Booking Request</span>
              </button>

              <p className="mt-2.5 text-center text-[11px] text-slate-400">
                No payment required now. Confirmation & Booking ID are generated immediately.
              </p>
            </section>
          </div>
        </div>
      </form>
    </div>
  );
}
