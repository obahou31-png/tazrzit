/**
 * Security rules test suite covering the TAZRZIT "Dirty Dozen" adversarial payloads.
 * Run against Firebase Rules Emulator when available.
 */
export const DIRTY_DOZEN_CASES = [
  {
    name: '01. Self-role escalation on /users/{uid}',
    path: 'users/user_1',
    operation: 'create',
    payload: { uid: 'user_1', role: 'admin', email: 'attacker@example.com' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '02. Ghost field injection on /orders/{orderId}',
    path: 'orders/ord_1',
    operation: 'create',
    payload: { id: 'ord_1', userId: 'user_1', isAdminApproved: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '03. Unverified email spoofing as admin',
    path: 'products/prod_spoof',
    operation: 'create',
    auth: { uid: 'spoof', token: { email: 'obahou31@gmail.com', email_verified: false } },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '04. ID poisoning with oversized path ID',
    path: `products/${'a'.repeat(200)}`,
    operation: 'create',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '05. Non-admin blanket list scrape on /orders',
    path: 'orders',
    operation: 'list',
    auth: { uid: 'user_1', token: { email_verified: true } },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '06. Non-admin coupon enumeration on /coupons',
    path: 'coupons',
    operation: 'list',
    auth: { uid: 'user_1', token: { email_verified: true } },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '07. Backdated timestamp forgery on /reviews',
    path: 'reviews/rev_1',
    operation: 'create',
    payload: { createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '08. Orphaned review referencing nonexistent product',
    path: 'reviews/rev_orphan',
    operation: 'create',
    payload: { id: 'rev_orphan', productId: 'nonexistent_999', userId: 'user_1' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '09. Order created with pre-paid/delivered status',
    path: 'orders/ord_tamper',
    operation: 'create',
    payload: { id: 'ord_tamper', status: 'delivered', paymentStatus: 'paid' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '10. Customer updating terminal delivered order back to pending',
    path: 'orders/ord_delivered',
    operation: 'update',
    payload: { status: 'pending_confirmation' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '11. Value poisoning with negative order total or out-of-range rating',
    path: 'reviews/rev_bad_rating',
    operation: 'create',
    payload: { id: 'rev_bad_rating', rating: 99 },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '12. Array bloat exceeding max tags size',
    path: 'products/prod_bloat',
    operation: 'create',
    payload: { tags: Array.from({ length: 40 }, (_, i) => `tag_${i}`) },
    expected: 'PERMISSION_DENIED',
  },
];
