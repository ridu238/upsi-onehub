import React, { useState } from 'react';
import {
  Search,
  ArrowRight,
  Building2,
  CalendarCheck,
  CheckCircle2,
  Sparkles,
  Trophy,
  Landmark,
  GraduationCap,
  Presentation,
  Trees,
  Tag,
} from 'lucide-react';
import { QUICK_CATEGORY_FILTERS } from '../data/seedData';
import FacilityCard from '../components/FacilityCard';

const CATEGORY_ICONS = {
  'Sports Arena': Trophy,
  'Hall & Auditorium': Landmark,
  'Faculty Buildings': GraduationCap,
  'Seminar Rooms': Presentation,
  'Outdoor Facilities': Trees,
};

export default function HomePage({
  facilities,
  bookings,
  promotions,
  onSearchFacilities,
  onSelectQuickCategory,
  onNavigate,
  onViewFacility,
  onBookFacility,
  onBookWithPromo,
}) {
  const [searchInput, setSearchInput] = useState('');

  const featuredFacilities = facilities.filter((f) => f.featured).slice(0, 4);
  const displayFeatured =
    featuredFacilities.length >= 3 ? featuredFacilities : facilities.slice(0, 3);

  const totalBookings = bookings.length;
  const approvedBookings = bookings.filter((b) => b.status === 'Approved').length;
  const pendingBookings = bookings.filter((b) => b.status === 'Pending').length;
  const totalCapacity = facilities.reduce((sum, f) => sum + Number(f.capacity || 0), 0);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    onSearchFacilities(searchInput.trim());
  };

  return (
    <div className="animate-fade-slide-up">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#081226] via-[#0B1B3A] to-[#132954] text-white">
        {/* Subtle geometric accent */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-[#1D4ED8]/25 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-1/4 h-72 w-72 rounded-full bg-blue-500/15 blur-3xl"
        />

        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-blue-400/30 bg-blue-500/10 px-3.5 py-1.5 text-xs font-semibold text-blue-200">
                <Sparkles className="h-3.5 w-3.5 text-blue-300" />
                <span>Universiti Pendidikan Sultan Idris • Centralized Facility Platform</span>
              </div>

              <h1 className="mt-5 font-display text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
                Discover. Explore.{' '}
                <span className="bg-gradient-to-r from-blue-300 to-sky-200 bg-clip-text text-transparent">
                  Book.
                </span>
              </h1>

              <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-200 sm:text-lg">
                UPSI OneHub unifies campus venue discovery, real-time slot availability, transparent
                rate calculations, and administrative approvals in one modern reservation portal for
                students, staff, and external organizations.
              </p>

              {/* Hero Search Bar */}
              <form
                onSubmit={handleHeroSearch}
                className="mt-7 flex flex-col gap-2.5 rounded-2xl bg-white p-2 shadow-xl sm:flex-row sm:items-center"
              >
                <div className="flex flex-1 items-center gap-3 px-3">
                  <Search className="h-5 w-5 shrink-0 text-slate-400" />
                  <input
                    type="text"
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    placeholder="Search Dewan SITC, Sports Bowl, Seminar Room..."
                    className="w-full py-2 text-sm text-slate-900 placeholder-slate-400 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1E40AF]"
                >
                  <span>Search Facilities</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>

              {/* Hero Actions */}
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('explore')}
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-[#0B1B3A] shadow-sm transition-all hover:bg-blue-50"
                >
                  <span>Explore Facilities</span>
                  <ArrowRight className="h-4 w-4 text-[#1D4ED8]" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('book')}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur-sm transition-all hover:bg-white/20"
                >
                  <CalendarCheck className="h-4 w-4" />
                  <span>Start a Booking</span>
                </button>
              </div>
            </div>

            {/* Hero Visual Summary Panel */}
            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-2xl border border-white/15 bg-white/10 p-3 backdrop-blur-md">
                <div className="relative overflow-hidden rounded-xl">
                  <img
                    src="/images/dewan-sitc.jpg"
                    alt="Dewan SITC UPSI"
                    className="h-56 w-full object-cover sm:h-64"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#081226]/85 via-transparent to-transparent" />
                  <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between text-white">
                    <div>
                      <span className="rounded-full bg-[#1D4ED8] px-2.5 py-0.5 text-[11px] font-semibold">
                        Most Popular Venue
                      </span>
                      <p className="mt-1 font-display text-lg font-bold">Dewan SITC</p>
                      <p className="text-xs text-slate-200">Up to 800 guests • RM300/hour</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onBookFacility('fac-dewan-sitc')}
                      className="rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-[#0B1B3A] transition-colors hover:bg-blue-50"
                    >
                      Book
                    </button>
                  </div>
                </div>

                {/* Live Booking Stats Grid inside Hero */}
                <div className="mt-3 grid grid-cols-2 gap-2.5">
                  <div className="rounded-xl bg-white/10 p-3.5">
                    <p className="text-xs text-blue-200">Active Facilities</p>
                    <p className="mt-1 font-display text-2xl font-extrabold text-white">
                      {facilities.length}
                    </p>
                  </div>
                  <div className="rounded-xl bg-white/10 p-3.5">
                    <p className="text-xs text-blue-200">Total Bookings</p>
                    <p className="mt-1 font-display text-2xl font-extrabold text-white">
                      {totalBookings}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Category Filters */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
              Browse by Space Type
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold text-[#0B1B3A]">
              Quick Category Filters
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('explore')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] hover:underline"
          >
            <span>View all {facilities.length} facilities</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {QUICK_CATEGORY_FILTERS.map((cat) => {
            const Icon = CATEGORY_ICONS[cat.label] || Building2;
            const matchCount = facilities.filter((f) =>
              cat.matchCategories.includes(f.category)
            ).length;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelectQuickCategory(cat.id)}
                className="group flex flex-col items-start rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#1D4ED8]/40 hover:bg-blue-50/40 hover:shadow-md"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#1D4ED8] transition-colors group-hover:bg-[#1D4ED8] group-hover:text-white">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-3 font-display text-sm font-bold text-[#0B1B3A]">
                  {cat.label}
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  {matchCount} {matchCount === 1 ? 'venue' : 'venues'} available
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Booking Statistics Strip */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#1D4ED8]">
              <Building2 className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">Managed Venues</p>
              <p className="font-display text-2xl font-extrabold text-[#0B1B3A]">
                {facilities.length} Spaces
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-[#0B1B3A]">
              <CalendarCheck className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">Total Reservations</p>
              <p className="font-display text-2xl font-extrabold text-[#0B1B3A]">
                {totalBookings} Requests
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">Approved & Pending</p>
              <p className="font-display text-2xl font-extrabold text-[#0B1B3A]">
                {approvedBookings} / {pendingBookings}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
              <Sparkles className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">Combined Capacity</p>
              <p className="font-display text-2xl font-extrabold text-[#0B1B3A]">
                {totalCapacity.toLocaleString()} Guests
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Facilities */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
              Top Campus Venues
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold text-[#0B1B3A] sm:text-3xl">
              Featured Facilities
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('explore')}
            className="inline-flex items-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-[#0B1B3A] transition-colors hover:border-blue-200 hover:bg-blue-50/50 hover:text-[#1D4ED8]"
          >
            <span>Explore Facilities</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {displayFeatured.slice(0, 3).map((facility) => (
            <FacilityCard
              key={facility.id}
              facility={facility}
              onViewDetails={onViewFacility}
              onBookNow={onBookFacility}
            />
          ))}
        </div>
      </section>

      {/* Latest Promotions */}
      <section className="mx-auto max-w-7xl px-4 pb-8 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-slate-200 bg-gradient-to-br from-white via-blue-50/30 to-slate-50 p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
                Campus Packages & Discounts
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold text-[#0B1B3A]">
                Latest Promotions
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('promotions')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] hover:underline"
            >
              <span>See all {promotions.length} offers</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-6 grid gap-5 md:grid-cols-2">
            {promotions.slice(0, 2).map((promo) => (
              <div
                key={promo.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition-all hover:border-blue-200 hover:shadow-md sm:flex-row"
              >
                <div className="relative h-44 w-full shrink-0 bg-slate-100 sm:h-auto sm:w-44">
                  <img
                    src={promo.image}
                    alt={promo.title}
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute left-3 top-3 rounded-full bg-[#0B1B3A]/90 px-2.5 py-1 text-[11px] font-bold text-white">
                    {promo.badge}
                  </span>
                </div>
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#1D4ED8]">
                      <Tag className="h-3.5 w-3.5" />
                      <span>{promo.category}</span>
                    </div>
                    <h3 className="mt-1.5 font-display text-base font-bold text-[#0B1B3A]">
                      {promo.title}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600">
                      {promo.description}
                    </p>
                  </div>
                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                    <span className="rounded-lg bg-blue-50 px-2.5 py-1 font-mono text-xs font-bold text-[#1D4ED8]">
                      {promo.promoCode}
                    </span>
                    <button
                      type="button"
                      onClick={() => onBookWithPromo(promo)}
                      className="inline-flex items-center gap-1 rounded-xl bg-[#0B1B3A] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1D4ED8]"
                    >
                      <span>{promo.ctaText || 'Claim Offer'}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
