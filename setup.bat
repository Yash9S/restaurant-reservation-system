@echo off
echo ========================================
echo Restaurant Reservation System Setup
echo ========================================
echo.

echo Step 1: Installing dependencies...
npm install
if %errorlevel% neq 0 (
    echo Error: Failed to install dependencies
    pause
    exit /b 1
)
echo ✓ Dependencies installed successfully
echo.

echo Step 2: Creating environment file...
node create-env.js
if %errorlevel% neq 0 (
    echo Error: Failed to create environment file
    pause
    exit /b 1
)
echo ✓ Environment file created successfully
echo.

echo Step 3: Setting up database...
npm run setup
if %errorlevel% neq 0 (
    echo Error: Failed to setup database
    pause
    exit /b 1
)
echo ✓ Database setup completed successfully
echo.

echo Step 4: Creating demo users...
npm run create-demo-users
if %errorlevel% neq 0 (
    echo Error: Failed to create demo users
    pause
    exit /b 1
)
echo ✓ Demo users created successfully
echo.

echo ========================================
echo Setup completed successfully!
echo ========================================
echo.
echo To start the application, run:
echo   npm run dev
echo.
echo Then open your browser and go to:
echo   http://localhost:3000
echo.
echo Demo credentials:
echo   Customer: customer@demo.com / demo123
echo   Admin: staff@demo.com / demo123
echo.
pause 