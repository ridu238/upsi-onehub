import React, { useState, useRef, useEffect } from 'react';
import {
  Building2,
  Bell,
  ChevronDown,
  Menu,
  X,
  UserCheck,
  ShieldCheck,
  CheckCheck,
  RotateCcw,
} from 'lucide-react';
import { DEMO_PROFILES } from '../data/seedData';

const NAV_ITEMS = [
  { id: 'home', label: 'Home' },
  { id: 'explore', label: 'Explore Facilities' },
  { id: 'book', label: 'Book Now' },
  { id: 'promotions', label: 'Promotions' },
  { id: 'my-bookings', label: 'My Bookings' },
  { id: 'admin', label: 'Admin Dashboard' },
];

export default function Navbar({
  currentPage,
  onNavigate,
  activeProfile,
  onSelectProfile,
  notifications,
  onMarkAllRead,
  onResetDemo,
  pendingCount,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [notifMenuOpen, setNotifMenuOpen] = useState(false);

  const profileRef = useRef(null);
  const notifRef = useRef(null);

  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    function handleClickOutside(event) {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileMenuOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setNotifMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleNavClick = (pageId) => {
    onNavigate(pageId);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        {/* Brand */}
        <button
          type="button"
          onClick={() => handleNavClick('home')}
          className="group flex items-center gap-3 text-left focus:outline-none"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#0B1B3A] to-[#1D4ED8] text-white shadow-sm transition-transform duration-200 group-hover:scale-105">
            <Building2 className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-display text-lg font-extrabold tracking-tight text-[#0B1B3A]">
                UPSI <span className="text-[#1D4ED8]">OneHub</span>
              </span>
            </div>
            <p className="hidden text-[11px] font-medium text-slate-500 sm:block">
              Campus Facility Portal
            </p>
          </div>
        </button>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const isActive =
              currentPage === item.id ||
              (item.id === 'explore' && currentPage === 'facility-details');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`relative flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-150 ${
                  isActive
                    ? 'bg-blue-50 text-[#1D4ED8]'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-[#0B1B3A]'
                }`}
              >
                <span>{item.label}</span>
                {item.id === 'admin' && pendingCount > 0 && (
                  <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-100 px-1.5 text-[11px] font-bold text-amber-800">
                    {pendingCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Utility Controls */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Notification Bell */}
          <div className="relative" ref={notifRef}>
            <button
              type="button"
              onClick={() => {
                setNotifMenuOpen((prev) => !prev);
                setProfileMenuOpen(false);
              }}
              aria-label="Notifications"
              className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:border-blue-200 hover:bg-blue-50/50 hover:text-[#1D4ED8]"
            >
              <Bell className="h-4.5 w-4.5" />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#1D4ED8] px-1 text-[10px] font-bold text-white ring-2 ring-white">
                  {unreadCount}
                </span>
              )}
            </button>

            {notifMenuOpen && (
              <div className="absolute right-0 mt-2 w-80 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl sm:w-96">
                <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                  <div>
                    <h3 className="text-sm font-bold text-[#0B1B3A]">Notifications</h3>
                    <p className="text-xs text-slate-500">
                      {unreadCount > 0 ? `${unreadCount} unread updates` : 'All caught up'}
                    </p>
                  </div>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={onMarkAllRead}
                      className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-[#1D4ED8] hover:bg-blue-50"
                    >
                      <CheckCheck className="h-3.5 w-3.5" />
                      Mark all read
                    </button>
                  )}
                </div>
                <div className="max-h-80 divide-y divide-slate-100 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="px-4 py-8 text-center text-sm text-slate-500">
                      No notifications yet.
                    </div>
                  ) : (
                    notifications.slice(0, 8).map((notif) => (
                      <div
                        key={notif.id}
                        className={`px-4 py-3 transition-colors ${
                          notif.read ? 'bg-white' : 'bg-blue-50/40'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-xs font-semibold text-[#0B1B3A]">{notif.title}</p>
                          {!notif.read && (
                            <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#1D4ED8]" />
                          )}
                        </div>
                        <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                          {notif.message}
                        </p>
                        <p className="mt-1 text-[11px] text-slate-400">
                          {new Date(notif.timestamp).toLocaleString([], {
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Profile / Role Switcher */}
          <div className="relative" ref={profileRef}>
            <button
              type="button"
              onClick={() => {
                setProfileMenuOpen((prev) => !prev);
                setNotifMenuOpen(false);
              }}
              className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white py-1.5 pl-2 pr-3 text-left transition-colors hover:border-blue-200 hover:bg-slate-50"
            >
              <div
                className={`flex h-7 w-7 items-center justify-center rounded-lg text-xs font-bold text-white ${
                  activeProfile.role === 'admin'
                    ? 'bg-gradient-to-br from-[#0B1B3A] to-[#1D4ED8]'
                    : 'bg-[#1D4ED8]'
                }`}
              >
                {activeProfile.role === 'admin' ? (
                  <ShieldCheck className="h-4 w-4" />
                ) : (
                  activeProfile.name
                    .split(' ')
                    .slice(0, 2)
                    .map((n) => n[0])
                    .join('')
                )}
              </div>
              <div className="hidden text-left sm:block">
                <p className="max-w-[120px] truncate text-xs font-semibold text-[#0B1B3A]">
                  {activeProfile.name}
                </p>
                <p className="text-[11px] font-medium text-[#1D4ED8]">{activeProfile.label}</p>
              </div>
              <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
            </button>

            {profileMenuOpen && (
              <div className="absolute right-0 mt-2 w-72 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
                <div className="border-b border-slate-100 bg-slate-50/70 px-4 py-3">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Demo Role Switcher
                  </p>
                  <p className="mt-0.5 text-sm font-bold text-[#0B1B3A]">{activeProfile.name}</p>
                  <p className="text-xs text-slate-500">
                    {activeProfile.idOrOrg} • {activeProfile.label}
                  </p>
                </div>

                <div className="p-2">
                  <p className="px-2 py-1 text-[11px] font-semibold text-slate-400">
                    Switch Persona
                  </p>
                  {DEMO_PROFILES.map((profile) => {
                    const selected = profile.id === activeProfile.id;
                    return (
                      <button
                        key={profile.id}
                        type="button"
                        onClick={() => {
                          onSelectProfile(profile.id);
                          setProfileMenuOpen(false);
                          if (profile.role === 'admin') {
                            onNavigate('admin');
                          }
                        }}
                        className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs transition-colors ${
                          selected
                            ? 'bg-blue-50 font-semibold text-[#1D4ED8]'
                            : 'text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          {profile.role === 'admin' ? (
                            <ShieldCheck className="h-4 w-4 shrink-0 text-[#0B1B3A]" />
                          ) : (
                            <UserCheck className="h-4 w-4 shrink-0 text-[#1D4ED8]" />
                          )}
                          <div>
                            <p className="font-semibold">{profile.name}</p>
                            <p className="text-[11px] text-slate-500">
                              {profile.label} ({profile.idOrOrg})
                            </p>
                          </div>
                        </div>
                        {selected && (
                          <span className="h-2 w-2 rounded-full bg-[#1D4ED8]" />
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="border-t border-slate-100 p-2">
                  <button
                    type="button"
                    onClick={() => {
                      onResetDemo();
                      setProfileMenuOpen(false);
                    }}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-slate-600 transition-colors hover:bg-rose-50 hover:text-rose-700"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Reset Demo Data to Defaults
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 lg:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Nav Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-3 lg:hidden">
          <nav className="grid gap-1" aria-label="Mobile navigation">
            {NAV_ITEMS.map((item) => {
              const isActive =
                currentPage === item.id ||
                (item.id === 'explore' && currentPage === 'facility-details');
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                    isActive
                      ? 'bg-blue-50 text-[#1D4ED8]'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.id === 'admin' && pendingCount > 0 && (
                    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-800">
                      {pendingCount} pending
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}
