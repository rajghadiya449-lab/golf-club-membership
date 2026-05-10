const crypto = require('crypto');

const MembershipPurchase = require('../models/MembershipPurchase');
const { isDatabaseConnected } = require('../config/database');
const { readStore, updateStore } = require('../lib/fileStore');

const createPurchaseReference = () => {
  const dateStamp = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const suffix = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `GM-${dateStamp}-${suffix}`;
};

const serializePurchase = (purchase) => {
  if (!purchase) {
    return null;
  }

  const startDate = purchase.startDate instanceof Date
    ? purchase.startDate.toISOString().slice(0, 10)
    : String(purchase.startDate).slice(0, 10);

  return {
    id: String(purchase._id || purchase.id),
    userId: purchase.userId ? String(purchase.userId) : null,
    purchaseReference: purchase.purchaseReference,
    purchaserName: purchase.purchaserName,
    email: purchase.email,
    planId: purchase.planId,
    planName: purchase.planName,
    billingCycle: purchase.billingCycle,
    startDate,
    paymentMethod: purchase.paymentMethod,
    onboardingTrack: purchase.onboardingTrack,
    price: purchase.price,
    status: purchase.status || 'active',
    notes: purchase.notes || '',
    createdAt: purchase.createdAt || null,
    updatedAt: purchase.updatedAt || null
  };
};

const createPurchase = async (payload) => {
  const purchasePayload = {
    ...payload,
    purchaseReference: createPurchaseReference(),
    status: 'active'
  };

  if (isDatabaseConnected()) {
    const purchase = await MembershipPurchase.create(purchasePayload);
    return serializePurchase(purchase);
  }

  const timestamp = new Date().toISOString();
  const purchase = {
    id: crypto.randomUUID(),
    ...purchasePayload,
    createdAt: timestamp,
    updatedAt: timestamp
  };

  await updateStore((store) => {
    store.membershipPurchases.push(purchase);
    return store;
  });

  return serializePurchase(purchase);
};

const getPurchasesForUser = async ({ userId, email, role }) => {
  if (isDatabaseConnected()) {
    const query = role === 'admin'
      ? {}
      : {
          $or: [
            { userId: userId || null },
            { email }
          ]
        };

    const purchases = await MembershipPurchase.find(query)
      .sort({ createdAt: -1 })
      .limit(25);

    return purchases.map(serializePurchase);
  }

  const store = await readStore();
  const filtered = role === 'admin'
    ? store.membershipPurchases
    : store.membershipPurchases.filter((purchase) => (
        (userId && String(purchase.userId) === String(userId)) ||
        purchase.email === email
      ));

  return filtered
    .sort((left, right) => new Date(right.createdAt) - new Date(left.createdAt))
    .slice(0, 25)
    .map(serializePurchase);
};

const countMembershipPurchases = async () => {
  if (isDatabaseConnected()) {
    return MembershipPurchase.countDocuments({});
  }

  const store = await readStore();
  return store.membershipPurchases.length;
};

module.exports = {
  countMembershipPurchases,
  createPurchase,
  getPurchasesForUser
};
