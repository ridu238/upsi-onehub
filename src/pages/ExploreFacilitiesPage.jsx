import React, { useMemo } from 'react';
import { Search, SlidersHorizontal, X, Building2 } from 'lucide-react';
import { QUICK_CATEGORY_FILTERS } from '../data/seedData';
import FacilityCard from '../components/FacilityCard';

export default function ExploreFacilitiesPage({
  facilities,
  searchQuery,
  setSearchQuery,
  selectedCategory,
  setSelectedCategory,
  sortBy,
  setSortBy,
  onViewFacility,
  onBookFacility,
}) {
  // Combine quick category groups + individual facility categories cleanly
  const filterOptions = useMemo(() => {
    const uniqueRawCategories = Array.from(new Set(facilities.map((f) => f.category)));
    const quickIds = QUICK_CATEGORY_FILTERS.map((q) => q.id);
    const extraCategories = uniqueRawCategories.filter(
      (cat) => !quickIds.includes(cat)
    );
    return ['All', ...quickIds, ...extraCategories];
  }, [facilities]);

  const filteredFacilities = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const quickGroup = QUICK_CATEGORY_FILTERS.find((q) => q.id === selectedCategory);

    const filtered = facilities.filter((facility) => {
      const matchesCategory =
        selectedCategory === 'All' ||
        (quickGroup
          ? quickGroup.matchCategories.includes(facility.category)
          : facility.category === selectedCategory);

      const matchesQuery =
        !query ||
        facility.name.toLowerCase().includes(query) ||
        facility.category.toLowerCase().includes(query) ||
        facility.location.toLowerCase().includes(query) ||
        facility.description.toLowerCase().includes(query);

      return matchesCategory && matchesQuery;
    });

    const sorted = [...filtered];
    switch (sortBy) {
      case 'price-asc':
        sorted.sort((a, b) => a.pricePerHour - b.pricePerHour);
        break;
      case 'price-desc':
        sorted.sort((a, b) => b.pricePerHour - a.pricePerHour);
        break;
      case 'capacity-desc':
        sorted.sort((a, b) => b.capacity - a.capacity);
        break;
      case 'name-asc':
        sorted.sort((a, b) => a.name.localeCompare(b.name));
        break;
      default:
        sorted.sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
        break;
    }

    return sorted;
  }, [facilities, searchQuery, selectedCategory, sortBy]);

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSortBy('recommended');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 animate-fade-slide-up">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
            UPSI Facility Directory
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-[#0B1B3A]">
            Explore Campus Facilities
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Browse verified halls, sports arenas, auditoriums, seminar rooms, and outdoor venues.
          </p>
        </div>

        <div className="text-sm font-medium text-slate-600">
          Showing{' '}
          <span className="font-bold text-[#0B1B3A]">{filteredFacilities.length}</span> of{' '}
          <span className="font-bold text-[#0B1B3A]">{facilities.length}</span> facilities
        </div>
      </div>

      {/* Search & Sort Toolbar */}
      <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by facility name, category, or campus location..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-10 pr-9 text-sm text-slate-900 placeholder-slate-400 transition-colors focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2.5">
            <SlidersHorizontal className="h-4 w-4 text-slate-500" />
            <label htmlFor="facility-sort" className="text-xs font-semibold text-slate-600">
              Sort:
            </label>
            <select
              id="facility-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-transparent text-sm font-medium text-[#0B1B3A] focus:outline-none"
            >
              <option value="recommended">Featured First</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="capacity-desc">Capacity: Largest First</option>
              <option value="name-asc">Name: A to Z</option>
            </select>
          </div>

          {(searchQuery || selectedCategory !== 'All' || sortBy !== 'recommended') && (
            <button
              type="button"
              onClick={clearFilters}
              className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 hover:text-[#0B1B3A]"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="mt-4 flex flex-wrap gap-2">
        {filterOptions.map((cat) => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
                active
                  ? 'bg-[#0B1B3A] text-white shadow-xs'
                  : 'border border-slate-200 bg-white text-slate-600 hover:border-blue-200 hover:text-[#1D4ED8]'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Facility Cards Grid */}
      {filteredFacilities.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-[#1D4ED8]">
            <Building2 className="h-6 w-6" />
          </div>
          <h2 className="mt-4 font-display text-lg font-bold text-[#0B1B3A]">
            No matching facilities found
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Try clearing your search terms or selecting a different category filter.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-5 rounded-xl bg-[#1D4ED8] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1E40AF]"
          >
            Show All Facilities
          </button>
        </div>
      ) : (
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredFacilities.map((facility) => (
            <FacilityCard
              key={facility.id}
              facility={facility}
              onViewDetails={onViewFacility}
              onBookNow={onBookFacility}
            />
          ))}
        </div>
      )}
    </div>
  );
}
