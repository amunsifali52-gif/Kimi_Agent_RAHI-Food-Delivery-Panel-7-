import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  Phone, 
  MessageCircle, 
  MapPin, 
  Clock,
  CheckCircle2,
  ChefHat,
  Bike,
  Home,
  Package,
  Star
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { useOrders } from '@/hooks/useOrders';
import { useAuth } from '@/hooks/useAuth';
import type { OrderStatus } from '@/types';

const orderSteps: { status: OrderStatus; label: string; icon: any; description: string }[] = [
  { status: 'pending', label: 'Order Placed', icon: CheckCircle2, description: 'We\'ve received your order' },
  { status: 'confirmed', label: 'Confirmed', icon: CheckCircle2, description: 'Restaurant confirmed your order' },
  { status: 'preparing', label: 'Preparing', icon: ChefHat, description: 'Your food is being prepared' },
  { status: 'ready', label: 'Ready', icon: Package, description: 'Your order is ready for pickup' },
  { status: 'picked_up', label: 'Picked Up', icon: Bike, description: 'Rider picked up your order' },
  { status: 'on_the_way', label: 'On the Way', icon: Bike, description: 'Rider is on the way' },
  { status: 'nearby', label: 'Nearby', icon: MapPin, description: 'Rider is near your location' },
  { status: 'delivered', label: 'Delivered', icon: Home, description: 'Enjoy your meal!' },
];

export default function TrackingScreen() {
  const { orderId } = useParams<{ orderId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { currentOrder, getOrder, loading } = useOrders(user?.uid);
  
  const [showRating, setShowRating] = useState(false);
  const [restaurantRating, setRestaurantRating] = useState(0);
  const [riderRating, setRiderRating] = useState(0);
  const [review, setReview] = useState('');

  useEffect(() => {
    if (orderId) {
      getOrder(orderId);
    }
  }, [orderId]);

  useEffect(() => {
    if (currentOrder?.status === 'delivered' && !currentOrder.restaurantRating) {
      setShowRating(true);
    }
  }, [currentOrder]);

  const getCurrentStepIndex = () => {
    if (!currentOrder) return 0;
    return orderSteps.findIndex(step => step.status === currentOrder.status);
  };

  const handleCallRider = () => {
    if (currentOrder?.riderPhone) {
      window.open(`tel:${currentOrder.riderPhone}`, '_self');
    }
  };

  const handleChatWithRider = () => {
    navigate(`/chat?orderId=${orderId}&type=rider`);
  };

  const handleSubmitRating = async () => {
    // Submit rating logic here
    toast.success('Thank you for your feedback!');
    setShowRating(false);
  };

  if (loading === 'loading' || !currentOrder) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin text-4xl">⏳</div>
      </div>
    );
  }

  const currentStepIndex = getCurrentStepIndex();
  const progress = ((currentStepIndex + 1) / orderSteps.length) * 100;

  return (
    <div className="min-h-screen pb-20">
      {/* Header */}
      <header className="sticky top-0 z-50 glass-card border-b-0 rounded-none px-4 py-4">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/orders')}
            className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-xl font-bold">Track Order</h1>
            <p className="text-sm text-gray-400">#{currentOrder.orderNumber}</p>
          </div>
        </div>
      </header>

      <main className="px-4 py-6 space-y-6">
        {/* Order Status Card */}
        <div className="glass-card p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-sm text-gray-400">Estimated Delivery</p>
              <p className="text-2xl font-bold text-[#FF6B35]">
                {currentOrder.estimatedDeliveryTime 
                  ? new Date(currentOrder.estimatedDeliveryTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                  : '30-45 min'}
              </p>
            </div>
            <div className="w-16 h-16 rounded-full bg-[#FF6B35]/20 flex items-center justify-center">
              <Clock className="w-8 h-8 text-[#FF6B35]" />
            </div>
          </div>
          
          {/* Progress Bar */}
          <div className="relative h-2 bg-white/10 rounded-full overflow-hidden">
            <div 
              className="absolute top-0 left-0 h-full bg-gradient-to-r from-[#FF6B35] to-[#2EC4B6] transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
          
          <p className="text-center mt-4 text-lg font-medium">
            {orderSteps[currentStepIndex]?.description}
          </p>
        </div>

        {/* Tracking Steps */}
        <div className="glass-card p-4">
          <h2 className="font-semibold mb-4">Order Status</h2>
          <div className="space-y-4">
            {orderSteps.map((step, index) => {
              const isCompleted = index <= currentStepIndex;
              const isCurrent = index === currentStepIndex;
              
              return (
                <div 
                  key={step.status}
                  className={`flex items-center gap-4 ${
                    isCompleted ? 'opacity-100' : 'opacity-40'
                  }`}
                >
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    isCompleted 
                      ? 'bg-[#FF6B35]' 
                      : 'bg-white/10'
                  } ${isCurrent ? 'animate-pulse' : ''}`}>
                    <step.icon className={`w-5 h-5 ${isCompleted ? 'text-white' : ''}`} />
                  </div>
                  <div className="flex-1">
                    <p className={`font-medium ${isCurrent ? 'text-[#FF6B35]' : ''}`}>
                      {step.label}
                    </p>
                    <p className="text-sm text-gray-400">{step.description}</p>
                  </div>
                  {isCompleted && (
                    <CheckCircle2 className="w-5 h-5 text-green-400" />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Rider Info */}
        {currentOrder.riderId && currentOrder.status !== 'delivered' && (
          <div className="glass-card p-4">
            <h2 className="font-semibold mb-4">Your Delivery Partner</h2>
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-[#2EC4B6]/20 flex items-center justify-center">
                {currentOrder.riderPhotoUrl ? (
                  <img 
                    src={currentOrder.riderPhotoUrl} 
                    alt={currentOrder.riderName}
                    className="w-full h-full rounded-full object-cover"
                  />
                ) : (
                  <span className="text-2xl">👤</span>
                )}
              </div>
              <div className="flex-1">
                <p className="font-medium">{currentOrder.riderName || 'Your Rider'}</p>
                <p className="text-sm text-gray-400">On the way with your order</p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={handleCallRider}
                  className="w-10 h-10 rounded-full bg-green-500/20 flex items-center justify-center"
                >
                  <Phone className="w-5 h-5 text-green-400" />
                </button>
                <button
                  onClick={handleChatWithRider}
                  className="w-10 h-10 rounded-full bg-[#FF6B35]/20 flex items-center justify-center"
                >
                  <MessageCircle className="w-5 h-5 text-[#FF6B35]" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Order Details */}
        <div className="glass-card p-4">
          <h2 className="font-semibold mb-4">Order Details</h2>
          <div className="space-y-3">
            {currentOrder.items.map((item, index) => (
              <div key={index} className="flex justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-gray-400">{item.quantity}x</span>
                  <span>{item.name}</span>
                </div>
                <span>PKR {item.subtotal}</span>
              </div>
            ))}
          </div>
          <Separator className="my-4 bg-white/10" />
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

        {/* Payment Method */}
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
      </main>

      {/* Rating Dialog */}
      <Dialog open={showRating} onOpenChange={setShowRating}>
        <DialogContent className="bg-[#1A1A2E] border-white/10">
          <DialogHeader>
            <DialogTitle className="text-xl">Rate Your Experience</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-6 py-4">
            {/* Restaurant Rating */}
            <div>
              <p className="text-sm text-gray-400 mb-2">How was the food?</p>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    onClick={() => setRestaurantRating(star)}
                    className="text-2xl"
                  >
                    <Star 
                      className={`w-8 h-8 ${
                        star <= restaurantRating 
                          ? 'fill-[#FFD93D] text-[#FFD93D]' 
                          : 'text-gray-600'
                      }`} 
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Rider Rating */}
            <div>
              <p className="text-sm text-gray-400 mb-2">How was the delivery?</p>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    onClick={() => setRiderRating(star)}
                    className="text-2xl"
                  >
                    <Star 
                      className={`w-8 h-8 ${
                        star <= riderRating 
                          ? 'fill-[#FFD93D] text-[#FFD93D]' 
                          : 'text-gray-600'
                      }`} 
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Review */}
            <div>
              <p className="text-sm text-gray-400 mb-2">Any comments? (Optional)</p>
              <textarea
                value={review}
                onChange={(e) => setReview(e.target.value)}
                placeholder="Tell us about your experience..."
                className="w-full p-3 rounded-xl bg-white/5 border border-white/10 resize-none h-24"
              />
            </div>

            <Button
              onClick={handleSubmitRating}
              disabled={restaurantRating === 0}
              className="w-full btn-primary-gradient"
            >
              Submit Review
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
