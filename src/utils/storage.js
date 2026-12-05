import {
  INITIAL_FACILITIES,
  INITIAL_BOOKINGS,
  INITIAL_PROMOTIONS,
  INITIAL_NOTIFICATIONS,
  DEMO_PROFILES,
  getFacilityMapUrl,
} from '../data/seedData.js';

const STORAGE_KEYS = {
  FACILITIES: 'upsi_onehub_facilities_v1',
  BOOKINGS: 'upsi_onehub_bookings_v1',
  PROMOTIONS: 'upsi_onehub_promotions_v1',
  NOTIFICATIONS: 'upsi_onehub_notifications_v1',
  ACTIVE_PROFILE: 'upsi_onehub_profile_v1',
};

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(fallback));
      return fallback;
    }
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.error('Failed to persist to localStorage:', err);
  }
}

export function loadFacilities() {
  const facilities = readJson(STORAGE_KEYS.FACILITIES, INITIAL_FACILITIES);
  return facilities.map((facility) => ({
    ...facility,
    mapUrl: getFacilityMapUrl(facility),
  }));
}

export function saveFacilities(facilities) {
  writeJson(STORAGE_KEYS.FACILITIES, facilities);
}

export function loadBookings() {
  return readJson(STORAGE_KEYS.BOOKINGS, INITIAL_BOOKINGS);
}

export function saveBookings(bookings) {
  writeJson(STORAGE_KEYS.BOOKINGS, bookings);
}

export function loadPromotions() {
  return readJson(STORAGE_KEYS.PROMOTIONS, INITIAL_PROMOTIONS);
}

export function savePromotions(promotions) {
  writeJson(STORAGE_KEYS.PROMOTIONS, promotions);
}

export function loadNotifications() {
  return readJson(STORAGE_KEYS.NOTIFICATIONS, INITIAL_NOTIFICATIONS);
}

export function saveNotifications(notifications) {
  writeJson(STORAGE_KEYS.NOTIFICATIONS, notifications);
}

export function loadActiveProfileId() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ACTIVE_PROFILE);
    if (raw && DEMO_PROFILES.some((p) => p.id === raw)) {
      return raw;
    }
    return DEMO_PROFILES[0].id;
  } catch {
    return DEMO_PROFILES[0].id;
  }
}

export function saveActiveProfileId(profileId) {
  try {
    localStorage.setItem(STORAGE_KEYS.ACTIVE_PROFILE, profileId);
  } catch (err) {
    console.error('Failed to persist active profile:', err);
  }
}

export function generateBookingId() {
  const year = new Date().getFullYear();
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  return `OHB-${year}-${randomDigits}`;
}

export function findBookingConflict(bookings, facilityId, date, selectedSlotIds) {
  if (!facilityId || !date || !selectedSlotIds?.length) return null;
  const activeStatuses = new Set(['Pending', 'Approved']);
  for (const booking of bookings) {
    if (!activeStatuses.has(booking.status)) continue;
    if (booking.facilityId !== facilityId || booking.date !== date) continue;
    const conflictingSlots = (booking.timeSlots || []).filter((slot) =>
      selectedSlotIds.includes(slot)
    );
    if (conflictingSlots.length > 0) {
      return {
        booking,
        conflictingSlots,
      };
    }
  }
  return null;
}

export function getBookedSlotMap(bookings, facilityId, date) {
  const slotMap = {};
  if (!facilityId || !date) return slotMap;
  for (const booking of bookings) {
    if (booking.facilityId !== facilityId || booking.date !== date) continue;
    if (booking.status !== 'Pending' && booking.status !== 'Approved') continue;
    for (const slotId of booking.timeSlots || []) {
      slotMap[slotId] = {
        status: booking.status,
        bookingId: booking.id,
        applicantName: booking.applicantName,
      };
    }
  }
  return slotMap;
}

export function resetAllDemoData() {
  saveFacilities(INITIAL_FACILITIES);
  saveBookings(INITIAL_BOOKINGS);
  savePromotions(INITIAL_PROMOTIONS);
  saveNotifications(INITIAL_NOTIFICATIONS);
  saveActiveProfileId(DEMO_PROFILES[0].id);
}
