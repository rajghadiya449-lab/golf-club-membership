const membershipCatalog = [
  {
    id: 'practice-passport',
    name: 'Practice Passport',
    badge: 'Starter',
    headline: 'Unlimited range sessions and weekday club access.',
    monthlyPrice: 4900,
    annualPrice: 49900,
    benefits: [
      'Unlimited driving range balls and short-game access',
      'Weekday clubhouse entry and member-only events',
      'One swing assessment every quarter'
    ]
  },
  {
    id: 'executive-club',
    name: 'Executive Club',
    badge: 'Best Seller',
    headline: 'Priority tee times and premium weekday-to-weekend play.',
    monthlyPrice: 8900,
    annualPrice: 94900,
    benefits: [
      'Priority booking across peak tee windows',
      'Six guest passes every year',
      'Preferred pricing on coaching and pro-shop gear'
    ]
  },
  {
    id: 'championship-circle',
    name: 'Championship Circle',
    badge: 'Elite',
    headline: 'Full club access with concierge support and coaching credits.',
    monthlyPrice: 14900,
    annualPrice: 159000,
    benefits: [
      'Unlimited course access across all operating days',
      'Dedicated concierge for bookings and events',
      'Monthly coaching credits and locker privileges'
    ]
  }
];

const getMembershipPlan = (planId) => (
  membershipCatalog.find((plan) => plan.id === planId) || null
);

module.exports = {
  membershipCatalog,
  getMembershipPlan
};
