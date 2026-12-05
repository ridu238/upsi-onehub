import React from 'react';
import { Building2, Mail, Phone, MapPin, ExternalLink } from 'lucide-react';

export default function Footer({ onNavigate, dbMode = 'local' }) {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-[#0B1B3A] text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1D4ED8] text-white">
                <Building2 className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-display text-lg font-extrabold text-white">UPSI OneHub</h2>
                <p className="text-xs text-blue-200">
                  Centralized Facility Management & Booking System
                </p>
              </div>
            </div>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-300">
              Official prototype platform connecting UPSI students, staff, and external partners to
              university arenas, halls, auditoriums, seminar rooms, and outdoor sports venues.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-blue-300">
              Platform Navigation
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              {[
                { id: 'home', label: 'Home' },
                { id: 'explore', label: 'Explore Facilities' },
                { id: 'book', label: 'Book Now' },
                { id: 'promotions', label: 'Promotions' },
                { id: 'my-bookings', label: 'My Bookings' },
                { id: 'admin', label: 'Admin Dashboard' },
              ].map((link) => (
                <li key={link.id}>
                  <button
                    type="button"
                    onClick={() => onNavigate(link.id)}
                    className="text-slate-300 transition-colors hover:text-white"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-blue-300">
              Facility Operations Desk
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm text-slate-300">
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" />
                <a
                  href="https://www.google.com/maps/search/?api=1&query=Universiti+Pendidikan+Sultan+Idris+35900+Tanjong+Malim+Perak"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-start gap-1 text-slate-300 transition-colors hover:text-white hover:underline"
                >
                  <span>Universiti Pendidikan Sultan Idris, 35900 Tanjong Malim, Perak</span>
                  <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-400" />
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 shrink-0 text-blue-400" />
                <span>+605-450 6000</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 shrink-0 text-blue-400" />
                <span>onehub@upsi.edu.my</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row">
          <p>© {new Date().getFullYear()} UPSI OneHub Prototype. All rights reserved.</p>
          <p className="inline-flex items-center gap-2">
            <span
              className={`h-2 w-2 rounded-full ${
                dbMode === 'cloud'
                  ? 'bg-emerald-400'
                  : dbMode === 'connecting'
                  ? 'bg-amber-400'
                  : 'bg-slate-400'
              }`}
            />
            <span>
              {dbMode === 'cloud'
                ? 'Cloud Firestore Connected (Live Real-Time Sync)'
                : dbMode === 'connecting'
                ? 'Connecting to Cloud Firestore...'
                : 'Local Cache Active (Offline Fallback)'}
            </span>
          </p>
        </div>
      </div>
    </footer>
  );
}
