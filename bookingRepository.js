const crypto = require('crypto');

const Booking = require('../models/Booking');
const { isDatabaseConnected } = require('../config/database');
const { readStore, updateStore } = require('../lib/fileStore');

const createBookingReference = () => {
  const dateStamp = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const suffix = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `GV-${dateStamp}-${suffix}`;
};

const serializeBooking = (booking) => {
  if (!booking) {
    return null;
  }

  const playDate = booking.playDate instanceof Date
    ? booking.playDate.toISOString().slice(0, 10)
    : String(booking.playDate).slice(0, 10);

  return {
    id: String(booking._id || booking.id),
    userId: booking.userId ? String(booking.userId) : null,
    bookingReference: booking.bookingReference,
    name: booking.name,
    email: booking.email,
    playDate,
    session: booking.session,
    membershipPlan: booking.membershipPlan,
    players: booking.players,
    paymentMethod: booking.paymentMethod,
    notes: booking.notes || '',
    status: booking.status || 'confirmed',
    createdAt: booking.createdAt || null,
    updatedAt: booking.updatedAt || null
  };
};

const createBooking = async (payload) => {
  const bookingPayload = {
    ...payload,
    bookingReference: createBookingReference(),
    status: 'confirmed'
  };

  if (isDatabaseConnected()) {
    const booking = await Booking.create(bookingPayload);
    return serializeBooking(booking);
  }

  const timestamp = new Date().toISOString();
  const booking = {
    id: crypto.randomUUID(),
    ...bookingPayload,
    createdAt: timestamp,
    updatedAt: timestamp
  };

  await updateStore((store) => {
    store.bookings.push(booking);
    return store;
  });

  return serializeBooking(booking);
};

const getBookingsForUser = async ({ userId, email, role }) => {
  if (isDatabaseConnected()) {
    const query = role === 'admin'
      ? {}
      : {
          $or: [
            { userId: userId || null },
            { email }
          ]
        };

    const bookings = await Booking.find(query).sort({ createdAt: -1 }).limit(25);
    return bookings.map(serializeBooking);
  }

  const store = await readStore();
  const filtered = role === 'admin'
    ? store.bookings
    : store.bookings.filter((booking) => (
        (userId && String(booking.userId) === String(userId)) ||
        booking.email === email
      ));

  return filtered
    .sort((left, right) => new Date(right.createdAt) - new Date(left.createdAt))
    .slice(0, 25)
    .map(serializeBooking);
};

const countBookings = async () => {
  if (isDatabaseConnected()) {
    return Booking.countDocuments({});
  }

  const store = await readStore();
  return store.bookings.length;
};

module.exports = {
  countBookings,
  createBooking,
  getBookingsForUser
};
