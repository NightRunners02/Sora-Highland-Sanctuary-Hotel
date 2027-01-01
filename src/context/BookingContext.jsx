import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { rooms } from "../data/data";

const STORAGE_KEY = "sora.bookings.v1";
const AUTH_KEY = "sora.admin.session";

const BookingContext = createContext(null);

export const BOOKING_STATUSES = [
  "Pending",
  "Confirmed",
  "Checked In",
  "Checked Out",
  "Cancelled",
];

function seedDateOffset(daysFromToday) {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + daysFromToday);
  return d.toISOString().slice(0, 10);
}

export function createSeedBookings() {
  return [
    {
      id: "SORA-2027-4812",
      createdAt: new Date(Date.now() - 86400000 * 6).toISOString(),
      status: "Checked In",
      checkIn: seedDateOffset(-1),
      checkOut: seedDateOffset(2),
      nights: 3,
      adults: 2,
      kids: 0,
      roomSlug: "fuji",
      roomName: "Fuji Suite",
      roomSize: 75,
      roomView: "Volcanic peak view",
      roomBase: 3750,
      discount: 0,
      offerName: "",
      extras: [
        { id: "supper", title: "Kaiseki supper under pine lanterns", price: 260, complimentary: false },
        { id: "spa", title: "Hinoki hot spring oil massage", price: 155, complimentary: false },
      ],
      total: 4165,
      guest: {
        title: "Mr.",
        fullName: "Raka Pratama Wijaya",
        email: "raka.wijaya@example.id",
        phoneCode: "+62",
        phone: "812 8890 4412",
        country: "Indonesia",
        idType: "Passport",
        idNumber: "X7294018",
        arrivalTime: "15:30",
        purpose: "Honeymoon / Anniversary",
        bedPref: "King Bed",
        pickup: "Arrival & Departure",
        dietary: ["No shellfish", "Halal-friendly"],
        specialRequests: "Late afternoon tea setup at rooftop terrace for anniversary surprise.",
        emergencyName: "Nadia Wijaya",
        emergencyPhone: "+62 811 2245 7710",
      },
      adminNotes: "VIP anniversary guest. Driver confirmed at Hakone-Yumoto Platform 2.",
    },
    {
      id: "SORA-2027-5094",
      createdAt: new Date(Date.now() - 86400000 * 4).toISOString(),
      status: "Confirmed",
      checkIn: seedDateOffset(3),
      checkOut: seedDateOffset(7),
      nights: 4,
      adults: 2,
      kids: 1,
      roomSlug: "sora",
      roomName: "Sora Suite",
      roomSize: 90,
      roomView: "Ridge & valley",
      roomBase: 5920,
      discount: 888,
      offerName: "Stay a while longer",
      extras: [
        { id: "walk", title: "Forest shinrin-yoku walk", price: 95, complimentary: false },
      ],
      total: 5127,
      guest: {
        title: "Mrs.",
        fullName: "Haruka Takahashi",
        email: "h.takahashi@example.jp",
        phoneCode: "+81",
        phone: "90 4412 8870",
        country: "Japan",
        idType: "Driver's License",
        idNumber: "JP-3391-0028",
        arrivalTime: "16:00",
        purpose: "Family Vacation",
        bedPref: "King + Twin Futons",
        pickup: "Arrival Only",
        dietary: ["Vegetarian"],
        specialRequests: "Child-size yukata robe (age 7) and extra feather pillows.",
        emergencyName: "Kenji Takahashi",
        emergencyPhone: "+81 90 1120 4451",
      },
      adminNotes: "15% long-stay offer applied. Child amenity set assigned to housekeeping.",
    },
    {
      id: "SORA-2027-5217",
      createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
      status: "Pending",
      checkIn: seedDateOffset(8),
      checkOut: seedDateOffset(10),
      nights: 2,
      adults: 2,
      kids: 0,
      roomSlug: "sanctuary",
      roomName: "Sanctuary Suite",
      roomSize: 130,
      roomView: "Summit & cliffside",
      roomBase: 4200,
      discount: 0,
      offerName: "Lanterns for two",
      extras: [
        { id: "supper", title: "Kaiseki supper under pine lanterns", price: 0, complimentary: true },
        { id: "boat", title: "Lake Ashi wooden skiff cruise", price: 440, complimentary: false },
      ],
      total: 4640,
      guest: {
        title: "Dr.",
        fullName: "Camille Laurent",
        email: "c.laurent@example.fr",
        phoneCode: "+33",
        phone: "6 74 28 91 05",
        country: "France",
        idType: "Passport",
        idNumber: "21FR88341",
        arrivalTime: "17:00",
        purpose: "Wellness & Onsen",
        bedPref: "King Bed",
        pickup: "Arrival & Departure",
        dietary: ["Gluten-free"],
        specialRequests: "Prefer quiet west-wing dinner seating overlooking the gorge.",
        emergencyName: "Henri Laurent",
        emergencyPhone: "+33 6 12 45 90 31",
      },
      adminNotes: "Awaiting confirmation of Lake Ashi wooden boatman schedule.",
    },
    {
      id: "SORA-2027-5301",
      createdAt: new Date(Date.now() - 86400000 * 1).toISOString(),
      status: "Confirmed",
      checkIn: seedDateOffset(5),
      checkOut: seedDateOffset(7),
      nights: 2,
      adults: 2,
      kids: 0,
      roomSlug: "hinoki",
      roomName: "Hinoki Room",
      roomSize: 30,
      roomView: "Moss garden",
      roomBase: 1040,
      discount: 0,
      offerName: "",
      extras: [
        { id: "pesto", title: "Matcha & confection whisking", price: 170, complimentary: false },
      ],
      total: 1210,
      guest: {
        title: "Ms.",
        fullName: "Aulia Rahmawati",
        email: "aulia.rahma@example.id",
        phoneCode: "+62",
        phone: "813 7710 2205",
        country: "Indonesia",
        idType: "Passport",
        idNumber: "C9048123",
        arrivalTime: "15:00",
        purpose: "Leisure / Retreat",
        bedPref: "King Bed",
        pickup: "No pickup needed",
        dietary: ["Halal-friendly"],
        specialRequests: "Morning matcha workshop preferred on day two around 10:00.",
        emergencyName: "Budi Santoso",
        emergencyPhone: "+62 811 9034 1122",
      },
      adminNotes: "Tea master confirmed for Day 2 at 10:00 AM.",
    },
    {
      id: "SORA-2027-4520",
      createdAt: new Date(Date.now() - 86400000 * 14).toISOString(),
      status: "Checked Out",
      checkIn: seedDateOffset(-9),
      checkOut: seedDateOffset(-6),
      nights: 3,
      adults: 2,
      kids: 0,
      roomSlug: "sakura",
      roomName: "Sakura Suite",
      roomSize: 60,
      roomView: "Valley & summit",
      roomBase: 2850,
      discount: 0,
      offerName: "",
      extras: [
        { id: "spa", title: "Hinoki hot spring oil massage", price: 155, complimentary: false },
      ],
      total: 3005,
      guest: {
        title: "Mr.",
        fullName: "Wei-Lin Chen",
        email: "weilin.chen@example.com",
        phoneCode: "+86",
        phone: "138 0021 9943",
        country: "China",
        idType: "Passport",
        idNumber: "EB5549012",
        arrivalTime: "18:00",
        purpose: "Business",
        bedPref: "Twin Futons",
        pickup: "Arrival Only",
        dietary: [],
        specialRequests: "High-speed workspace lighting check prior to arrival.",
        emergencyName: "Mei Chen",
        emergencyPhone: "+86 139 1122 8801",
      },
      adminNotes: "Completed stay smoothly. Five-star departure note left in silk ledger.",
    },
    {
      id: "SORA-2027-4688",
      createdAt: new Date(Date.now() - 86400000 * 10).toISOString(),
      status: "Cancelled",
      checkIn: seedDateOffset(1),
      checkOut: seedDateOffset(3),
      nights: 2,
      adults: 2,
      kids: 0,
      roomSlug: "kaze",
      roomName: "Kaze Room",
      roomSize: 35,
      roomView: "Mist ridge",
      roomBase: 1220,
      discount: 0,
      offerName: "",
      extras: [],
      total: 1220,
      guest: {
        title: "Ms.",
        fullName: "Elena Vance",
        email: "elena.vance@example.com",
        phoneCode: "+1",
        phone: "415 555 0198",
        country: "United States",
        idType: "Passport",
        idNumber: "588912044",
        arrivalTime: "16:30",
        purpose: "Leisure / Retreat",
        bedPref: "King Bed",
        pickup: "No pickup needed",
        dietary: ["No nuts"],
        specialRequests: "Flight rescheduled; requested cancellation inside free window.",
        emergencyName: "Marcus Vance",
        emergencyPhone: "+1 415 555 0142",
      },
      adminNotes: "Cancelled free of charge 8 days prior to arrival.",
    },
  ];
}

function loadBookings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore corrupted storage
  }
  return createSeedBookings();
}

export function BookingProvider({ children }) {
  const [bookings, setBookings] = useState(loadBookings);
  const [isAdminAuth, setIsAdminAuth] = useState(() => {
    try {
      return sessionStorage.getItem(AUTH_KEY) === "1";
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
    } catch {
      // ignore storage errors
    }
  }, [bookings]);

  const addBooking = (record) => {
    const year = new Date().getUTCFullYear();
    const rand = String(Math.floor(1000 + Math.random() * 8999));
    const entry = {
      id: record.id || `SORA-${year}-${rand}`,
      createdAt: new Date().toISOString(),
      status: "Pending",
      adminNotes: "",
      ...record,
    };
    setBookings((prev) => [entry, ...prev]);
    return entry;
  };

  const updateStatus = (id, status) => {
    setBookings((prev) =>
      prev.map((b) => (b.id === id ? { ...b, status } : b)),
    );
  };

  const updateNotes = (id, adminNotes) => {
    setBookings((prev) =>
      prev.map((b) => (b.id === id ? { ...b, adminNotes } : b)),
    );
  };

  const deleteBooking = (id) => {
    setBookings((prev) => prev.filter((b) => b.id !== id));
  };

  const resetDemoBookings = () => {
    setBookings(createSeedBookings());
  };

  const adminLogin = (email, password) => {
    const ok =
      email.trim().toLowerCase() === "admin@sora-sanctuary.example" &&
      password.trim() === "sora2027";
    if (ok) {
      setIsAdminAuth(true);
      try {
        sessionStorage.setItem(AUTH_KEY, "1");
      } catch {}
    }
    return ok;
  };

  const adminLogout = () => {
    setIsAdminAuth(false);
    try {
      sessionStorage.removeItem(AUTH_KEY);
    } catch {}
  };

  const stats = useMemo(() => {
    const active = bookings.filter((b) => b.status !== "Cancelled");
    const revenue = active.reduce((sum, b) => sum + (b.total || 0), 0);
    const pendingCount = bookings.filter((b) => b.status === "Pending").length;
    const confirmedCount = bookings.filter((b) => b.status === "Confirmed").length;
    const checkedInCount = bookings.filter((b) => b.status === "Checked In").length;
    const checkedOutCount = bookings.filter((b) => b.status === "Checked Out").length;
    const cancelledCount = bookings.filter((b) => b.status === "Cancelled").length;
    const totalNights = active.reduce((sum, b) => sum + (b.nights || 0), 0);
    const occupiedRooms = new Set(
      bookings
        .filter((b) => b.status === "Checked In" || b.status === "Confirmed")
        .map((b) => b.roomSlug),
    ).size;
    const occupancyPct = Math.min(100, Math.round((occupiedRooms / rooms.length) * 100));
    const avgStayValue = active.length ? Math.round(revenue / active.length) : 0;
    return {
      totalBookings: bookings.length,
      revenue,
      pendingCount,
      confirmedCount,
      checkedInCount,
      checkedOutCount,
      cancelledCount,
      totalNights,
      occupiedRooms,
      occupancyPct,
      avgStayValue,
    };
  }, [bookings]);

  const value = {
    bookings,
    stats,
    addBooking,
    updateStatus,
    updateNotes,
    deleteBooking,
    resetDemoBookings,
    isAdminAuth,
    adminLogin,
    adminLogout,
  };

  return (
    <BookingContext.Provider value={value}>{children}</BookingContext.Provider>
  );
}

export function useBookings() {
  const ctx = useContext(BookingContext);
  if (!ctx) throw new Error("useBookings must be used inside BookingProvider");
  return ctx;
}
