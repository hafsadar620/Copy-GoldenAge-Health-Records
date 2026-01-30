# 🗄️ MongoDB Setup Guide - GoldenAge Health Records

## 📋 Complete Installation & Setup Instructions

### Option 1: Local MongoDB Installation (Recommended for Beginners)

#### Step 1: Install MongoDB

**For Windows:**
1. Download MongoDB Community Server from: https://www.mongodb.com/try/download/community
2. Run the installer (.msi file)
3. Choose "Complete" installation
4. Install MongoDB as a Service (check the box)
5. Install MongoDB Compass (GUI tool) - check the box
6. Click Install

**For Mac:**
```bash
# Using Homebrew
brew tap mongodb/brew
brew install mongodb-community
```

**For Linux (Ubuntu/Debian):**
```bash
# Import MongoDB public key
wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add -

# Create list file
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/6.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list

# Update and install
sudo apt-get update
sudo apt-get install -y mongodb-org

# Start MongoDB
sudo systemctl start mongod
sudo systemctl enable mongod
```

#### Step 2: Verify MongoDB Installation

Open Command Prompt/Terminal and run:
```bash
mongod --version
```

You should see MongoDB version information.

#### Step 3: Start MongoDB Service

**Windows:**
- MongoDB should start automatically as a service
- If not, open Services (Win + R, type `services.msc`)
- Find "MongoDB Server" and click Start

**Mac:**
```bash
brew services start mongodb-community
```

**Linux:**
```bash
sudo systemctl start mongod
```

---

### Option 2: MongoDB Atlas (Cloud - Free Tier)

If you don't want to install MongoDB locally, use MongoDB Atlas (cloud database):

1. Go to: https://www.mongodb.com/cloud/atlas/register
2. Create a free account
3. Create a new cluster (Free tier - M0)
4. Wait for cluster to be created (2-3 minutes)
5. Click "Connect"
6. Add your IP address to whitelist (or allow from anywhere: 0.0.0.0/0)
7. Create a database user (username & password)
8. Choose "Connect your application"
9. Copy the connection string
10. Replace `<password>` with your database password
11. Update `.env` file with this connection string

Example Atlas connection string:
```
MONGODB_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/goldenage-health-records?retryWrites=true&w=majority
```

---

## 🚀 Project Setup

### Step 1: Install Node.js

Download and install Node.js from: https://nodejs.org/
(Choose LTS version - Long Term Support)

Verify installation:
```bash
node --version
npm --version
```

### Step 2: Install Project Dependencies

Open terminal in project folder and run:

```bash
npm install
```

This will install:
- express (Web framework)
- mongoose (MongoDB driver)
- cors (Cross-origin requests)
- dotenv (Environment variables)
- bcryptjs (Password hashing)
- jsonwebtoken (Authentication)
- nodemon (Auto-restart server)

### Step 3: Configure Environment Variables

The `.env` file is already created. Update it if needed:

**For Local MongoDB:**
```env
MONGODB_URI=mongodb://localhost:27017/goldenage-health-records
PORT=5000
JWT_SECRET=your-secret-key-change-this-in-production
NODE_ENV=development
```

**For MongoDB Atlas:**
```env
MONGODB_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/goldenage-health-records?retryWrites=true&w=majority
PORT=5000
JWT_SECRET=your-secret-key-change-this-in-production
NODE_ENV=development
```

### Step 4: Create Admin User

Run this command to create the default admin user:

```bash
node scripts/createAdmin.js
```

You should see:
```
✅ Admin user created successfully!
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Username: admin
Password: admin123
Role: admin
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

### Step 5: Start the Server

```bash
npm start
```

Or for development (auto-restart on changes):
```bash
npm run dev
```

You should see:
```
✅ MongoDB Connected Successfully
🚀 Server running on http://localhost:5000
📊 Dashboard: http://localhost:5000
🔌 API: http://localhost:5000/api
```

### Step 6: Open the Website

Open your browser and go to:
```
http://localhost:5000
```

Login with:
- Username: `admin`
- Password: `admin123`

---

## 📁 Project Structure

```
GoldenAge Health Records/
│
├── models/                 # Database models
│   ├── User.js            # User model
│   └── Resident.js        # Resident model
│
├── routes/                # API routes
│   ├── auth.js           # Authentication routes
│   └── residents.js      # Resident management routes
│
├── scripts/              # Utility scripts
│   └── createAdmin.js    # Create admin user
│
├── css/                  # Stylesheets
│   └── style.css
│
├── js/                   # Frontend JavaScript
│   └── app.js
│
├── index.html            # Main HTML file
├── server.js             # Express server
├── package.json          # Dependencies
├── .env                  # Environment variables
└── README.md             # Documentation
```

---

## 🔧 Troubleshooting

### Problem: MongoDB connection error

**Solution:**
1. Make sure MongoDB service is running
2. Check connection string in `.env` file
3. For Atlas: Check IP whitelist and credentials

### Problem: "Cannot find module" error

**Solution:**
```bash
npm install
```

### Problem: Port 5000 already in use

**Solution:**
Change PORT in `.env` file:
```env
PORT=3000
```

### Problem: Admin user already exists

**Solution:**
This is normal if you've already created the admin user. You can login with existing credentials.

### Problem: CORS error in browser

**Solution:**
Make sure server is running and you're accessing from `http://localhost:5000`

---

## 🔒 Security Notes

### For Production Use:

1. **Change JWT Secret:**
   ```env
   JWT_SECRET=use-a-long-random-string-here-min-32-characters
   ```

2. **Change Admin Password:**
   - Login as admin
   - Create a new admin user with strong password
   - Delete the default admin

3. **Enable HTTPS:**
   - Use SSL certificate
   - Configure Express for HTTPS

4. **Restrict CORS:**
   ```javascript
   // In server.js
   app.use(cors({
       origin: 'https://yourdomain.com'
   }));
   ```

5. **Add Rate Limiting:**
   ```bash
   npm install express-rate-limit
   ```

6. **Use Environment Variables:**
   - Never commit `.env` file to Git
   - Use different credentials for production

---

## 📊 Database Collections

### Users Collection
```javascript
{
    username: String,
    password: String (hashed),
    role: String (doctor/staff/admin),
    fullName: String,
    email: String,
    phone: String,
    isActive: Boolean,
    createdAt: Date
}
```

### Residents Collection
```javascript
{
    name: String,
    age: Number,
    gender: String,
    room: String,
    emergencyContact: {
        name: String,
        phone: String,
        relationship: String
    },
    medicalHistory: String,
    diagnosis: String,
    medications: String,
    allergies: String,
    bloodGroup: String,
    checkupDate: Date,
    admissionDate: Date,
    isActive: Boolean,
    notes: Array,
    createdBy: ObjectId,
    updatedBy: ObjectId,
    createdAt: Date,
    updatedAt: Date
}
```

---

## 🌐 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user

### Residents
- `GET /api/residents` - Get all residents
- `GET /api/residents/:id` - Get single resident
- `POST /api/residents` - Create resident
- `PUT /api/residents/:id` - Update resident
- `DELETE /api/residents/:id` - Delete resident (soft delete)
- `POST /api/residents/:id/notes` - Add note to resident
- `GET /api/residents/stats/dashboard` - Get statistics

---

## 💾 Backup & Restore

### Backup Database

```bash
# Local MongoDB
mongodump --db goldenage-health-records --out ./backup

# MongoDB Atlas
mongodump --uri="mongodb+srv://username:password@cluster.mongodb.net/goldenage-health-records" --out ./backup
```

### Restore Database

```bash
# Local MongoDB
mongorestore --db goldenage-health-records ./backup/goldenage-health-records

# MongoDB Atlas
mongorestore --uri="mongodb+srv://username:password@cluster.mongodb.net/goldenage-health-records" ./backup/goldenage-health-records
```

---

## 📞 Support

For issues:
1. Check MongoDB is running: `mongod --version`
2. Check Node.js is installed: `node --version`
3. Check server logs in terminal
4. Verify `.env` configuration
5. Try restarting MongoDB service

---

## ✅ Quick Start Checklist

- [ ] MongoDB installed and running
- [ ] Node.js installed
- [ ] Dependencies installed (`npm install`)
- [ ] `.env` file configured
- [ ] Admin user created (`node scripts/createAdmin.js`)
- [ ] Server started (`npm start`)
- [ ] Website accessible at http://localhost:5000
- [ ] Successfully logged in with admin credentials

---

**Made with ❤️ for GoldenAge Old Age Home**
