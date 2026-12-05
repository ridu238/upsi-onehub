export const TIME_SLOTS = [
  { id: '08:00-10:00', label: '8:00 AM – 10:00 AM', startHour: 8, endHour: 10, hours: 2 },
  { id: '10:00-12:00', label: '10:00 AM – 12:00 PM', startHour: 10, endHour: 12, hours: 2 },
  { id: '14:00-16:00', label: '2:00 PM – 4:00 PM', startHour: 14, endHour: 16, hours: 2 },
  { id: '16:00-18:00', label: '4:00 PM – 6:00 PM', startHour: 16, endHour: 18, hours: 2 },
];

export const FACILITY_CATEGORIES = [
  'Sports Arena',
  'Hall',
  'Auditorium',
  'Seminar Room',
  'Outdoor Sports',
  'Faculty Facility',
];

export const QUICK_CATEGORY_FILTERS = [
  { id: 'Sports Arena', label: 'Sports Arena', matchCategories: ['Sports Arena'] },
  { id: 'Hall & Auditorium', label: 'Hall & Auditorium', matchCategories: ['Hall', 'Auditorium'] },
  { id: 'Faculty Buildings', label: 'Faculty Buildings', matchCategories: ['Faculty Facility'] },
  { id: 'Seminar Rooms', label: 'Seminar Rooms', matchCategories: ['Seminar Room'] },
  { id: 'Outdoor Facilities', label: 'Outdoor Facilities', matchCategories: ['Outdoor Sports'] },
];

export const PROMOTION_CATEGORIES = [
  'Facility Rental Packages',
  'Sports Facility Promotions',
  'University Events',
  'Special Rental Offers',
];

export function buildGoogleMapsUrl(location = '', name = '') {
  const parts = [name, location, 'UPSI Tanjong Malim Perak']
    .map((v) => String(v || '').trim())
    .filter(Boolean);
  const query = parts.length > 0 ? parts.join(', ') : 'Universiti Pendidikan Sultan Idris, Tanjong Malim, Perak';
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export function getFacilityMapUrl(facility) {
  if (facility?.mapUrl && String(facility.mapUrl).trim()) {
    return String(facility.mapUrl).trim();
  }
  return buildGoogleMapsUrl(facility?.location, facility?.name);
}

export const INITIAL_FACILITIES = [
  {
    id: 'fac-sports-bowl',
    name: 'UPSI Sports Bowl',
    category: 'Sports Arena',
    capacity: 500,
    pricePerHour: 150,
    location: 'Sports Complex, Kampus Sultan Azlan Shah',
    mapUrl:
      'https://www.google.com/maps/search/?api=1&query=UPSI+Sports+Bowl+Kampus+Sultan+Azlan+Shah+Tanjong+Malim+Perak',
    operatingHours: '8:00 AM – 6:00 PM',
    description:
      'A premier indoor multi-purpose sports arena designed for inter-varsity tournaments, badminton championships, netball leagues, and campus fitness expos. Equipped with competition-grade courts, tiered spectator seating, and digital scoreboard controls.',
    equipment: [
      'Digital LED Scoreboard',
      'Competition Court Flooring',
      'Arena PA Sound System',
      'Locker & Shower Rooms',
      'First Aid Station',
      'High-Bay LED Floodlights',
    ],
    image: '/images/sports-bowl.jpg',
    gallery: [
      '/images/sports-bowl.jpg',
      '/images/football-field.jpg',
      '/images/faculty-hall.jpg',
    ],
    featured: true,
  },
  {
    id: 'fac-dewan-sitc',
    name: 'Dewan SITC',
    category: 'Hall',
    capacity: 800,
    pricePerHour: 300,
    location: 'Main Academic Precinct, Kampus Sultan Abdul Jalil Shah',
    mapUrl:
      'https://www.google.com/maps/search/?api=1&query=Dewan+SITC+UPSI+Kampus+Sultan+Abdul+Jalil+Shah+Tanjong+Malim+Perak',
    operatingHours: '8:00 AM – 6:00 PM',
    description:
      'UPSI’s iconic grand ceremonial and convention hall honoring the heritage of Sultan Idris Training College. Ideal for convocations, national symposiums, gala dinners, and large-scale university assemblies with full theatrical stage support.',
    equipment: [
      'Main Stage & Motorized Curtains',
      'Concert-Grade Audio & Wireless Mics',
      'Dual Wide-Screen Projectors',
      'VIP Holding Lounge',
      'Central Air Conditioning',
      'Banquet & Theatre Seating Setup',
    ],
    image: '/images/dewan-sitc.jpg',
    gallery: [
      '/images/dewan-sitc.jpg',
      '/images/auditorium.jpg',
      '/images/faculty-hall.jpg',
    ],
    featured: true,
  },
  {
    id: 'fac-auditorium',
    name: 'Auditorium',
    category: 'Auditorium',
    capacity: 300,
    pricePerHour: 200,
    location: 'Chancellery Wing, Kampus Sultan Azlan Shah',
    mapUrl:
      'https://www.google.com/maps/search/?api=1&query=Auditorium+UPSI+Kampus+Sultan+Azlan+Shah+Tanjong+Malim+Perak',
    operatingHours: '8:00 AM – 6:00 PM',
    description:
      'A tiered acoustic auditorium engineered for keynote lectures, academic conferences, cultural showcases, and guest speaker series. Features ergonomic tiered seating with unobstructed sightlines and integrated AV control booth.',
    equipment: [
      '4K Laser Projection System',
      'Acoustic Timber Paneling',
      'Control Booth & Livestream Ready',
      'Podium with Dual Gooseneck Mics',
      'Stage Lighting Rig',
      '300 Ergonomic Tiered Seats',
    ],
    image: '/images/auditorium.jpg',
    gallery: [
      '/images/auditorium.jpg',
      '/images/seminar-room.jpg',
      '/images/dewan-sitc.jpg',
    ],
    featured: true,
  },
  {
    id: 'fac-seminar-a',
    name: 'Seminar Room A',
    category: 'Seminar Room',
    capacity: 50,
    pricePerHour: 50,
    location: 'Block B, Level 2, Academic Hub',
    mapUrl:
      'https://www.google.com/maps/search/?api=1&query=Academic+Hub+UPSI+Tanjong+Malim+Perak',
    operatingHours: '8:00 AM – 6:00 PM',
    description:
      'A bright, reconfigurable executive seminar room tailored for workshops, postgraduate colloquiums, faculty meetings, and student club leadership training. Supports classroom, U-shape, or group cluster seating layouts.',
    equipment: [
      '86-inch Interactive Smart Display',
      'High-Speed Campus Wi-Fi 6',
      'Modular Reconfigurable Tables',
      'Whiteboard & Flipchart Kit',
      'Video Conferencing Camera & Mic',
    ],
    image: '/images/seminar-room.jpg',
    gallery: [
      '/images/seminar-room.jpg',
      '/images/faculty-hall.jpg',
      '/images/auditorium.jpg',
    ],
    featured: false,
  },
  {
    id: 'fac-football-field',
    name: 'UPSI Football Field',
    category: 'Outdoor Sports',
    capacity: 100,
    pricePerHour: 100,
    location: 'Outdoor Stadium Precinct, Kampus Sultan Azlan Shah',
    mapUrl:
      'https://www.google.com/maps/search/?api=1&query=UPSI+Stadium+Football+Field+Kampus+Sultan+Azlan+Shah+Tanjong+Malim+Perak',
    operatingHours: '8:00 AM – 6:00 PM',
    description:
      'A FIFA-standard natural turf football pitch encircled by an all-weather athletics track. Suitable for collegiate league matches, athletics carnivals, marching band rehearsals, and external sports club friendlies.',
    equipment: [
      'Regulation Turf Pitch & Markings',
      '8-Lane Athletics Running Track',
      'Team Dugouts & Player Benches',
      'Portable PA & Referee Timing Desk',
      'Covered Grandstand Seating',
    ],
    image: '/images/football-field.jpg',
    gallery: [
      '/images/football-field.jpg',
      '/images/sports-bowl.jpg',
      '/images/faculty-hall.jpg',
    ],
    featured: true,
  },
  {
    id: 'fac-faculty-hall',
    name: 'Faculty Multipurpose Hall',
    category: 'Faculty Facility',
    capacity: 200,
    pricePerHour: 120,
    location: 'Faculty of Computing & Meta-Technology Wing',
    mapUrl:
      'https://www.google.com/maps/search/?api=1&query=Faculty+of+Computing+and+Meta-Technology+UPSI+Tanjong+Malim+Perak',
    operatingHours: '8:00 AM – 6:00 PM',
    description:
      'A versatile contemporary glass-and-concrete hall suited for hackathons, innovation showcases, student exhibitions, academic poster fairs, and inter-faculty gatherings with flexible power and networking access.',
    equipment: [
      'Modular Exhibition Booth Power Points',
      'HD Ceiling Projector & Screen',
      'Wireless PA & Handheld Microphones',
      'High-Density Wi-Fi Coverage',
      '200 Stackable Banquet Chairs & Tables',
    ],
    image: '/images/faculty-hall.jpg',
    gallery: [
      '/images/faculty-hall.jpg',
      '/images/seminar-room.jpg',
      '/images/dewan-sitc.jpg',
    ],
    featured: false,
  },
];

// Helper to get future date string (YYYY-MM-DD) relative to today so seeded bookings are always timely
export function getRelativeDate(daysFromToday = 0) {
  const date = new Date();
  date.setDate(date.getDate() + daysFromToday);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export const INITIAL_BOOKINGS = [
  {
    id: 'OHB-2026-8412',
    facilityId: 'fac-dewan-sitc',
    facilityName: 'Dewan SITC',
    facilityCategory: 'Hall',
    date: getRelativeDate(2),
    timeSlots: ['08:00-10:00', '10:00-12:00'],
    timeSlotLabels: ['8:00 AM – 10:00 AM', '10:00 AM – 12:00 PM'],
    durationHours: 4,
    hourlyRate: 300,
    totalPrice: 1200,
    applicantName: 'Dr. Haziqah binti Mansor',
    applicantIdOrOrg: 'STF-UPSI-2094',
    email: 'haziqah.mansor@upsi.edu.my',
    phone: '013-5528190',
    purpose: 'National Education Innovation Symposium Opening Ceremony',
    participants: 620,
    status: 'Approved',
    adminNote: 'Approved with full AV & stage technician support assigned.',
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 1).toISOString(),
  },
  {
    id: 'OHB-2026-9104',
    facilityId: 'fac-sports-bowl',
    facilityName: 'UPSI Sports Bowl',
    facilityCategory: 'Sports Arena',
    date: getRelativeDate(3),
    timeSlots: ['14:00-16:00'],
    timeSlotLabels: ['2:00 PM – 4:00 PM'],
    durationHours: 2,
    hourlyRate: 150,
    totalPrice: 300,
    applicantName: 'Muhammad Amirul Hakim',
    applicantIdOrOrg: 'D2023104821',
    email: 'amirul.hakim@siswa.upsi.edu.my',
    phone: '017-4490312',
    purpose: 'Inter-College Badminton Championship Quarter Finals',
    participants: 240,
    status: 'Pending',
    adminNote: '',
    createdAt: new Date(Date.now() - 3600000 * 6).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 6).toISOString(),
  },
  {
    id: 'OHB-2026-7731',
    facilityId: 'fac-seminar-a',
    facilityName: 'Seminar Room A',
    facilityCategory: 'Seminar Room',
    date: getRelativeDate(1),
    timeSlots: ['10:00-12:00'],
    timeSlotLabels: ['10:00 AM – 12:00 PM'],
    durationHours: 2,
    hourlyRate: 50,
    totalPrice: 100,
    applicantName: 'Perak Youth Tech Association',
    applicantIdOrOrg: 'EXT-PYTA-089',
    email: 'events@pyta.org.my',
    phone: '012-8834021',
    purpose: 'External Community Coding Workshop',
    participants: 45,
    status: 'Rejected',
    adminNote: 'Reserved for Senate Academic Audit meeting during requested slot.',
    createdAt: new Date(Date.now() - 86400000 * 4).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 3).toISOString(),
  },
];

export const INITIAL_PROMOTIONS = [
  {
    id: 'promo-convocation-pkg',
    title: 'Full-Day Convention & Symposium Package',
    category: 'Facility Rental Packages',
    badge: 'Save 20% Full-Day',
    promoCode: 'SYMPOSIUM20',
    discountPercent: 20,
    validUntil: '2026-12-31',
    facilityId: 'fac-dewan-sitc',
    facilityName: 'Dewan SITC',
    image: '/images/dewan-sitc.jpg',
    description:
      'Book Dewan SITC for 2 or more consecutive sessions and enjoy 20% off total rental fees, complimentary VIP holding room access, and dedicated AV technical support.',
    ctaText: 'Book Dewan SITC',
  },
  {
    id: 'promo-sports-league',
    title: 'Varsity Sports Arena League Pass',
    category: 'Sports Facility Promotions',
    badge: 'Student Club 15% Off',
    promoCode: 'VARSITY15',
    discountPercent: 15,
    validUntil: '2026-12-31',
    facilityId: 'fac-sports-bowl',
    facilityName: 'UPSI Sports Bowl',
    image: '/images/sports-bowl.jpg',
    description:
      'Registered UPSI student sports clubs and faculties enjoy a 15% seasonal discount on afternoon sessions at UPSI Sports Bowl and UPSI Football Field.',
    ctaText: 'Book Sports Bowl',
  },
  {
    id: 'promo-tech-week',
    title: 'UPSI Innovation & Hackathon Showcase Week',
    category: 'University Events',
    badge: 'Campus Event Spotlight',
    promoCode: 'INNOVATE10',
    discountPercent: 10,
    validUntil: '2026-12-20',
    facilityId: 'fac-faculty-hall',
    facilityName: 'Faculty Multipurpose Hall',
    image: '/images/faculty-hall.jpg',
    description:
      'Host tech talks, startup pitch days, and student design showcases at the Faculty Multipurpose Hall with high-density Wi-Fi and modular booth power hubs.',
    ctaText: 'Reserve Faculty Hall',
  },
  {
    id: 'promo-seminar-early',
    title: 'Morning Academic Workshop Special',
    category: 'Special Rental Offers',
    badge: 'RM40/hr Morning Rate',
    promoCode: 'MORNING20',
    discountPercent: 20,
    validUntil: '2026-12-31',
    facilityId: 'fac-seminar-a',
    facilityName: 'Seminar Room A',
    image: '/images/seminar-room.jpg',
    description:
      'Enjoy special discounted rates on 8:00 AM – 10:00 AM seminar bookings for postgraduate colloquiums, guest lectures, and external training workshops.',
    ctaText: 'Book Seminar Room A',
  },
];

export const INITIAL_NOTIFICATIONS = [
  {
    id: 'notif-1',
    title: 'Booking Approved',
    message: 'OHB-2026-8412 for Dewan SITC has been approved by Facility Admin.',
    timestamp: new Date(Date.now() - 86400000).toISOString(),
    read: false,
    type: 'success',
  },
  {
    id: 'notif-2',
    title: 'Pending Review',
    message: 'OHB-2026-9104 for UPSI Sports Bowl is awaiting admin confirmation.',
    timestamp: new Date(Date.now() - 3600000 * 6).toISOString(),
    read: false,
    type: 'info',
  },
];

export const DEMO_PROFILES = [
  {
    id: 'user-student',
    role: 'user',
    label: 'Student',
    name: 'Muhammad Amirul Hakim',
    idOrOrg: 'D2023104821',
    email: 'amirul.hakim@siswa.upsi.edu.my',
    phone: '017-4490312',
  },
  {
    id: 'user-staff',
    role: 'user',
    label: 'Staff',
    name: 'Dr. Haziqah binti Mansor',
    idOrOrg: 'STF-UPSI-2094',
    email: 'haziqah.mansor@upsi.edu.my',
    phone: '013-5528190',
  },
  {
    id: 'user-external',
    role: 'user',
    label: 'External Org',
    name: 'Perak Youth Tech Association',
    idOrOrg: 'EXT-PYTA-089',
    email: 'events@pyta.org.my',
    phone: '012-8834021',
  },
  {
    id: 'user-admin',
    role: 'admin',
    label: 'Facility Admin',
    name: 'Encik Razak bin Ismail',
    idOrOrg: 'ADM-JPPHB-01',
    email: 'admin.onehub@upsi.edu.my',
    phone: '05-4506000',
  },
];
