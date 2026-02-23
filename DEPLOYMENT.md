# Raahi Food Delivery - Production Deployment Guide

## Pre-Deployment Checklist

### 1. Environment Configuration

Create a `.env` file in the root directory with the following variables:

```bash
# Firebase Configuration
VITE_FIREBASE_API_KEY=your_api_key_here
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abcdef123456
VITE_FIREBASE_MEASUREMENT_ID=G-XXXXXXXXXX

# Firebase Cloud Messaging
VITE_FCM_VAPID_KEY=your_vapid_key_here

# Google Maps API
VITE_GOOGLE_MAPS_API_KEY=your_google_maps_api_key

# App Configuration
VITE_APP_NAME=Raahi
VITE_APP_VERSION=1.0.0
VITE_LOG_LEVEL=error
```

### 2. Firebase Setup

#### Enable Firebase Services
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Enable the following services:
   - Authentication (Phone, Email/Password, Anonymous)
   - Cloud Firestore
   - Cloud Storage
   - Cloud Functions
   - Cloud Messaging
   - Analytics

#### Deploy Security Rules

```bash
# Deploy Firestore rules
firebase deploy --only firestore:rules

# Deploy Storage rules
firebase deploy --only storage:rules
```

#### Deploy Cloud Functions

```bash
cd functions
npm install
npm run deploy
```

### 3. Build the Application

```bash
# Install dependencies
npm install

# Type check
npm run typecheck

# Build for production
npm run build
```

### 4. Pre-Deployment Verification

Run the following checks before deploying:

```bash
# Lint check
npm run lint

# Build verification
npm run build

# Preview production build locally
npm run preview
```

## Deployment Options

### Option 1: Firebase Hosting (Recommended)

```bash
# Install Firebase CLI if not already installed
npm install -g firebase-tools

# Login to Firebase
firebase login

# Initialize hosting (if not already done)
firebase init hosting

# Deploy to Firebase Hosting
firebase deploy --only hosting
```

### Option 2: Vercel

```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel --prod
```

### Option 3: Netlify

```bash
# Install Netlify CLI
npm install -g netlify-cli

# Deploy
netlify deploy --prod --dir=dist
```

## Post-Deployment Verification

### 1. Test Critical User Flows

- [ ] User registration with phone number
- [ ] OTP verification
- [ ] Browse restaurants
- [ ] Add items to cart
- [ ] Checkout process
- [ ] Payment integration
- [ ] Order tracking
- [ ] Chat functionality

### 2. Security Verification

- [ ] Verify Firestore security rules are active
- [ ] Verify Storage security rules are active
- [ ] Test unauthorized access attempts
- [ ] Verify rate limiting is working

### 3. Performance Checks

- [ ] First Contentful Paint < 1.5s
- [ ] Time to Interactive < 3.5s
- [ ] Lighthouse score > 90

### 4. PWA Verification

- [ ] App installs on mobile
- [ ] Works offline
- [ ] Push notifications work
- [ ] Icons display correctly

## Monitoring & Maintenance

### Firebase Analytics

Monitor the following metrics in Firebase Console:
- Active users
- User retention
- Crash-free users
- Custom events (orders, payments, etc.)

### Performance Monitoring

Key metrics to track:
- API response times
- Page load times
- Error rates
- User session duration

### Regular Maintenance

Weekly:
- Review error logs
- Check security rules
- Monitor Cloud Functions usage

Monthly:
- Update dependencies
- Review and optimize database queries
- Analyze user feedback

## Rollback Procedure

If issues are detected after deployment:

```bash
# Firebase Hosting rollback
firebase hosting:clone source_release:current target_release:previous

# Or redeploy previous version
firebase deploy --only hosting --message "Rollback to stable version"
```

## Support & Troubleshooting

### Common Issues

1. **Build fails**
   - Check TypeScript errors: `npm run typecheck`
   - Verify all dependencies are installed: `npm install`

2. **Firebase connection errors**
   - Verify environment variables are set correctly
   - Check Firebase project configuration

3. **Authentication issues**
   - Verify Firebase Auth is enabled
   - Check phone authentication is configured

4. **Payment failures**
   - Verify payment gateway credentials
   - Check Cloud Functions are deployed

### Contact

For technical support, contact the development team.
