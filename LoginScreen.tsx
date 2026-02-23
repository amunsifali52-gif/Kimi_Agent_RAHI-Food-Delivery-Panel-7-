import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock, Phone, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';

export default function LoginScreen() {
  const navigate = useNavigate();
  const { loginEmail, loginGoogle, enableGuestMode, loading } = useAuth();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email || !password) {
      toast.error('Please enter both email and password');
      return;
    }

    try {
      await loginEmail(email, password);
      toast.success('Welcome back!');
      navigate('/');
    } catch (error: any) {
      toast.error(error.message || 'Login failed');
    }
  };

  const handleGoogleLogin = async () => {
    try {
      await loginGoogle();
      toast.success('Welcome!');
      navigate('/');
    } catch (error: any) {
      toast.error(error.message || 'Google login failed');
    }
  };

  const handleGuestMode = () => {
    enableGuestMode();
    toast.info('Browsing as guest. Login to place orders.');
    navigate('/');
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4">
      {/* Logo */}
      <div className="mb-8 text-center">
        <div className="w-20 h-20 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-[#FF6B35] to-[#E55A2B] flex items-center justify-center">
          <span className="text-4xl">🛵</span>
        </div>
        <h1 className="text-3xl font-bold gradient-text">Raahi</h1>
        <p className="text-gray-400 mt-2">Pakistan's Favorite Food Delivery</p>
      </div>

      {/* Login Form */}
      <div className="w-full max-w-md glass-card p-6">
        <h2 className="text-xl font-semibold mb-6">Welcome Back</h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
              <Input
                id="email"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="pl-10 bg-white/5 border-white/10"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
              <Input
                id="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pl-10 pr-10 bg-white/5 border-white/10"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="remember"
                checked={rememberMe}
                onCheckedChange={(checked) => setRememberMe(checked as boolean)}
              />
              <Label htmlFor="remember" className="text-sm text-gray-400">
                Remember me
              </Label>
            </div>
            <Link to="/forgot-password" className="text-sm text-[#FF6B35] hover:underline">
              Forgot password?
            </Link>
          </div>

          <Button
            type="submit"
            className="w-full btn-primary-gradient h-12"
            disabled={loading === 'loading'}
          >
            {loading === 'loading' ? (
              <span className="animate-spin">⏳</span>
            ) : (
              <>
                Login <ArrowRight className="ml-2 w-5 h-5" />
              </>
            )}
          </Button>
        </form>

        <Separator className="my-6 bg-white/10" />

        {/* Social Login */}
        <div className="space-y-3">
          <Button
            type="button"
            variant="outline"
            className="w-full h-12 border-white/10 hover:bg-white/5"
            onClick={handleGoogleLogin}
          >
            <img src="https://www.google.com/favicon.ico" alt="Google" className="w-5 h-5 mr-2" />
            Continue with Google
          </Button>

          <Link to="/phone-login">
            <Button
              type="button"
              variant="outline"
              className="w-full h-12 border-white/10 hover:bg-white/5 mt-3"
            >
              <Phone className="w-5 h-5 mr-2" />
              Continue with Phone
            </Button>
          </Link>
        </div>

        <Separator className="my-6 bg-white/10" />

        {/* Guest Mode */}
        <Button
          type="button"
          variant="ghost"
          className="w-full text-gray-400 hover:text-white"
          onClick={handleGuestMode}
        >
          Continue as Guest
        </Button>

        {/* Sign Up Link */}
        <p className="text-center mt-6 text-gray-400">
          Don't have an account?{' '}
          <Link to="/signup" className="text-[#FF6B35] hover:underline font-medium">
            Sign up
          </Link>
        </p>
      </div>

      {/* Footer */}
      <p className="mt-8 text-sm text-gray-500 text-center">
        By continuing, you agree to our{' '}
        <Link to="/terms" className="text-[#FF6B35] hover:underline">Terms</Link>
        {' '}and{' '}
        <Link to="/privacy" className="text-[#FF6B35] hover:underline">Privacy Policy</Link>
      </p>
    </div>
  );
}
