const { createBooking, getBookingsForUser } = require('../repositories/bookingRepository');

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const validSessions = ['Early Bird', 'Morning', 'Afternoon', 'Twilight'];
const validMembershipPlans = [
  'Guest (Non-Member)',
  'Silver Member',
  'Gold Member',
  'Platinum Member'
];
const validPaymentMethods = ['Card', 'QR', 'UPI', 'Net Banking'];

const isPastDate = (value) => {
  const playDate = new Date(`${value}T00:00:00`);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Number.isNaN(playDate.getTime()) || playDate < today;
};

exports.createBooking = async (req, res) => {
  try {
    const {
      name,
      email,
      playDate,
      session,
      membershipPlan,
      players,
      paymentMethod,
      notes = ''
    } = req.body;

    if (!name || name.trim().length < 2) {
      return res.status(400).json({ error: 'Please enter the guest name' });
    }

    if (!email || !emailPattern.test(email)) {
      return res.status(400).json({ error: 'Please enter a valid email address' });
    }

    if (!playDate || isPastDate(playDate)) {
      return res.status(400).json({ error: 'Please choose a valid upcoming play date' });
    }

    if (!validSessions.includes(session)) {
      return res.status(400).json({ error: 'Please choose a valid tee time' });
    }

    if (!validMembershipPlans.includes(membershipPlan)) {
      return res.status(400).json({ error: 'Please choose a valid membership plan' });
    }

    const playerCount = Number(players);
    if (!Number.isInteger(playerCount) || playerCount < 1 || playerCount > 4) {
      return res.status(400).json({ error: 'Players must be between 1 and 4' });
    }

    if (!validPaymentMethods.includes(paymentMethod)) {
      return res.status(400).json({ error: 'Please choose a valid payment method' });
    }

    const booking = await createBooking({
      userId: req.user?.userId || null,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      playDate,
      session,
      membershipPlan,
      players: playerCount,
      paymentMethod,
      notes: notes.trim()
    });

    res.status(201).json({
      message: 'Booking confirmed successfully',
      booking
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getMyBookings = async (req, res) => {
  try {
    const bookings = await getBookingsForUser(req.user);
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
