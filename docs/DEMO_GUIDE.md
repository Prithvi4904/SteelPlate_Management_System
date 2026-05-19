# Demo Guide

## Demo flow

1. Open the landing page and explain the four roles.
2. Log in as an employee and show:
   - meal booking
   - recurring booking
   - order history
   - expense visibility
   - feedback submission
3. Log in as a visitor and show:
   - simple verification
   - meal booking
   - token-based order history
4. Log in as canteen staff and show:
   - live order monitor
   - token verification
   - served status update
5. Log in as HR and show:
   - company payable summary
   - bulk guest booking
   - CSV report export

## Demo credentials

- Employee: `TSC1001` / `Operations` / `9876543210`
- Visitor: `VIS2001` / `9000011111`
- Staff: `canteen.staff` / `staff123`
- HR: `hr.manager` / `hr123`

## Key rules to mention

- Working days are Monday to Friday.
- Standard booking closes 30 minutes before meal start.
- Bulk hospitality booking above 10 meals requires 4-hour advance booking.
- Employees can track expense history.
- Visitors can see only order history.
- Staff verify digital tokens before serving food.

## Innovation points to mention

- MongoDB-backed structure for future company rollout
- JWT role-based security
- HR export flow
- Digital-token-based serving workflow
- Ready for QR, SSO, payroll integration, and notifications
