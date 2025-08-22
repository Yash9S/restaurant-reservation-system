# Restaurant Reservation Management System

A comprehensive web application for managing restaurant reservations with customer and staff interfaces.

## 🚀 Features

### Customer Features
- **Table Discovery**: Browse available time slots with detailed information
- **Advanced Search & Filtering**: Filter by date, party size, area, price range
- **Reservation Management**: Book, modify, and cancel reservations
- **Review System**: Rate and review dining experiences
- **Personal Dashboard**: View reservation history and manage preferences

### Staff Features
- **Reservation Management**: Add, edit, and manage time slots
- **Table Management**: Track occupancy and handle walk-ins
- **Customer Management**: View customer history and manage requests
- **Reporting**: Generate booking reports and analytics

## 🛠 Technology Stack

- **Frontend**: Next.js 15.4.6, React 19.1.0, Tailwind CSS 4
- **Backend**: Next.js API Routes
- **Database**: SQLite with Sequelize ORM
- **Authentication**: JWT with bcryptjs
- **UI Components**: Lucide React Icons, Headless UI
- **Form Handling**: React Hook Form
- **Notifications**: React Hot Toast

## 📋 Prerequisites

- Node.js 18+ 
- npm or pnpm

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Environment Setup
Create a `.env.local` file in the root directory with:
```env
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRE=24h
NODE_ENV=development
NEXTAUTH_SECRET=your-nextauth-secret-key
NEXTAUTH_URL=http://localhost:3000
```

### 3. Setup Database
```bash
npm run setup
```

### 4. Start Development Server
```bash
npm run dev
```

### 5. Access the Application
Open [http://localhost:3000](http://localhost:3000)

## 👥 Demo Accounts

### Admin Account
- **Email**: staff@demo.com
- **Password**: demo123
- **Access**: Full admin dashboard with all management features

### Customer Account
- **Email**: customer@demo.com
- **Password**: demo123
- **Access**: Customer dashboard with reservation management

## 📱 Application Structure

```
restaurant-reservation-system/
├── app/                    # Next.js App Router
│   ├── api/               # API Routes
│   │   ├── auth/          # Authentication endpoints
│   │   ├── reservations/  # Reservation management
│   │   └── timeslots/     # Time slot management
│   ├── admin/             # Admin dashboard pages
│   ├── dashboard/         # Customer dashboard
│   ├── login/             # Login page
│   └── register/          # Registration page
├── components/            # Reusable UI components
├── lib/                   # Database and utility functions
├── scripts/               # Database setup scripts
└── public/                # Static assets
```

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login

### Reservations
- `GET /api/timeslots/available` - Get available time slots
- `POST /api/reservations/book/[id]` - Book a reservation
- `GET /api/reservations` - Get user reservations

### Admin
- `POST /api/init-demo` - Initialize demo data

## 🎯 Core Functionality

### Customer Journey
1. **Browse**: View available time slots on homepage
2. **Filter**: Use search filters to find perfect slots
3. **Book**: Select time slot and complete reservation
4. **Manage**: View and modify reservations in dashboard
5. **Review**: Rate dining experience after visit

### Staff Workflow
1. **Manage Slots**: Add and configure available time slots
2. **Monitor**: Track current reservations and table status
3. **Handle**: Manage walk-ins and special requests
4. **Report**: Generate booking analytics and reports

## 🔒 Security Features

- JWT-based authentication
- Password hashing with bcryptjs
- Role-based access control
- Input validation and sanitization
- SQL injection prevention with Sequelize

## 📊 Database Schema

### Core Tables
- **users**: Customer and staff accounts
- **restaurant_areas**: Dining areas (indoor, outdoor, etc.)
- **restaurant_tables**: Table configurations
- **time_slots**: Available booking slots
- **reservations**: Customer bookings
- **reviews**: Customer ratings and feedback

## 🎨 UI/UX Features

- **Responsive Design**: Works on desktop, tablet, and mobile
- **Modern Interface**: Clean, intuitive design with Tailwind CSS
- **Real-time Updates**: Live availability status
- **Accessibility**: Keyboard navigation and screen reader support
- **Loading States**: Smooth user experience with loading indicators

## 🚀 Deployment

### Local Development
```bash
npm run dev
```

### Production Build
```bash
npm run build
npm start
```

## 📝 Development Notes

### Assumptions Made
- Restaurant operates daily with standard dining hours
- Time slots are 2-hour blocks
- Party size validation based on table capacity
- Admin can override booking restrictions
- Reviews are posted after reservation completion

### Future Enhancements
- Real-time notifications
- Payment integration
- Email/SMS confirmations
- Advanced analytics dashboard
- Mobile app development
- Integration with POS systems

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is created for interview assignment purposes.

## 🆘 Support

For issues or questions:
1. Check the documentation
2. Review error logs
3. Ensure all dependencies are installed
4. Verify environment variables are set correctly

---

**Built with ❤️ for Restaurant Management Excellence**
