# Raahi - Food Delivery App

<p align="center">
  <img src="public/icon-192x192.png" alt="Raahi Logo" width="100" />
</p>

<p align="center">
  <strong>Pakistan's Favorite Food Delivery App</strong>
</p>

<p align="center">
  <a href="#features">Features</a> •
  <a href="#tech-stack">Tech Stack</a> •
  <a href="#getting-started">Getting Started</a> •
  <a href="#deployment">Deployment</a>
</p>

---

## Features

### User Authentication
- Phone number OTP authentication
- Email/password login
- Guest mode browsing
- Secure session management

### Restaurant Discovery
- Browse restaurants by category
- Search with filters (cuisine, price, rating)
- AI-powered recommendations
- Favorites and saved restaurants

### Ordering System
- Add items to cart
- Customize orders
- Apply promo codes
- Multiple payment methods (COD, JazzCash, Easypaisa, Cards)

### Order Tracking
- Real-time order status updates
- Live rider tracking on map
- Estimated delivery time
- Push notifications

### Chat System
- Real-time chat with riders
- Chat with restaurant support
- Image sharing
- Location sharing

### User Profile
- Manage addresses
- Order history
- Loyalty points
- Referral system

## Tech Stack

### Frontend
- **React 19** - UI library
- **TypeScript** - Type safety
- **Redux Toolkit** - State management
- **Tailwind CSS** - Styling
- **Radix UI** - Accessible components
- **Vite** - Build tool

### Backend
- **Firebase Authentication** - User auth
- **Cloud Firestore** - Database
- **Cloud Storage** - File storage
- **Cloud Functions** - Serverless functions
- **Firebase Cloud Messaging** - Push notifications
- **Firebase Analytics** - Analytics

### PWA Features
- Service Worker for offline support
- Push notifications
- Add to home screen
- Background sync

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Firebase account

### Installation

1. Clone the repository:
```bash
git clone https://github.com/your-org/raahi-food-delivery.git
cd raahi-food-delivery
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables:
```bash
cp .env.example .env
# Edit .env with your Firebase configuration
```

4. Start the development server:
```bash
npm run dev
```

The app will be available at `http://localhost:3000`

### Firebase Setup

1. Create a new Firebase project at [console.firebase.google.com](https://console.firebase.google.com/)

2. Enable the following services:
   - Authentication (Phone, Email/Password, Anonymous)
   - Cloud Firestore
   - Cloud Storage
   - Cloud Functions

3. Get your Firebase configuration from Project Settings

4. Update the `.env` file with your Firebase credentials

5. Deploy security rules:
```bash
firebase deploy --only firestore:rules
firebase deploy --only storage:rules
```

## Project Structure

```
raahi-food-delivery/
├── public/                 # Static assets
│   ├── manifest.json       # PWA manifest
│   └── sw.js              # Service worker
├── src/
│   ├── components/        # Reusable UI components
│   │   ├── common/        # Common components (ErrorBoundary, LoadingSpinner)
│   │   ├── layout/        # Layout components
│   │   └── ui/            # UI primitives
│   ├── screens/           # Page components
│   ├── store/             # Redux store and slices
│   ├── services/          # API and utility services
│   ├── hooks/             # Custom React hooks
│   ├── firebase/          # Firebase configuration
│   ├── types/             # TypeScript types
│   └── lib/               # Utility functions
├── functions/             # Firebase Cloud Functions
├── firestore.rules        # Firestore security rules
├── storage.rules          # Storage security rules
└── vite.config.ts         # Vite configuration
```

## Available Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run build:analyze` | Build with bundle analysis |
| `npm run preview` | Preview production build |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run TypeScript type checking |

## Deployment

See [DEPLOYMENT.md](DEPLOYMENT.md) for detailed deployment instructions.

Quick deployment to Firebase Hosting:

```bash
npm run build
firebase deploy --only hosting
```

## Security

### Implemented Security Measures

- **Firestore Security Rules** - Role-based access control
- **Storage Security Rules** - File type and size validation
- **Input Validation** - Client and server-side validation
- **Rate Limiting** - Prevent abuse and spam
- **XSS Protection** - Input sanitization
- **CSP Headers** - Content Security Policy

### Security Best Practices

- Never expose Firebase Admin SDK credentials
- Validate all user inputs
- Use HTTPS in production
- Implement proper authentication checks
- Regular security audits

## Performance

### Optimizations Implemented

- Code splitting with lazy loading
- Image optimization
- Service worker caching
- Firestore offline persistence
- Bundle optimization with manual chunks

### Performance Targets

- First Contentful Paint: < 1.5s
- Time to Interactive: < 3.5s
- Lighthouse Score: > 90

## Monitoring

### Firebase Analytics

Track user behavior and app performance with Firebase Analytics.

### Error Tracking

Errors are automatically logged and can be viewed in:
- Browser console (development)
- Firebase Analytics (production)

### Performance Monitoring

Use the built-in performance monitoring:

```typescript
import { performanceMonitor } from '@/services/loggingService';

// Measure function execution
const result = await performanceMonitor.measure('fetchData', async () => {
  return await fetchData();
});
```

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License.

## Support

For support, email support@raahi.pk or join our Slack channel.

---

<p align="center">
  Made with ❤️ in Pakistan
</p>
