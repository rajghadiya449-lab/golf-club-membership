const { membershipCatalog, getMembershipPlan } = require('../data/membershipCatalog');
const { createPurchase, getPurchasesForUser } = require('../repositories/membershipRepository');

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const validBillingCycles = ['monthly', 'annual'];
const validPaymentMethods = ['Card', 'UPI', 'Bank Transfer'];
const validOnboardingTracks = ['Club Access', 'Coaching', 'Corporate', 'Family'];

const isPastDate = (value) => {
  const startDate = new Date(`${value}T00:00:00`);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Number.isNaN(startDate.getTime()) || startDate < today;
};

exports.getCatalog = async (req, res) => {
  res.json(membershipCatalog);
};

exports.createPurchase = async (req, res) => {
  try {
    const {
      name,
      email,
      planId,
      billingCycle,
      startDate,
      paymentMethod,
      onboardingTrack = 'Club Access',
      notes = ''
    } = req.body;

    const purchaserName = (name || req.user?.name || '').trim();
    const purchaserEmail = (email || req.user?.email || '').trim().toLowerCase();

    if (!purchaserName || purchaserName.length < 2) {
      return res.status(400).json({ error: 'Please enter the member name' });
    }

    if (!purchaserEmail || !emailPattern.test(purchaserEmail)) {
      return res.status(400).json({ error: 'Please enter a valid email address' });
    }

    const plan = getMembershipPlan(planId);
    if (!plan) {
      return res.status(400).json({ error: 'Please choose a valid membership plan' });
    }

    if (!validBillingCycles.includes(billingCycle)) {
      return res.status(400).json({ error: 'Please choose monthly or annual billing' });
    }

    if (!startDate || isPastDate(startDate)) {
      return res.status(400).json({ error: 'Please choose a valid future activation date' });
    }

    if (!validPaymentMethods.includes(paymentMethod)) {
      return res.status(400).json({ error: 'Please choose a valid payment method' });
    }

    if (!validOnboardingTracks.includes(onboardingTrack)) {
      return res.status(400).json({ error: 'Please choose a valid onboarding track' });
    }

    const price = billingCycle === 'annual' ? plan.annualPrice : plan.monthlyPrice;

    const purchase = await createPurchase({
      userId: req.user?.userId || null,
      purchaserName,
      email: purchaserEmail,
      planId: plan.id,
      planName: plan.name,
      billingCycle,
      startDate,
      paymentMethod,
      onboardingTrack,
      price,
      notes: notes.trim()
    });

    res.status(201).json({
      message: 'Membership activated successfully',
      purchase
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getMyPurchases = async (req, res) => {
  try {
    const purchases = await getPurchasesForUser(req.user);
    res.json(purchases);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
