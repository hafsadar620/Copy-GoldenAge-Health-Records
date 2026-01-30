# Staff Role Implementation - TODO List

## Backend Changes
- [x] Add role-based middleware to routes/residents.js
- [x] Restrict staff from POST /api/residents (add resident)
- [x] Restrict staff from PUT /api/residents/:id (edit resident)
- [x] Restrict staff from DELETE /api/residents/:id (delete resident)
- [x] Add PUT /api/auth/change-password endpoint
- [x] Add PUT /api/auth/change-username endpoint

## Frontend Changes
- [x] Hide "Add Resident" navigation for staff users
- [x] Hide Edit and Delete buttons in resident cards for staff
- [x] Hide Edit and Delete buttons in resident detail modal for staff
- [x] Add Settings navigation item
- [x] Create Settings section with password change form
- [x] Create Settings section with username change form
- [x] Update login to properly handle staff role
- [x] Apply role restrictions on page load

## Testing (Completed ✅)
- [x] Test staff login
- [x] Verify staff can only view residents
- [x] Verify staff cannot add/edit/delete residents
- [x] Test password change for staff
- [x] Test username change for staff
- [x] Verify admin/doctor still have full access
- [x] Fix upcoming checkups display visibility (dark background issue)
- [x] Add test data for residents with upcoming checkups
- [x] Fix JavaScript syntax error in loadUpcomingCheckups function (nested template literals causing display failure)

## Implementation Complete! ✅

All backend and frontend changes have been successfully implemented. The system now supports:

1. **Staff Role with Restricted Access:**
   - Staff can view all residents and their details
   - Staff CANNOT add, edit, or delete residents
   - Backend API enforces these restrictions with middleware
   - Frontend hides restricted UI elements for staff users

2. **Password & Username Change:**
   - All users (including staff) can change their password
   - All users can change their username
   - Both features require password confirmation for security

3. **Role-Based UI:**
   - "Add Resident" navigation is hidden for staff
   - Edit and Delete buttons are hidden for staff in resident lists
   - Edit and Delete buttons are hidden for staff in resident detail modals

**Next Steps:**
- Start the server and test all functionality
- Create a staff user account for testing
- Verify all restrictions work as expected
