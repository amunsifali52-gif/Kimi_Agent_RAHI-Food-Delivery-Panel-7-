import { 
  signInWithPhoneNumber,
  PhoneAuthProvider,
  linkWithCredential
} from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db, RecaptchaVerifier } from '@/firebase/config';
import type { User } from '@/types';

class AuthService {
  private recaptchaVerifier: any = null;

  // Initialize reCAPTCHA verifier
  initRecaptcha(containerId: string) {
    this.recaptchaVerifier = new RecaptchaVerifier(auth, containerId, {
      size: 'invisible',
      callback: () => {
        console.log('reCAPTCHA verified');
      },
      'expired-callback': () => {
        console.log('reCAPTCHA expired');
      },
    });
    return this.recaptchaVerifier;
  }

  // Send OTP to phone number
  async sendOTP(phoneNumber: string): Promise<any> {
    try {
      if (!this.recaptchaVerifier) {
        throw new Error('Recaptcha not initialized');
      }

      const confirmationResult = await signInWithPhoneNumber(
        auth,
        phoneNumber,
        this.recaptchaVerifier
      );

      return confirmationResult;
    } catch (error: any) {
      console.error('OTP send error:', error);
      throw error;
    }
  }

  // Verify OTP and sign in
  async verifyOTP(confirmationResult: any, otp: string): Promise<User> {
    try {
      const result = await confirmationResult.confirm(otp);
      const firebaseUser = result.user;

      // Check if user exists in Firestore
      const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));

      if (!userDoc.exists()) {
        // Create new user
        const newUser: Partial<User> = {
          uid: firebaseUser.uid,
          phoneNumber: firebaseUser.phoneNumber || undefined,
          displayName: firebaseUser.displayName || undefined,
          isGuest: false,
          createdAt: new Date(),
          lastLoginAt: new Date(),
          addresses: [],
          loyaltyPoints: 0,
          referralCode: this.generateReferralCode(),
          favorites: [],
        };

        await setDoc(doc(db, 'users', firebaseUser.uid), {
          ...newUser,
          createdAt: serverTimestamp(),
          lastLoginAt: serverTimestamp(),
        });

        return newUser as User;
      } else {
        // Update last login
        await updateDoc(doc(db, 'users', firebaseUser.uid), {
          lastLoginAt: serverTimestamp(),
        });

        return { uid: firebaseUser.uid, ...userDoc.data() } as User;
      }
    } catch (error: any) {
      console.error('OTP verification error:', error);
      throw error;
    }
  }

  // Link phone to existing account
  async linkPhoneNumber(user: any, phoneNumber: string, otp: string, confirmationResult: any): Promise<void> {
    try {
      const credential = PhoneAuthProvider.credential(confirmationResult.verificationId, otp);
      await linkWithCredential(user, credential);
      
      await updateDoc(doc(db, 'users', user.uid), {
        phoneNumber,
        updatedAt: serverTimestamp(),
      });
    } catch (error: any) {
      console.error('Link phone error:', error);
      throw error;
    }
  }

  // Clear recaptcha
  clearRecaptcha() {
    if (this.recaptchaVerifier) {
      this.recaptchaVerifier.clear();
      this.recaptchaVerifier = null;
    }
  }

  // Generate referral code
  private generateReferralCode(): string {
    return 'RAHI' + Math.random().toString(36).substring(2, 8).toUpperCase();
  }
}

export const authService = new AuthService();
export default authService;
