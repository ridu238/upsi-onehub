import {
  collection,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  getDocs,
  onSnapshot,
  writeBatch,
} from 'firebase/firestore';
import { db } from '../firebase';
import {
  INITIAL_FACILITIES,
  INITIAL_BOOKINGS,
  INITIAL_PROMOTIONS,
  INITIAL_NOTIFICATIONS,
  getFacilityMapUrl,
} from '../data/seedData';

const COLLECTIONS = {
  FACILITIES: 'facilities',
  BOOKINGS: 'bookings',
  PROMOTIONS: 'promotions',
  NOTIFICATIONS: 'notifications',
};

function sanitizeFacility(fac) {
  return {
    id: String(fac.id),
    name: String(fac.name || ''),
    category: String(fac.category || 'Hall'),
    capacity: Number(fac.capacity || 50),
    pricePerHour: Number(fac.pricePerHour || 50),
    location: String(fac.location || 'UPSI Campus'),
    mapUrl: getFacilityMapUrl(fac),
    operatingHours: String(fac.operatingHours || '8:00 AM – 6:00 PM'),
    description: String(fac.description || ''),
    equipment: Array.isArray(fac.equipment) ? fac.equipment : [],
    image: String(fac.image || '/images/dewan-sitc.jpg'),
    gallery: Array.isArray(fac.gallery) ? fac.gallery : [String(fac.image || '/images/dewan-sitc.jpg')],
    featured: Boolean(fac.featured),
  };
}

function sanitizeBooking(booking) {
  const payload = {
    id: String(booking.id),
    facilityId: String(booking.facilityId || ''),
    facilityName: String(booking.facilityName || ''),
    facilityCategory: String(booking.facilityCategory || ''),
    facilityLocation: String(booking.facilityLocation || ''),
    facilityMapUrl: String(booking.facilityMapUrl || ''),
    date: String(booking.date || ''),
    timeSlots: Array.isArray(booking.timeSlots) ? booking.timeSlots : [],
    timeSlotLabels: Array.isArray(booking.timeSlotLabels) ? booking.timeSlotLabels : [],
    durationHours: Number(booking.durationHours || 2),
    hourlyRate: Number(booking.hourlyRate || 0),
    totalPrice: Number(booking.totalPrice || 0),
    applicantName: String(booking.applicantName || ''),
    applicantIdOrOrg: String(booking.applicantIdOrOrg || ''),
    email: String(booking.email || ''),
    phone: String(booking.phone || ''),
    purpose: String(booking.purpose || ''),
    participants: Number(booking.participants || 1),
    status: String(booking.status || 'Pending'),
    adminNote: String(booking.adminNote || ''),
    createdAt: String(booking.createdAt || new Date().toISOString()),
    updatedAt: String(booking.updatedAt || new Date().toISOString()),
  };
  if (booking.subtotal !== undefined) payload.subtotal = Number(booking.subtotal);
  if (booking.discountAmount !== undefined) payload.discountAmount = Number(booking.discountAmount);
  if (booking.promoCode !== undefined) payload.promoCode = booking.promoCode ? String(booking.promoCode) : null;
  return payload;
}

function sanitizePromotion(promo) {
  return {
    id: String(promo.id),
    title: String(promo.title || ''),
    category: String(promo.category || 'Special Rental Offers'),
    badge: String(promo.badge || 'Special Offer'),
    promoCode: String(promo.promoCode || 'UPSIOFFER'),
    discountPercent: Number(promo.discountPercent || 10),
    validUntil: String(promo.validUntil || '2026-12-31'),
    facilityId: String(promo.facilityId || ''),
    facilityName: String(promo.facilityName || ''),
    image: String(promo.image || '/images/dewan-sitc.jpg'),
    description: String(promo.description || ''),
    ctaText: String(promo.ctaText || 'Book Now'),
  };
}

function sanitizeNotification(notif) {
  return {
    id: String(notif.id),
    title: String(notif.title || ''),
    message: String(notif.message || ''),
    timestamp: String(notif.timestamp || new Date().toISOString()),
    read: Boolean(notif.read),
    type: String(notif.type || 'info'),
  };
}

export async function seedFirestoreIfEmpty() {
  const facSnap = await getDocs(collection(db, COLLECTIONS.FACILITIES));
  if (!facSnap.empty) return false;

  const batch = writeBatch(db);

  for (const fac of INITIAL_FACILITIES) {
    batch.set(doc(db, COLLECTIONS.FACILITIES, fac.id), sanitizeFacility(fac));
  }
  for (const booking of INITIAL_BOOKINGS) {
    batch.set(doc(db, COLLECTIONS.BOOKINGS, booking.id), sanitizeBooking(booking));
  }
  for (const promo of INITIAL_PROMOTIONS) {
    batch.set(doc(db, COLLECTIONS.PROMOTIONS, promo.id), sanitizePromotion(promo));
  }
  for (const notif of INITIAL_NOTIFICATIONS) {
    batch.set(doc(db, COLLECTIONS.NOTIFICATIONS, notif.id), sanitizeNotification(notif));
  }

  await batch.commit();
  return true;
}

export function subscribeToCollections({
  onFacilities,
  onBookings,
  onPromotions,
  onNotifications,
  onError,
}) {
  const unsubFacilities = onSnapshot(
    collection(db, COLLECTIONS.FACILITIES),
    (snap) => {
      const items = snap.docs.map((d) => {
        const data = d.data();
        return { ...data, id: data.id || d.id, mapUrl: getFacilityMapUrl(data) };
      });
      onFacilities(items);
    },
    onError
  );

  const unsubBookings = onSnapshot(
    collection(db, COLLECTIONS.BOOKINGS),
    (snap) => {
      const items = snap.docs
        .map((d) => ({ ...d.data(), id: d.data().id || d.id }))
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      onBookings(items);
    },
    onError
  );

  const unsubPromotions = onSnapshot(
    collection(db, COLLECTIONS.PROMOTIONS),
    (snap) => {
      const items = snap.docs.map((d) => ({ ...d.data(), id: d.data().id || d.id }));
      onPromotions(items);
    },
    onError
  );

  const unsubNotifications = onSnapshot(
    collection(db, COLLECTIONS.NOTIFICATIONS),
    (snap) => {
      const items = snap.docs
        .map((d) => ({ ...d.data(), id: d.data().id || d.id }))
        .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
      onNotifications(items);
    },
    onError
  );

  return () => {
    unsubFacilities();
    unsubBookings();
    unsubPromotions();
    unsubNotifications();
  };
}

export async function createBookingInFirestore(booking) {
  await setDoc(doc(db, COLLECTIONS.BOOKINGS, booking.id), sanitizeBooking(booking));
}

export async function updateBookingStatusInFirestore(bookingId, status, adminNote = '') {
  await updateDoc(doc(db, COLLECTIONS.BOOKINGS, bookingId), {
    status,
    adminNote,
    updatedAt: new Date().toISOString(),
  });
}

export async function saveFacilityInFirestore(facility) {
  await setDoc(doc(db, COLLECTIONS.FACILITIES, facility.id), sanitizeFacility(facility));
}

export async function deleteFacilityInFirestore(facilityId) {
  await deleteDoc(doc(db, COLLECTIONS.FACILITIES, facilityId));
}

export async function savePromotionInFirestore(promo) {
  await setDoc(doc(db, COLLECTIONS.PROMOTIONS, promo.id), sanitizePromotion(promo));
}

export async function deletePromotionInFirestore(promoId) {
  await deleteDoc(doc(db, COLLECTIONS.PROMOTIONS, promoId));
}

export async function addNotificationInFirestore(notif) {
  await setDoc(doc(db, COLLECTIONS.NOTIFICATIONS, notif.id), sanitizeNotification(notif));
}

export async function markAllNotificationsReadInFirestore(notifications) {
  const unread = notifications.filter((n) => !n.read);
  if (unread.length === 0) return;
  const batch = writeBatch(db);
  for (const n of unread) {
    batch.update(doc(db, COLLECTIONS.NOTIFICATIONS, n.id), { read: true });
  }
  await batch.commit();
}

export async function resetFirestoreDemoData() {
  const batch = writeBatch(db);
  const collectionsToReset = [
    { name: COLLECTIONS.FACILITIES, seed: INITIAL_FACILITIES, sanitize: sanitizeFacility },
    { name: COLLECTIONS.BOOKINGS, seed: INITIAL_BOOKINGS, sanitize: sanitizeBooking },
    { name: COLLECTIONS.PROMOTIONS, seed: INITIAL_PROMOTIONS, sanitize: sanitizePromotion },
    { name: COLLECTIONS.NOTIFICATIONS, seed: INITIAL_NOTIFICATIONS, sanitize: sanitizeNotification },
  ];

  for (const col of collectionsToReset) {
    const existing = await getDocs(collection(db, col.name));
    for (const d of existing.docs) {
      batch.delete(d.ref);
    }
    for (const item of col.seed) {
      batch.set(doc(db, col.name, item.id), col.sanitize(item));
    }
  }

  await batch.commit();
}
