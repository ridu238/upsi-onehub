import React, { useState } from 'react';
import {
  ArrowLeft,
  MapPin,
  Users,
  Clock,
  CheckCircle2,
  CalendarCheck,
  Wrench,
  AlertCircle,
  ExternalLink,
} from 'lucide-react';
import { TIME_SLOTS, getRelativeDate, getFacilityMapUrl } from '../data/seedData';
import { getBookedSlotMap } from '../utils/storage';

export default function FacilityDetailsPage({
  facility,
  bookings,
  onBack,
  onBookNow,
}) {
  const galleryImages =
    facility?.gallery && facility.gallery.length > 0
      ? facility.gallery
      : [facility?.image];

  const [selectedImage, setSelectedImage] = useState(galleryImages[0]);
  const [previewDate, setPreviewDate] = useState(getRelativeDate(1));

  if (!facility) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold text-[#0B1B3A]">Facility Not Found</h1>
        <p className="mt-2 text-sm text-slate-600">
          The requested facility could not be located.
        </p>
        <button
          type="button"
          onClick={onBack}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#1D4ED8] px-5 py-2.5 text-sm font-semibold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Facilities
        </button>
      </div>
    );
  }

  const slotMap = getBookedSlotMap(bookings, facility.id, previewDate);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 animate-fade-slide-up">
      {/* Breadcrumb / Back */}
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-blue-200 hover:text-[#1D4ED8]"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to Explore Facilities</span>
      </button>

      <div className="mt-6 grid gap-8 lg:grid-cols-12">
        {/* Left Column: Gallery & Details */}
        <div className="lg:col-span-7 space-y-6">
          {/* Image Gallery */}
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-3 shadow-xs">
            <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-slate-100">
              <img
                src={selectedImage || facility.image}
                alt={facility.name}
                className="h-full w-full object-cover"
              />
              <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3.5 py-1 text-xs font-bold text-[#0B1B3A] shadow-sm">
                {facility.category}
              </span>
            </div>

            {galleryImages.length > 1 && (
              <div className="mt-3 grid grid-cols-3 gap-3">
                {galleryImages.map((imgUrl, idx) => {
                  const active = (selectedImage || facility.image) === imgUrl;
                  return (
                    <button
                      key={`${imgUrl}-${idx}`}
                      type="button"
                      onClick={() => setSelectedImage(imgUrl)}
                      className={`overflow-hidden rounded-xl border-2 transition-all ${
                        active
                          ? 'border-[#1D4ED8] ring-2 ring-blue-500/20'
                          : 'border-transparent opacity-75 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={imgUrl}
                        alt={`${facility.name} view ${idx + 1}`}
                        className="aspect-[16/10] w-full object-cover"
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Description & Equipment */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
                  {facility.category}
                </span>
                <h1 className="mt-1 font-display text-2xl font-extrabold text-[#0B1B3A] sm:text-3xl">
                  {facility.name}
                </h1>
              </div>
              <div className="rounded-2xl bg-blue-50 px-4 py-2 text-right">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#1D4ED8]">
                  Rental Rate
                </p>
                <p className="font-display text-xl font-extrabold text-[#0B1B3A]">
                  RM{facility.pricePerHour}
                  <span className="text-xs font-medium text-slate-500">/hour</span>
                </p>
              </div>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-slate-600">{facility.description}</p>

            {/* Key Info Grid */}
            <div className="mt-6 grid gap-4 border-t border-slate-100 pt-6 sm:grid-cols-3">
              <div className="rounded-xl bg-slate-50 p-3.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                  <MapPin className="h-4 w-4 text-[#1D4ED8]" />
                  <span>Location</span>
                </div>
                <p className="mt-1.5 text-sm font-semibold text-[#0B1B3A]">{facility.location}</p>
                <a
                  href={getFacilityMapUrl(facility)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#1D4ED8] hover:underline"
                >
                  <span>Open in Google Maps</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>

              <div className="rounded-xl bg-slate-50 p-3.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                  <Users className="h-4 w-4 text-[#1D4ED8]" />
                  <span>Max Capacity</span>
                </div>
                <p className="mt-1.5 text-sm font-semibold text-[#0B1B3A]">
                  {facility.capacity} people
                </p>
              </div>

              <div className="rounded-xl bg-slate-50 p-3.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                  <Clock className="h-4 w-4 text-[#1D4ED8]" />
                  <span>Operating Hours</span>
                </div>
                <p className="mt-1.5 text-sm font-semibold text-[#0B1B3A]">
                  {facility.operatingHours}
                </p>
              </div>
            </div>

            {/* Available Equipment */}
            <div className="mt-6 border-t border-slate-100 pt-6">
              <h2 className="flex items-center gap-2 font-display text-base font-bold text-[#0B1B3A]">
                <Wrench className="h-4 w-4 text-[#1D4ED8]" />
                <span>Available Equipment & Amenities</span>
              </h2>
              <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                {(facility.equipment || []).map((item) => (
                  <div
                    key={item}
                    className="flex items-center gap-2.5 rounded-xl border border-slate-100 bg-slate-50/60 px-3.5 py-2.5 text-sm text-slate-700"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Live Booking Availability & Book CTA */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div>
              <h2 className="font-display text-lg font-bold text-[#0B1B3A]">
                Booking Availability
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Check real-time slot status before proceeding to reservation.
              </p>
            </div>

            <div>
              <label
                htmlFor="preview-availability-date"
                className="block text-xs font-semibold text-slate-700"
              >
                Select Date to Inspect Slots
              </label>
              <input
                id="preview-availability-date"
                type="date"
                min={getRelativeDate(0)}
                value={previewDate}
                onChange={(e) => setPreviewDate(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-[#0B1B3A] focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="space-y-2.5">
              {TIME_SLOTS.map((slot) => {
                const conflict = slotMap[slot.id];
                const isTaken = Boolean(conflict);
                return (
                  <div
                    key={slot.id}
                    className={`flex items-center justify-between rounded-xl border px-4 py-3 ${
                      isTaken
                        ? 'border-rose-200 bg-rose-50/60'
                        : 'border-emerald-200 bg-emerald-50/50'
                    }`}
                  >
                    <div>
                      <p className="text-sm font-semibold text-[#0B1B3A]">{slot.label}</p>
                      <p className="text-xs text-slate-500">
                        {slot.hours} hours • RM{facility.pricePerHour * slot.hours}
                      </p>
                    </div>
                    {isTaken ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-1 text-xs font-semibold text-rose-800">
                        <AlertCircle className="h-3.5 w-3.5" />
                        {conflict.status === 'Pending' ? 'Pending' : 'Booked'}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-800">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Available
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => onBookNow(facility.id, previewDate)}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0B1B3A] to-[#1D4ED8] px-5 py-3.5 text-sm font-bold text-white shadow-md transition-all hover:opacity-95"
            >
              <CalendarCheck className="h-4.5 w-4.5" />
              <span>Book Now</span>
            </button>

            <p className="text-center text-xs text-slate-400">
              Instant booking reference generated • Admin approval workflow
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
