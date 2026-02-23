import { useNavigate } from 'react-router-dom';
import { 
  User, 
  MapPin, 
  Heart, 
  CreditCard, 
  Bell, 
  HelpCircle, 
  LogOut,
  ChevronRight,
  Star,
  Gift
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';

export default function ProfileScreen() {
  const navigate = useNavigate();
  const { user, logout, isGuest } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
      toast.success('Logged out successfully');
      navigate('/login');
    } catch (error) {
      toast.error('Failed to logout');
    }
  };

  const menuItems = [
    { 
      icon: MapPin, 
      label: 'My Addresses', 
      onClick: () => navigate('/addresses'),
      badge: user?.addresses?.length 
    },
    { 
      icon: Heart, 
      label: 'Favorites', 
      onClick: () => navigate('/favorites'),
      badge: user?.favorites?.length 
    },
    { 
      icon: CreditCard, 
      label: 'Payment Methods', 
      onClick: () => toast.info('Coming soon!') 
    },
    { 
      icon: Gift, 
      label: 'Loyalty Points', 
      onClick: () => {},
      badge: `${user?.loyaltyPoints || 0} pts`,
      showBadge: true 
    },
    { 
      icon: Bell, 
      label: 'Notifications', 
      onClick: () => navigate('/notifications') 
    },
    { 
      icon: HelpCircle, 
      label: 'Help & Support', 
      onClick: () => toast.info('Coming soon!') 
    },
  ];

  if (isGuest) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4">
        <div className="text-center">
          <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-white/5 flex items-center justify-center">
            <User className="w-10 h-10 text-gray-400" />
          </div>
          <h2 className="text-xl font-semibold mb-2">Guest Mode</h2>
          <p className="text-gray-400 mb-6">Login to access all features</p>
          <Button onClick={() => navigate('/login')} className="btn-primary-gradient">
            Login / Signup
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-20">
      {/* Header */}
      <header className="px-4 py-6">
        <h1 className="text-2xl font-bold">Profile</h1>
      </header>

      <main className="px-4 space-y-6">
        {/* User Info Card */}
        <div className="glass-card p-6">
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#FF6B35] to-[#E55A2B] flex items-center justify-center">
              {user?.photoURL ? (
                <img 
                  src={user.photoURL} 
                  alt={user.displayName || 'User'}
                  className="w-full h-full rounded-full object-cover"
                />
              ) : (
                <span className="text-3xl">
                  {user?.displayName?.charAt(0) || '👤'}
                </span>
              )}
            </div>
            <div className="flex-1">
              <h2 className="text-xl font-semibold">{user?.displayName || 'User'}</h2>
              <p className="text-gray-400">{user?.email || user?.phoneNumber}</p>
              <div className="flex items-center gap-2 mt-2">
                <Badge variant="secondary" className="text-xs">
                  <Star className="w-3 h-3 mr-1" />
                  {user?.loyaltyPoints || 0} Points
                </Badge>
                {user?.referralCode && (
                  <Badge variant="outline" className="text-xs">
                    Ref: {user.referralCode}
                  </Badge>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Menu Items */}
        <div className="glass-card overflow-hidden">
          {menuItems.map((item, index) => {
            const Icon = item.icon;
            return (
              <div key={item.label}>
                <button
                  onClick={item.onClick}
                  className="w-full flex items-center gap-4 p-4 hover:bg-white/5 transition-colors"
                >
                  <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center">
                    <Icon className="w-5 h-5 text-[#FF6B35]" />
                  </div>
                  <div className="flex-1 text-left">
                    <span className="font-medium">{item.label}</span>
                  </div>
                  {item.showBadge && item.badge && (
                    <Badge className="bg-[#FF6B35]">{item.badge}</Badge>
                  )}
                  <ChevronRight className="w-5 h-5 text-gray-400" />
                </button>
                {index < menuItems.length - 1 && (
                  <Separator className="bg-white/10" />
                )}
              </div>
            );
          })}
        </div>

        {/* Logout */}
        <Button
          onClick={handleLogout}
          variant="outline"
          className="w-full h-12 border-red-500/50 text-red-400 hover:bg-red-500/10"
        >
          <LogOut className="w-5 h-5 mr-2" />
          Logout
        </Button>

        {/* App Version */}
        <p className="text-center text-sm text-gray-500">
          Raahi v1.0.0
        </p>
      </main>
    </div>
  );
}
