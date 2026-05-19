# Product Roadmap

## Core actors

- Employee
- Visitor
- Canteen staff
- HR manager

## Business rules implemented in demo

- Employees are verified with employee ID, department, and phone number.
- Visitors are verified with visitor ID and phone number.
- Meals available: breakfast, lunch, evening snacks.
- Standard cutoff is 30 minutes before meal start.
- Bulk hospitality orders above 10 meals require 4 hour advance booking.
- Working days are Monday to Friday.
- Employees and HR can see expense history.
- Visitors can see order history but not internal expense ledger.
- Every successful booking generates a digital token.
- Staff can mark tokens as served.

## Suggested database collections for MongoDB

- `users`
- `employees`
- `visitors`
- `menus`
- `orders`
- `reviews`
- `departments`
- `auditLogs`

## Implemented in current version

1. MongoDB-backed user, order, and review models.
2. JWT authentication and role-protected routes.
3. Basic input validation, error middleware, and rate limiting.
4. React Router-based portal structure.
5. HR CSV report export.

## Recommended next evolution

1. Company SSO or OTP verification flow.
2. Scheduled jobs for recurring bookings and menu publishing.
3. QR code token generation and scanning.
4. Notification service for reminders and approvals.
5. Payroll, audit, and enterprise reporting integrations.

## Innovative features to propose

- Forecast next-day meal demand from booking patterns.
- QR-based fast lane at canteen counter.
- Menu personalization based on department shifts or dietary preference.
- Auto-escalation alert to canteen staff when bulk hospitality bookings are raised.
- Monthly satisfaction analytics from reviews for vendor performance tracking.
