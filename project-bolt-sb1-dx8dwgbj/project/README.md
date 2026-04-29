# Government Exam Preparation Platform - Frontend

A comprehensive React-based frontend for an online government exam preparation platform, designed to help students prepare for competitive exams like SSC, Railway, Banking, and more.

## 🚀 Features

### Core Functionality
- **Multi-role Authentication**: Support for Students, Educators, and Admins
- **Interactive Practice System**: Topic-wise and difficulty-based question practice
- **Live Contests**: Real-time exam participation with leaderboards
- **Performance Analytics**: Detailed progress tracking and insights
- **Social Learning**: Study groups, user following, and discussions
- **Gamification**: Badges, streaks, points, and achievements

### User Experience
- **Responsive Design**: Optimized for desktop, tablet, and mobile
- **Modern UI**: Clean, professional interface with smooth animations
- **Real-time Updates**: Live notifications and progress tracking
- **Accessibility**: WCAG compliant design patterns
- **Dark/Light Theme**: User preference support

### Technical Features
- **TypeScript**: Full type safety and better developer experience
- **Context API**: Efficient state management
- **Protected Routes**: Role-based access control
- **API Integration**: RESTful API communication
- **Error Handling**: Comprehensive error boundaries and user feedback

## 🛠️ Technology Stack

- **Frontend Framework**: React 18 with TypeScript
- **Build Tool**: Vite for fast development and building
- **Styling**: Tailwind CSS for utility-first styling
- **Icons**: Lucide React for consistent iconography
- **Routing**: React Router DOM for navigation
- **HTTP Client**: Axios for API communication
- **State Management**: React Context API

## 📦 Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd exam-platform-frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   ```bash
   cp .env.example .env
   ```
   Update the `.env` file with your backend API URL:
   ```
   VITE_API_BASE_URL=http://localhost:5000/api
   ```

4. **Start development server**
   ```bash
   npm run dev
   ```

5. **Build for production**
   ```bash
   npm run build
   ```

## 🏗️ Project Structure

```
src/
├── components/           # Reusable UI components
│   ├── ui/              # Basic UI components (Button, Card, etc.)
│   └── layout/          # Layout components (Header, Sidebar, etc.)
├── contexts/            # React Context providers
│   ├── AuthContext.tsx  # Authentication state management
│   ├── ThemeContext.tsx # Theme management
│   └── NotificationContext.tsx # Notification system
├── pages/               # Page components
│   ├── auth/           # Authentication pages
│   ├── dashboard/      # Dashboard and analytics
│   ├── practice/       # Practice interface
│   ├── contests/       # Contest system
│   ├── profile/        # User profile management
│   ├── social/         # Social features
│   ├── admin/          # Admin panel
│   └── ...
├── utils/              # Utility functions
│   └── api.ts          # API configuration and helpers
└── App.tsx             # Main application component
```

## 🎯 Key Components

### Authentication System
- **Login/Register**: Secure authentication with JWT tokens
- **Role-based Access**: Different interfaces for Students, Educators, and Admins
- **Profile Management**: User profile editing and preferences

### Practice Interface
- **Question Display**: Clean, distraction-free question interface
- **Multiple Modes**: Topic-wise, random, difficulty-based practice
- **Real-time Feedback**: Instant answer validation and explanations
- **Progress Tracking**: Session statistics and performance metrics

### Contest System
- **Contest Browsing**: Filter and search available contests
- **Live Participation**: Timed exam interface with auto-submission
- **Results Display**: Detailed performance analysis and rankings
- **Leaderboards**: Real-time and historical rankings

### Analytics Dashboard
- **Performance Metrics**: Subject-wise accuracy and progress
- **Visual Charts**: Progress trends and performance graphs
- **Detailed Insights**: Strengths, weaknesses, and recommendations

### Social Features
- **Study Groups**: Create and join study communities
- **User Profiles**: Public profiles with achievements and statistics
- **Discussion Forums**: Question-specific and general discussions

## 🎨 Design System

### Color Palette
- **Primary**: Blue (#3B82F6) - Main actions and navigation
- **Secondary**: Green (#10B981) - Success states and positive actions
- **Accent**: Orange (#F59E0B) - Highlights and warnings
- **Neutral**: Gray scale for text and backgrounds

### Typography
- **Font Family**: Inter for clean, readable text
- **Hierarchy**: Consistent heading sizes and weights
- **Line Height**: Optimized for readability (150% body, 120% headings)

### Components
- **Cards**: Consistent elevation and rounded corners
- **Buttons**: Multiple variants with hover states
- **Forms**: Clean inputs with proper validation states
- **Navigation**: Intuitive sidebar and header navigation

## 🔧 Configuration

### Environment Variables
```env
VITE_API_BASE_URL=http://localhost:5000/api  # Backend API URL
```

### API Integration
The frontend communicates with the backend through RESTful APIs:
- Authentication endpoints for login/register
- Practice session management
- Contest participation and results
- User profile and analytics data
- Social features and notifications

## 📱 Responsive Design

The application is fully responsive with breakpoints:
- **Mobile**: < 768px - Optimized for touch interaction
- **Tablet**: 768px - 1024px - Balanced layout
- **Desktop**: > 1024px - Full feature layout

## 🚀 Deployment

### Development
```bash
npm run dev
```

### Production Build
```bash
npm run build
npm run preview  # Preview production build
```

### Docker Deployment
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "run", "preview", "--", "--host", "0.0.0.0"]
```

## 🧪 Testing

### Demo Credentials
The application includes demo credentials for testing:
- **Student**: student@demo.com / password123
- **Admin**: admin@demo.com / password123

### Features to Test
1. **Authentication Flow**: Login, register, profile management
2. **Practice System**: Start session, answer questions, view results
3. **Contest Participation**: Register, participate, view leaderboard
4. **Social Features**: Create groups, follow users, post discussions
5. **Analytics**: View performance metrics and progress trends

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Check the documentation
- Review the demo implementation

## 🔮 Future Enhancements

- **Mobile App**: React Native version
- **Offline Support**: PWA capabilities
- **Advanced Analytics**: ML-powered insights
- **Video Integration**: Embedded video lessons
- **Payment Integration**: Premium features
- **Multi-language**: Internationalization support