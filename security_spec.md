# TAZRZIT Marketplace Security Specification

## 1. Data Invariants
1. **Identity Integrity**: Every user-owned document (`orders`, `reviews`, `users/{userId}`, `addresses`, `wishlist`, `cart`, `inquiries`) must enforce `owner == request.auth.uid` and `request.auth.token.email_verified == true` for writes.
2. **RBAC Isolation**: Role privileges (`admin`) cannot be self-assigned in `/users/{userId}` (`role == 'customer'` on user create, immutable by user on update). Admin access requires either the verified bootstrapped admin email (`obahou31@gmail.com` with `email_verified == true`) or a matching document in `/admins/{uid}` with `email_verified == true`.
3. **Catalog & Coupon Integrity**: Only verified admins may create, modify, or delete `/products`, `/categories`, `/collections`, `/coupons`, and `/meta`. Customers can `get` a specific `/coupons/{code}` but cannot `list` coupons.
4. **PII Isolation**: `/users/{userId}`, `/users/{userId}/addresses`, and `/orders` contain PII and are strictly isolated to `isOwner` or `isAdmin()`. No blanket `isSignedIn()` reads.
5. **Relational & Referential Integrity**: Reviews must reference an existing `/products/{productId}` document. Cart and wishlist items must reference an existing `/products/{productId}` document.
6. **Temporal & Immutable Fields**: `createdAt == request.time` on creation and immutable on update; `updatedAt == request.time` on creation and update; `userId`/`uid`/`productId` are immutable once created.
7. **Order Terminal State Locking**: Once an order reaches `delivered`, `cancelled`, or `refunded`, customers cannot modify it; customers can only cancel orders while `status == 'pending_confirmation'`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Self-Role Escalation**: User writes `/users/{uid}` with `role: "admin"` -> `PERMISSION_DENIED`.
2. **Ghost/Shadow Field Injection**: User creates an order or review with an extra `isAdminApproved: true` or `bypassPayment: true` key -> `PERMISSION_DENIED`.
3. **Email Spoofing**: Unverified account with `email: "obahou31@gmail.com"` and `email_verified: false` tries to create a product -> `PERMISSION_DENIED`.
4. **ID Poisoning**: Attacker passes a 500-char or slash-containing document ID on `create` -> `PERMISSION_DENIED`.
5. **PII Blanket Scrape (`list`)**: Non-admin authenticated user attempts `list` on `/orders` without `where('userId', '==', uid)` or attempts `get` on another user's `/users/{otherUid}` -> `PERMISSION_DENIED`.
6. **Coupon Enumeration**: Non-admin user attempts `list` on `/coupons` -> `PERMISSION_DENIED`.
7. **Timestamp Forgery**: Client creates `/reviews/{id}` with backdated `createdAt` not equal to `request.time` -> `PERMISSION_DENIED`.
8. **Orphaned Review**: Client creates `/reviews/{id}` referencing a non-existent `productId` -> `PERMISSION_DENIED`.
9. **Price/Status Tampering**: Customer creates an order with `status: "delivered"` or `paymentStatus: "paid"` -> `PERMISSION_DENIED`.
10. **Terminal State Bypass**: Customer tries to update a `delivered` order back to `pending_confirmation` -> `PERMISSION_DENIED`.
11. **Value Poisoning**: Customer submits an order with `totalMad: -500` or `items: []` or review `rating: 99` -> `PERMISSION_DENIED`.
12. **Array Unbounded Bloat**: Attacker tries to submit 50 items or tags in a single document array exceeding `.size()` limits -> `PERMISSION_DENIED`.
