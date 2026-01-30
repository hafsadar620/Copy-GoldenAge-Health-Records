# Staff Role Implementation Guide

## Overview
This guide explains the staff role implementation in the GoldenAge Health Records system. Staff members have restricted access compared to admin and doctor roles.

## Features Implemented

### 1. Staff Role Permissions

**What Staff CAN Do:**
- ✅ Login to the system
- ✅ View dashboard with statistics
- ✅ View all residents and their details
- ✅ Search for residents
- ✅ View medicine reminders
- ✅ Change their own password
- ✅ Change their own username
- ✅ Print resident details

**What Staff CANNOT Do:**
- ❌ Add new residents
- ❌ Edit existing residents
- ❌ Delete residents

### 2. Backend Security

**API Endpoints Protected:**
- `POST /api/residents` - Only admin/doctor can create residents
- `PUT /api/residents/:id` - Only admin/doctor can update residents
- `DELETE /api/residents/:id` - Only admin/doctor can delete residents

**New Endpoints Added:**
- `PUT /api/auth/change-password` - Change user password (all roles)
- `PUT /api/auth/change-username` - Change username (all roles)

### 3. Frontend UI Restrictions

**For Staff Users:**
- "Add Resident" navigation item is hidden
- Edit and Delete buttons are hidden in resident cards
- Edit and Delete buttons are hidden in resident detail modals
- Settings section is available for password/username changes

## How to Create a Staff User

### Method 1: Using the Script (Recommended)
```bash
node scripts/createStaff.js
```

This will create a staff user with:
- Username: `staff`
- Password: `staff123`
- Role: `staff`

### Method 2: Using the Register API
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "staffuser",
    "password": "yourpassword",
    "role": "staff",
    "fullName": "Staff Name",
    "email": "staff@example.com",
    "phone": "1234567890"
  }'
```

## Testing the Implementation

### 1. Test Staff Login
1. Start the server: `npm start`
2. Open the website: `START-WEBSITE.bat` or open `index.html`
3. Login with staff credentials
4. Verify the role is displayed as "Staff: username"

### 2. Test View Permissions
1. Navigate to "Residents" section
2. Verify you can see all residents
3. Click "View Details" on any resident
4. Verify you can see all information

### 3. Test Restricted Actions
1. Verify "Add Resident" navigation is NOT visible
2. Verify Edit and Delete buttons are NOT visible in resident cards
3. Try to access add/edit functionality directly - should show error

### 4. Test Settings
1. Navigate to "Settings" section
2. Test changing password:
   - Enter current password
   - Enter new password
   - Confirm new password
   - Submit and verify success
3. Test changing username:
   - Enter new username
   - Enter password for confirmation
   - Submit and verify success

### 5. Test Backend Security
Try to make API calls directly (should be blocked):

```bash
# Try to add resident as staff (should fail)
curl -X POST http://localhost:5000/api/residents \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_STAFF_TOKEN" \
  -d '{"name": "Test", "age": 70, "gender": "Male", "room": "101"}'

# Expected response: 403 Forbidden
# {"success": false, "message": "Access denied. Staff members do not have permission for this action."}
```

## File Changes Summary

### Backend Files Modified:
1. **routes/residents.js**
   - Added `restrictStaff` middleware
   - Applied middleware to POST, PUT, DELETE routes

2. **routes/auth.js**
   - Added `PUT /api/auth/change-password` endpoint
   - Added `PUT /api/auth/change-username` endpoint

### Frontend Files Modified:
1. **index.html**
   - Added Settings navigation item
   - Added Settings section with password/username change forms

2. **css/style.css**
   - Added styles for settings container and cards

3. **js/app.js**
   - Added `applyRoleRestrictions()` function
   - Modified resident list rendering to hide buttons for staff
   - Modified resident detail modal to hide buttons for staff
   - Added password change form handler
   - Added username change form handler
   - Added role checks in edit/delete functions

### New Files Created:
1. **scripts/createStaff.js** - Script to create staff user
2. **STAFF-ROLE-GUIDE.md** - This documentation file
3. **TODO.md** - Implementation tracking

## Security Notes

1. **Backend Validation**: All restrictions are enforced at the API level, not just in the UI
2. **Token-Based**: User role is stored in JWT token and verified on each request
3. **Password Security**: Passwords are hashed using bcrypt before storage
4. **Password Change**: Requires current password verification
5. **Username Change**: Requires password confirmation and checks for duplicates

## Troubleshooting

### Staff can still see Edit/Delete buttons
- Clear browser cache and reload
- Check if `currentUser.role` is correctly set to 'staff'
- Verify `applyRoleRestrictions()` is being called after login

### API returns 403 error for staff
- This is expected behavior for add/edit/delete operations
- Staff should only use view operations

### Password/Username change not working
- Verify server is running
- Check browser console for errors
- Ensure correct password is entered
- Check network tab for API response

## Future Enhancements

Possible improvements for the staff role:
- Add ability for staff to add notes to residents (read-only medical records)
- Create activity logs for staff actions
- Add shift management for staff
- Implement staff-specific dashboard with assigned residents
- Add notification system for staff

## Support

For issues or questions:
1. Check the console logs (browser and server)
2. Verify MongoDB connection
3. Ensure all dependencies are installed (`npm install`)
4. Check that environment variables are set correctly
