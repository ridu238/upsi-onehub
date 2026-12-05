import React, { useState, useEffect, useMemo } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { DEMO_PROFILES, getRelativeDate } from './data/seedData';
import {
  loadFacilities,
  saveFacilities,
  loadBookings,
  saveBookings,
  loadPromotions,
  savePromotions,
  loadNotifications,
  saveNotifications,
  loadActiveProfileId,
  saveActiveProfileId,
  resetAllDemoData,
} from './utils/storage';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import ExploreFacilitiesPage from './pages/ExploreFacilitiesPage';
import FacilityDetailsPage from './pages/FacilityDetailsPage';
import BookingPage from './pages/BookingPage';
import PromotionsPage from './pages/PromotionsPage';
import MyBookingsPage from './pages/MyBookingsPage';
import AdminDashboardPage from './pages/AdminDashboardPage';

export default function App() {
  const [facilities, setFacilities] = useState(() => loadFacilities());
  const [bookings, setBookings] = useState(() => loadBookings());
  const [promotions, setPromotions] = useState(() => loadPromotions());
  const [notifications, setNotifications] = useState(() => loadNotifications());
  const [activeProfileId, setActiveProfileId] = useState(() => loadActiveProfileId());

  // Navigation & View State (hash-synced so refresh & Back/Forward preserve page)
  const validPages = new Set([
    'home',
    'explore',
    'facility-details',
    'book',
    'promotions',
    'my-bookings',
    'admin',
  ]);

  const readHashRoute = () => {
    const raw = window.location.hash.replace(/^#/, '');
    const [pagePart, queryPart] = raw.split('?');
    const page = validPages.has(pagePart) ? pagePart : 'home';
    const params = new URLSearchParams(queryPart || '');
    return { page, facilityId: params.get('id') };
  };

  const initialRoute = readHashRoute();
  const [currentPage, setCurrentPage] = useState(initialRoute.page);
  const [selectedFacilityId, setSelectedFacilityId] = useState(initialRoute.facilityId);

  // Explore Filters
  const [exploreSearch, setExploreSearch] = useState('');
  const [exploreCategory, setExploreCategory] = useState('All');
  const [exploreSort, setExploreSort] = useState('recommended');

  // Pre-selected Booking Context
  const [bookingPrefill, setBookingPrefill] = useState({
    facilityId: null,
    date: null,
    promoCode: null,
  });

  // Ephemeral Toast
  const [toast, setToast] = useState(null);

  const showToast = (message) => {
    setToast(message);
  };

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  // Persist changes to localStorage
  useEffect(() => {
    saveFacilities(facilities);
  }, [facilities]);

  useEffect(() => {
    saveBookings(bookings);
  }, [bookings]);

  useEffect(() => {
    savePromotions(promotions);
  }, [promotions]);

  useEffect(() => {
    saveNotifications(notifications);
  }, [notifications]);

  useEffect(() => {
    saveActiveProfileId(activeProfileId);
  }, [activeProfileId]);

  const activeProfile = useMemo(
    () => DEMO_PROFILES.find((p) => p.id === activeProfileId) || DEMO_PROFILES[0],
    [activeProfileId]
  );

  const pendingCount = useMemo(
    () => bookings.filter((b) => b.status === 'Pending').length,
    [bookings]
  );

  const pushNotification = (title, message, type = 'info') => {
    const entry = {
      id: `notif-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      title,
      message,
      timestamp: new Date().toISOString(),
      read: false,
      type,
    };
    setNotifications((prev) => [entry, ...prev]);
  };

  useEffect(() => {
    const handleHashChange = () => {
      const next = readHashRoute();
      setCurrentPage(next.page);
      if (next.facilityId) setSelectedFacilityId(next.facilityId);
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navigateTo = (page, facilityIdOverride = null) => {
    setCurrentPage(page);
    const nextHash =
      page === 'facility-details' && (facilityIdOverride || selectedFacilityId)
        ? `#${page}?id=${encodeURIComponent(facilityIdOverride || selectedFacilityId)}`
        : `#${page}`;
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Navigation Handlers
  const handleHeroSearch = (query) => {
    setExploreSearch(query);
    setExploreCategory('All');
    navigateTo('explore');
  };

  const handleSelectQuickCategory = (categoryId) => {
    setExploreCategory(categoryId);
    setExploreSearch('');
    navigateTo('explore');
  };

  const handleViewFacility = (facilityId) => {
    setSelectedFacilityId(facilityId);
    navigateTo('facility-details', facilityId);
  };

  const handleBookFacility = (facilityId, date = null, promoCode = null) => {
    setBookingPrefill({
      facilityId,
      date: date || getRelativeDate(1),
      promoCode,
    });
    navigateTo('book');
  };

  const handleBookWithPromo = (promo) => {
    handleBookFacility(
      promo.facilityId || facilities[0]?.id || null,
      getRelativeDate(1),
      promo.promoCode
    );
  };

  // Booking Actions
  const handleCreateBooking = (newBooking) => {
    setBookings((prev) => [newBooking, ...prev]);
    pushNotification(
      'Booking Submitted',
      `${newBooking.id} for ${newBooking.facilityName} (${newBooking.date}) is Pending Approval.`,
      'info'
    );
    showToast(`Booking ${newBooking.id} submitted!`);
  };

  const handleCancelBooking = (bookingId) => {
    const target = bookings.find((b) => b.id === bookingId);
    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              status: 'Cancelled',
              adminNote: b.adminNote || 'Cancelled by applicant.',
              updatedAt: new Date().toISOString(),
            }
          : b
      )
    );
    if (target) {
      pushNotification(
        'Booking Cancelled',
        `${target.id} for ${target.facilityName} has been cancelled.`,
        'info'
      );
    }
    showToast(`Booking ${bookingId} cancelled.`);
  };

  const handleAdminUpdateBookingStatus = (bookingId, status, adminNote = '') => {
    const target = bookings.find((b) => b.id === bookingId);
    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              status,
              adminNote,
              updatedAt: new Date().toISOString(),
            }
          : b
      )
    );
    if (target) {
      pushNotification(
        `Booking ${status}`,
        `${target.id} (${target.facilityName}) was marked as ${status}.`,
        status === 'Approved' ? 'success' : 'info'
      );
    }
    showToast(`Booking ${bookingId} updated to ${status}.`);
  };

  // Facility CRUD
  const handleAddFacility = (newFacility) => {
    setFacilities((prev) => [newFacility, ...prev]);
    showToast(`Added facility "${newFacility.name}".`);
  };

  const handleUpdateFacility = (updatedFacility) => {
    setFacilities((prev) =>
      prev.map((f) => (f.id === updatedFacility.id ? updatedFacility : f))
    );
    showToast(`Updated "${updatedFacility.name}".`);
  };

  const handleDeleteFacility = (facilityId) => {
    const target = facilities.find((f) => f.id === facilityId);
    setFacilities((prev) => prev.filter((f) => f.id !== facilityId));
    if (selectedFacilityId === facilityId) {
      setSelectedFacilityId(null);
    }
    showToast(`Deleted facility "${target?.name || facilityId}".`);
  };

  // Promotion CRUD
  const handleAddPromotion = (newPromo) => {
    setPromotions((prev) => [newPromo, ...prev]);
    showToast(`Created promotion "${newPromo.title}".`);
  };

  const handleUpdatePromotion = (updatedPromo) => {
    setPromotions((prev) =>
      prev.map((p) => (p.id === updatedPromo.id ? updatedPromo : p))
    );
    showToast(`Updated promotion "${updatedPromo.title}".`);
  };

  const handleDeletePromotion = (promoId) => {
    setPromotions((prev) => prev.filter((p) => p.id !== promoId));
    showToast('Promotion removed.');
  };

  // Notifications & Demo Reset
  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const handleResetDemo = () => {
    resetAllDemoData();
    setFacilities(loadFacilities());
    setBookings(loadBookings());
    setPromotions(loadPromotions());
    setNotifications(loadNotifications());
    setActiveProfileId(loadActiveProfileId());
    setCurrentPage('home');
    showToast('Demo database reset to default sample records.');
  };

  const handleSwitchToAdmin = () => {
    const adminProfile = DEMO_PROFILES.find((p) => p.role === 'admin');
    if (adminProfile) {
      setActiveProfileId(adminProfile.id);
      showToast('Switched to Facility Administrator mode.');
    }
  };

  const inspectedFacility = useMemo(
    () => facilities.find((f) => f.id === selectedFacilityId) || null,
    [facilities, selectedFacilityId]
  );

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <Navbar
        currentPage={currentPage}
        onNavigate={navigateTo}
        activeProfile={activeProfile}
        onSelectProfile={(id) => {
          setActiveProfileId(id);
          const next = DEMO_PROFILES.find((p) => p.id === id);
          if (next) showToast(`Switched profile to ${next.name} (${next.label}).`);
        }}
        notifications={notifications}
        onMarkAllRead={handleMarkAllRead}
        onResetDemo={handleResetDemo}
        pendingCount={pendingCount}
      />

      {/* Toast Feedback */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-xl bg-[#0B1B3A] px-4 py-3 text-xs font-semibold text-white shadow-xl ring-1 ring-white/10">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          <span>{toast}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Dismiss notification"
            className="ml-1 rounded p-0.5 text-slate-300 hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <main className="flex-1">
        {currentPage === 'home' && (
          <HomePage
            facilities={facilities}
            bookings={bookings}
            promotions={promotions}
            onSearchFacilities={handleHeroSearch}
            onSelectQuickCategory={handleSelectQuickCategory}
            onNavigate={navigateTo}
            onViewFacility={handleViewFacility}
            onBookFacility={(facId) => handleBookFacility(facId)}
            onBookWithPromo={handleBookWithPromo}
          />
        )}

        {currentPage === 'explore' && (
          <ExploreFacilitiesPage
            facilities={facilities}
            searchQuery={exploreSearch}
            setSearchQuery={setExploreSearch}
            selectedCategory={exploreCategory}
            setSelectedCategory={setExploreCategory}
            sortBy={exploreSort}
            setSortBy={setExploreSort}
            onViewFacility={handleViewFacility}
            onBookFacility={(facId) => handleBookFacility(facId)}
          />
        )}

        {currentPage === 'facility-details' && (
          <FacilityDetailsPage
            facility={inspectedFacility}
            bookings={bookings}
            onBack={() => navigateTo('explore')}
            onBookNow={(facId, date) => handleBookFacility(facId, date)}
          />
        )}

        {currentPage === 'book' && (
          <BookingPage
            facilities={facilities}
            bookings={bookings}
            promotions={promotions}
            activeProfile={activeProfile}
            initialFacilityId={bookingPrefill.facilityId}
            initialDate={bookingPrefill.date}
            initialPromoCode={bookingPrefill.promoCode}
            onCreateBooking={handleCreateBooking}
            onNavigate={navigateTo}
          />
        )}

        {currentPage === 'promotions' && (
          <PromotionsPage
            promotions={promotions}
            onBookWithPromo={handleBookWithPromo}
          />
        )}

        {currentPage === 'my-bookings' && (
          <MyBookingsPage
            bookings={bookings}
            facilities={facilities}
            onCancelBooking={handleCancelBooking}
            onNavigate={navigateTo}
          />
        )}

        {currentPage === 'admin' && (
          <AdminDashboardPage
            activeProfile={activeProfile}
            onSwitchToAdmin={handleSwitchToAdmin}
            facilities={facilities}
            bookings={bookings}
            promotions={promotions}
            onUpdateBookingStatus={handleAdminUpdateBookingStatus}
            onAddFacility={handleAddFacility}
            onUpdateFacility={handleUpdateFacility}
            onDeleteFacility={handleDeleteFacility}
            onAddPromotion={handleAddPromotion}
            onUpdatePromotion={handleUpdatePromotion}
            onDeletePromotion={handleDeletePromotion}
          />
        )}
      </main>

      <Footer onNavigate={navigateTo} />
    </div>
  );
}
