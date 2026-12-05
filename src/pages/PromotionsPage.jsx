import React, { useState } from 'react';
import { Tag, Calendar, ArrowRight, Copy, Check, Sparkles } from 'lucide-react';
import { PROMOTION_CATEGORIES } from '../data/seedData';

export default function PromotionsPage({ promotions, onBookWithPromo }) {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [copiedId, setCopiedId] = useState(null);

  const categories = ['All', ...PROMOTION_CATEGORIES];

  const filteredPromotions =
    selectedCategory === 'All'
      ? promotions
      : promotions.filter((p) => p.category === selectedCategory);

  const handleCopyCode = (promo) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(promo.promoCode).catch(() => {});
    }
    setCopiedId(promo.id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 animate-fade-slide-up">
      {/* Header Banner */}
      <div className="overflow-hidden rounded-3xl bg-gradient-to-r from-[#081226] via-[#0B1B3A] to-[#1D4ED8] p-8 text-white shadow-lg sm:p-10">
        <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-blue-200">
          <Sparkles className="h-3.5 w-3.5" />
          <span>Campus Packages & Seasonal Offers</span>
        </div>
        <h1 className="mt-3 font-display text-3xl font-extrabold sm:text-4xl">
          UPSI OneHub Promotions
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-blue-100 sm:text-base">
          Unlock student club discounts, full-day symposium packages, sports league passes, and
          university event bundles. Apply any promo code directly during booking.
        </p>
      </div>

      {/* Category Filter Tabs */}
      <div className="mt-6 flex flex-wrap gap-2">
        {categories.map((cat) => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition-all ${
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

      {/* Promotions Grid */}
      {filteredPromotions.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="font-display text-lg font-bold text-[#0B1B3A]">
            No active promotions in this category
          </p>
          <button
            type="button"
            onClick={() => setSelectedCategory('All')}
            className="mt-4 rounded-xl bg-[#1D4ED8] px-4 py-2 text-xs font-semibold text-white"
          >
            View All Promotions
          </button>
        </div>
      ) : (
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          {filteredPromotions.map((promo) => (
            <article
              key={promo.id}
              className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-lg"
            >
              <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-100">
                <img
                  src={promo.image}
                  alt={promo.title}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B1B3A]/70 via-transparent to-transparent" />
                <div className="absolute left-4 top-4 flex flex-wrap gap-2">
                  <span className="rounded-full bg-[#1D4ED8] px-3 py-1 text-xs font-bold text-white shadow-sm">
                    {promo.badge}
                  </span>
                </div>
                <div className="absolute bottom-3.5 left-4 right-4 flex items-center justify-between text-xs text-white">
                  <span className="inline-flex items-center gap-1.5 font-semibold">
                    <Tag className="h-3.5 w-3.5 text-blue-300" />
                    {promo.category}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-black/40 px-2.5 py-0.5 backdrop-blur-xs">
                    <Calendar className="h-3 w-3" />
                    Valid until {promo.validUntil}
                  </span>
                </div>
              </div>

              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <h2 className="font-display text-xl font-bold text-[#0B1B3A]">
                    {promo.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {promo.description}
                  </p>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                  <div className="flex items-center gap-2">
                    <span className="rounded-xl border border-blue-200 bg-blue-50 px-3 py-1.5 font-mono text-xs font-bold text-[#1D4ED8]">
                      {promo.promoCode}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopyCode(promo)}
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
                    >
                      {copiedId === promo.id ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-600" />
                          <span className="text-emerald-700">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => onBookWithPromo(promo)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B1B3A] px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#1D4ED8]"
                  >
                    <span>{promo.ctaText || 'Book Now'}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
