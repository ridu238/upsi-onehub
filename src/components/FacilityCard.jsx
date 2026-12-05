import React from 'react';
import { Users, MapPin, ArrowRight, CalendarCheck, ExternalLink } from 'lucide-react';
import { getFacilityMapUrl } from '../data/seedData';

export default function FacilityCard({ facility, onViewDetails, onBookNow }) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg">
      {/* Image Header */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
        <img
          src={facility.image}
          alt={facility.name}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          onError={(e) => {
            e.currentTarget.style.display = 'none';
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B1B3A]/60 via-transparent to-transparent opacity-70" />
        <div className="absolute left-3.5 top-3.5 flex items-center gap-2">
          <span className="rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-[#0B1B3A] shadow-sm backdrop-blur-sm">
            {facility.category}
          </span>
        </div>
        <div className="absolute bottom-3.5 right-3.5 rounded-xl bg-[#0B1B3A]/90 px-3 py-1.5 text-xs font-bold text-white backdrop-blur-sm">
          RM{facility.pricePerHour}
          <span className="font-normal text-blue-200">/hour</span>
        </div>
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-lg font-bold text-[#0B1B3A] transition-colors group-hover:text-[#1D4ED8]">
          {facility.name}
        </h3>

        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <Users className="h-3.5 w-3.5 text-[#1D4ED8]" />
            {facility.capacity} people
          </span>
          <a
            href={getFacilityMapUrl(facility)}
            target="_blank"
            rel="noopener noreferrer"
            title={`Open ${facility.location} in Google Maps`}
            className="inline-flex items-center gap-1.5 text-[#1D4ED8] hover:underline"
          >
            <MapPin className="h-3.5 w-3.5 shrink-0" />
            <span className="line-clamp-1">{facility.location}</span>
            <ExternalLink className="h-3 w-3 shrink-0" />
          </a>
        </div>

        <p className="mt-3 line-clamp-2 flex-1 text-sm leading-relaxed text-slate-600">
          {facility.description}
        </p>

        {/* Actions */}
        <div className="mt-5 grid grid-cols-2 gap-2.5 pt-3 border-t border-slate-100">
          <button
            type="button"
            onClick={() => onViewDetails(facility.id)}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-[#0B1B3A] transition-colors hover:border-blue-200 hover:bg-blue-50/50 hover:text-[#1D4ED8]"
          >
            <span>View Details</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onBookNow(facility.id)}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#1D4ED8] px-3 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#1E40AF]"
          >
            <CalendarCheck className="h-3.5 w-3.5" />
            <span>Book Now</span>
          </button>
        </div>
      </div>
    </article>
  );
}
