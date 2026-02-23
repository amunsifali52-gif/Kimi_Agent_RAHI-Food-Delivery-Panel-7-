import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Bell, CheckCheck, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

// Mock notifications - in production, fetch from Firebase
const mockNotifications = [
  {
    id: '1',
    title: 'Order Delivered',
    body: 'Your order #RAHI-1234 has been delivered. Enjoy your meal!',
    type: 'order_update',
    isRead: false,
    createdAt: new Date(Date.now() - 1000 * 60 * 30), // 30 mins ago
    data: { orderId: '1234' },
  },
  {
    id: '2',
    title: '50% OFF!',
    body: 'Use code RAHI50 for 50% off your first order. Limited time offer!',
    type: 'promo',
    isRead: true,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2), // 2 hours ago
  },
  {
    id: '3',
    title: 'Rider on the way',
    body: 'Ahmed is on the way with your order. ETA: 10 minutes.',
    type: 'order_update',
    isRead: true,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24), // 1 day ago
    data: { orderId: '1233' },
  },
];

export default function NotificationsScreen() {
  const navigate = useNavigate();

  const handleMarkAllRead = () => {
    toast.success('All notifications marked as read');
  };

  const handleClearAll = () => {
    toast.success('All notifications cleared');
  };

  const handleNotificationClick = (notification: typeof mockNotifications[0]) => {
    if (notification.data?.orderId) {
      navigate(`/order/${notification.data.orderId}`);
    }
  };

  const getTimeAgo = (date: Date) => {
    const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
    if (seconds < 60) return 'Just now';
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  return (
    <div className="min-h-screen pb-20">
      {/* Header */}
      <header className="sticky top-0 z-50 glass-card border-b-0 rounded-none px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate(-1)}
              className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="text-xl font-bold">Notifications</h1>
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleMarkAllRead}
              className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center"
              title="Mark all as read"
            >
              <CheckCheck className="w-5 h-5" />
            </button>
            <button
              onClick={handleClearAll}
              className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center"
              title="Clear all"
            >
              <Trash2 className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      <main className="px-4 py-4">
        {mockNotifications.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-white/5 flex items-center justify-center">
              <Bell className="w-10 h-10 text-gray-400" />
            </div>
            <p className="text-gray-400">No notifications</p>
          </div>
        ) : (
          <div className="space-y-3">
            {mockNotifications.map((notification) => (
              <div
                key={notification.id}
                onClick={() => handleNotificationClick(notification)}
                className={`glass-card p-4 cursor-pointer transition-all ${
                  !notification.isRead ? 'border-l-4 border-l-[#FF6B35]' : ''
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                    notification.type === 'order_update' 
                      ? 'bg-[#FF6B35]/20' 
                      : notification.type === 'promo'
                      ? 'bg-green-500/20'
                      : 'bg-blue-500/20'
                  }`}>
                    <Bell className={`w-5 h-5 ${
                      notification.type === 'order_update'
                        ? 'text-[#FF6B35]'
                        : notification.type === 'promo'
                        ? 'text-green-400'
                        : 'text-blue-400'
                    }`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold">{notification.title}</h3>
                      <span className="text-xs text-gray-500">
                        {getTimeAgo(notification.createdAt)}
                      </span>
                    </div>
                    <p className="text-sm text-gray-400 mt-1">{notification.body}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
