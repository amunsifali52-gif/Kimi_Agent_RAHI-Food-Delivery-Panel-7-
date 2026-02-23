import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, MapPin, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useOrders } from '@/hooks/useOrders';
import { useAuth } from '@/hooks/useAuth';
import { useEffect } from 'react';

const statusColors: Record<string, string> = {
  pending: 'bg-yellow-500/20 text-yellow-400',
  confirmed: 'bg-blue-500/20 text-blue-400',
  preparing: 'bg-orange-500/20 text-orange-400',
  ready: 'bg-purple-500/20 text-purple-400',
  picked_up: 'bg-cyan-500/20 text-cyan-400',
  on_the_way: 'bg-[#2EC4B6]/20 text-[#2EC4B6]',
  nearby: 'bg-green-500/20 text-green-400',
  delivered: 'bg-green-500/20 text-green-400',
  cancelled: 'bg-red-500/20 text-red-400',
};

export default function OrderDetailScreen() {
  const { orderId } = useParams<{ orderId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { currentOrder, getOrder } = useOrders(user?.uid);

  useEffect(() => {
    if (orderId) {
      getOrder(orderId);
    }
  }, [orderId]);

  if (!currentOrder) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin text-4xl">⏳</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-20">
      {/* Header */}
      <header className="sticky top-0 z-50 glass-card border-b-0 rounded-none px-4 py-4">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate(-1)}
            className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-xl font-bold">Order Details</h1>
            <p className="text-sm text-gray-400">#{currentOrder.orderNumber}</p>
          </div>
        </div>
      </header>

      <main className="px-4 py-6 space-y-6">
        {/* Status */}
        <div className="glass-card p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">Order Status</p>
              <Badge className={statusColors[currentOrder.status]}>
                {currentOrder.status.replace('_', ' ').toUpperCase()}
              </Badge>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-400">Order Date</p>
              <p>{new Date(currentOrder.createdAt).toLocaleDateString()}</p>
            </div>
          </div>
        </div>

        {/* Restaurant */}
        <div className="glass-card p-4">
          <h2 className="font-semibold mb-3">Restaurant</h2>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-[#FF6B35]/20 flex items-center justify-center">
              <span className="text-2xl">🍽️</span>
            </div>
            <div>
              <p className="font-medium">{currentOrder.restaurantName}</p>
              <button 
                onClick={() => navigate(`/restaurant/${currentOrder.restaurantId}`)}
                className="text-sm text-[#FF6B35] hover:underline"
              >
                View Menu
              </button>
            </div>
          </div>
        </div>

        {/* Items */}
        <div className="glass-card p-4">
          <h2 className="font-semibold mb-3">Items</h2>
          <div className="space-y-3">
            {currentOrder.items.map((item, index) => (
              <div key={index} className="flex justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-gray-400">{item.quantity}x</span>
                  <div>
                    <span>{item.name}</span>
                    {item.customizations.length > 0 && (
                      <p className="text-xs text-gray-400">
                        {item.customizations.map(c => 
                          c.options.map(o => o.name).join(', ')
                        ).join('; ')}
                      </p>
                    )}
                  </div>
                </div>
                <span>PKR {item.subtotal}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Bill Summary */}
        <div className="glass-card p-4">
          <h2 className="font-semibold mb-3">Bill Summary</h2>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-400">Subtotal</span>
              <span>PKR {currentOrder.subtotal}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Delivery Fee</span>
              <span>PKR {currentOrder.deliveryFee}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Tax</span>
              <span>PKR {currentOrder.tax}</span>
            </div>
            {currentOrder.discount > 0 && (
              <div className="flex justify-between text-green-400">
                <span>Discount</span>
                <span>-PKR {currentOrder.discount}</span>
              </div>
            )}
            <Separator className="my-2 bg-white/10" />
            <div className="flex justify-between text-lg font-bold">
              <span>Total</span>
              <span className="text-[#FF6B35]">PKR {currentOrder.total}</span>
            </div>
          </div>
        </div>

        {/* Delivery Address */}
        <div className="glass-card p-4">
          <h2 className="font-semibold mb-3">Delivery Address</h2>
          <div className="flex items-start gap-3">
            <MapPin className="w-5 h-5 text-[#FF6B35] mt-0.5" />
            <div>
              <p>{currentOrder.deliveryAddress.address}</p>
              <p className="text-sm text-gray-400">
                {currentOrder.deliveryAddress.city}, {currentOrder.deliveryAddress.area}
              </p>
            </div>
          </div>
        </div>

        {/* Payment */}
        <div className="glass-card p-4">
          <h2 className="font-semibold mb-3">Payment</h2>
          <div className="flex items-center justify-between">
            <span className="capitalize">{currentOrder.paymentMethod.replace('_', ' ')}</span>
            <Badge 
              variant={currentOrder.paymentStatus === 'completed' ? 'default' : 'secondary'}
              className={currentOrder.paymentStatus === 'completed' ? 'bg-green-500' : ''}
            >
              {currentOrder.paymentStatus}
            </Badge>
          </div>
        </div>

        {/* Actions */}
        {currentOrder.status === 'delivered' && !currentOrder.restaurantRating && (
          <Button 
            onClick={() => navigate(`/tracking/${orderId}`)}
            className="w-full btn-primary-gradient"
          >
            <Star className="w-5 h-5 mr-2" />
            Rate Order
          </Button>
        )}

        {['preparing', 'ready', 'picked_up', 'on_the_way', 'nearby'].includes(currentOrder.status) && (
          <Button 
            onClick={() => navigate(`/tracking/${orderId}`)}
            className="w-full btn-primary-gradient"
          >
            Track Order
          </Button>
        )}
      </main>
    </div>
  );
}
