import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Phone, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';

export default function PhoneLoginScreen() {
  const navigate = useNavigate();
  const { initPhoneAuth, sendPhoneOTP, verifyPhoneOTP, clearPhoneRecaptcha } = useAuth();
  
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [confirmationResult, setConfirmationResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const recaptchaContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Initialize reCAPTCHA
    if (recaptchaContainerRef.current && step === 'phone') {
      initPhoneAuth('recaptcha-container');
    }
    
    return () => {
      clearPhoneRecaptcha();
    };
  }, [step]);

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  const formatPhoneNumber = (value: string) => {
    // Remove non-digits
    const digits = value.replace(/\D/g, '');
    
    // Format as 03XX-XXXXXXX
    if (digits.length <= 4) {
      return digits;
    } else if (digits.length <= 11) {
      return `${digits.slice(0, 4)}-${digits.slice(4)}`;
    }
    return `${digits.slice(0, 4)}-${digits.slice(4, 11)}`;
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatPhoneNumber(e.target.value);
    setPhoneNumber(formatted);
  };

  const handleSendOTP = async () => {
    const digits = phoneNumber.replace(/\D/g, '');
    
    if (digits.length !== 11) {
      toast.error('Please enter a valid 11-digit phone number');
      return;
    }

    setLoading(true);
    try {
      const confirmation = await sendPhoneOTP(`+92${digits.slice(1)}`);
      setConfirmationResult(confirmation);
      setStep('otp');
      setCountdown(60);
      toast.success('OTP sent successfully!');
    } catch (error: any) {
      toast.error(error.message || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async () => {
    if (otp.length !== 6) {
      toast.error('Please enter the 6-digit OTP');
      return;
    }

    setLoading(true);
    try {
      await verifyPhoneOTP(confirmationResult, otp);
      toast.success('Phone verified successfully!');
      navigate('/');
    } catch (error: any) {
      toast.error(error.message || 'Invalid OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleResendOTP = async () => {
    if (countdown > 0) return;
    
    setLoading(true);
    try {
      const confirmation = await sendPhoneOTP(`+92${phoneNumber.replace(/\D/g, '').slice(1)}`);
      setConfirmationResult(confirmation);
      setCountdown(60);
      toast.success('OTP resent!');
    } catch (error: any) {
      toast.error(error.message || 'Failed to resend OTP');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col p-4">
      {/* Header */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center text-gray-400 hover:text-white mb-8"
      >
        <ArrowLeft className="w-5 h-5 mr-2" />
        Back
      </button>

      <div className="flex-1 flex flex-col items-center justify-center">
        {/* Logo */}
        <div className="mb-8 text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-[#FF6B35] to-[#E55A2B] flex items-center justify-center">
            <Phone className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold">
            {step === 'phone' ? 'Phone Login' : 'Verify OTP'}
          </h1>
          <p className="text-gray-400 mt-2">
            {step === 'phone'
              ? 'Enter your phone number to continue'
              : `Enter the 6-digit code sent to ${phoneNumber}`}
          </p>
        </div>

        {/* Form */}
        <div className="w-full max-w-md glass-card p-6">
          {step === 'phone' ? (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number</Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 font-medium">
                    +92
                  </span>
                  <Input
                    id="phone"
                    type="tel"
                    placeholder="3XX-XXXXXXX"
                    value={phoneNumber}
                    onChange={handlePhoneChange}
                    maxLength={12}
                    className="pl-12 bg-white/5 border-white/10"
                  />
                </div>
                <p className="text-xs text-gray-500">
                  Format: 03XX-XXXXXXX
                </p>
              </div>

              {/* reCAPTCHA container */}
              <div id="recaptcha-container" ref={recaptchaContainerRef} />

              <Button
                onClick={handleSendOTP}
                className="w-full btn-primary-gradient h-12"
                disabled={loading || phoneNumber.replace(/\D/g, '').length !== 11}
              >
                {loading ? (
                  <span className="animate-spin">⏳</span>
                ) : (
                  'Send OTP'
                )}
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="otp">Enter OTP</Label>
                <div className="flex justify-center gap-2">
                  {[...Array(6)].map((_, i) => (
                    <Input
                      key={i}
                      type="text"
                      maxLength={1}
                      value={otp[i] || ''}
                      onChange={(e) => {
                        const value = e.target.value;
                        if (/\d/.test(value) || value === '') {
                          const newOtp = otp.split('');
                          newOtp[i] = value;
                          setOtp(newOtp.join(''));
                          
                          // Auto-focus next input
                          if (value && i < 5) {
                            const nextInput = e.target.parentElement?.nextElementSibling?.querySelector('input');
                            nextInput?.focus();
                          }
                        }
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Backspace' && !otp[i] && i > 0) {
                          const prevInput = e.currentTarget.parentElement?.previousElementSibling?.querySelector('input');
                          prevInput?.focus();
                        }
                      }}
                      className="w-12 h-14 text-center text-xl bg-white/5 border-white/10"
                    />
                  ))}
                </div>
              </div>

              <Button
                onClick={handleVerifyOTP}
                className="w-full btn-primary-gradient h-12"
                disabled={loading || otp.length !== 6}
              >
                {loading ? (
                  <span className="animate-spin">⏳</span>
                ) : (
                  <>
                    <Shield className="w-5 h-5 mr-2" />
                    Verify OTP
                  </>
                )}
              </Button>

              <div className="text-center">
                {countdown > 0 ? (
                  <p className="text-sm text-gray-500">
                    Resend OTP in {countdown}s
                  </p>
                ) : (
                  <button
                    onClick={handleResendOTP}
                    className="text-sm text-[#FF6B35] hover:underline"
                    disabled={loading}
                  >
                    Resend OTP
                  </button>
                )}
              </div>

              <button
                onClick={() => setStep('phone')}
                className="w-full text-center text-sm text-gray-400 hover:text-white"
              >
                Change phone number
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
