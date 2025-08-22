# Quick Setup Guide

## 🚀 Get Started in 5 Minutes

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: Create Environment File
Create a file named `.env.local` in the root directory with:
```env
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRE=24h
NODE_ENV=development
NEXTAUTH_SECRET=your-nextauth-secret-key
NEXTAUTH_URL=http://localhost:3000
```

### Step 3: Setup Database
```bash
npm run setup
```

### Step 4: Start the Application
```bash
npm run dev
```

### Step 5: Access the Application
Open [http://localhost:3000](http://localhost:3000)

## 👥 Demo Accounts

**Admin Account:**
- Email: staff@demo.com
- Password: demo123

**Customer Account:**
- Email: customer@demo.com  
- Password: demo123

## 🎯 What You Can Do

### As a Customer:
1. Browse available time slots on the homepage
2. Filter by date, party size, area, and price
3. Book reservations with special requests
4. View and manage your reservations in the dashboard
5. Rate your dining experience

### As an Admin:
1. Access the admin dashboard at `/admin`
2. View booking statistics and reports
3. Manage reservations and customer data
4. Configure restaurant settings

## 🔧 Troubleshooting

### If you see "Please install pg package manually":
1. The app is configured to use SQLite, not PostgreSQL
2. Make sure you've run `npm install` to install all dependencies
3. Clear the `.next` cache: `rm -rf .next`
4. Restart the development server

### If database setup fails:
1. Make sure you have Node.js 18+ installed
2. Check that all dependencies are installed
3. Ensure the `.env.local` file exists with JWT_SECRET

### If login doesn't work:
1. Make sure you've run `npm run setup` to create demo users
2. Check that the JWT_SECRET is set in `.env.local`
3. Try clearing browser localStorage and logging in again

## 📱 Features Implemented

✅ **Customer Features:**
- Table discovery with detailed information
- Advanced search and filtering
- Reservation booking system
- Personal dashboard
- Reservation management

✅ **Staff Features:**
- Admin dashboard
- Reservation management
- Customer management
- Booking reports

✅ **Technical Features:**
- JWT authentication
- SQLite database
- Responsive design
- Real-time availability
- Error handling

## 🎉 Ready to Demo!

Your restaurant reservation system is now ready for the interview! The application includes all core features mentioned in the requirements and is fully functional. 