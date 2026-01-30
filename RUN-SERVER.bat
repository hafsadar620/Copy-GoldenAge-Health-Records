@echo off
echo.
echo ========================================
echo   🏥 GoldenAge Health Records Server
echo ========================================
echo.

echo 📦 Checking Node.js installation...
node --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Node.js is not installed!
    echo Please download and install Node.js from: https://nodejs.org/
    echo Press any key to exit...
    pause >nul
    exit /b 1
)
echo ✅ Node.js found!

echo.
echo 📦 Checking MongoDB connection...
mongod --version >nul 2>&1
if errorlevel 1 (
    echo ⚠️  MongoDB not found locally. Using MongoDB Atlas?
    echo Please make sure MongoDB is running or update .env file with Atlas connection.
) else (
    echo ✅ MongoDB found!
)

echo.
echo 📦 Installing dependencies...
npm install
if errorlevel 1 (
    echo ❌ Failed to install dependencies!
    pause
    exit /b 1
)
echo ✅ Dependencies installed!

echo.
echo 👤 Creating admin user...
node scripts/createAdmin.js
echo ✅ Admin user ready!

echo.
echo 🚀 Starting server...
echo.
echo ========================================
echo   🌐 Server will be available at:
echo   http://localhost:5000
echo ========================================
echo.
echo 📝 Login Credentials:
echo Username: admin
echo Password: admin123
echo.
echo Press Ctrl+C to stop the server
echo ========================================
echo.

npm start
