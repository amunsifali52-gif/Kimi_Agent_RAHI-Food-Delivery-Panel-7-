import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  MapPin, 
  CreditCard, 
  Wallet, 
  Banknote, 
  Smartphone,
  Camera,
  Clock
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { useCart } from '@/hooks/useCart';
import { useAuth } from '@/hooks/useAuth';
import { useOrders } from '@/hooks/useOrders';
import type { PaymentMethod } from '@/types';

const paymentMethods = [
  { id: 'cod' as PaymentMethod, name: 'Cash on Delivery', icon: Banknote, color: '#28A745' },
  { id: 'jazzcash' as PaymentMethod, name: 'JazzCash', icon: Smartphone, color: '#9C27B0' },
  { id: 'easypaisa' as PaymentMethod, name: 'Easypaisa', icon: Wallet, color: '#4CAF50' },
  { id: 'card' as PaymentMethod, name: 'Credit/Debit Card', icon: CreditCard, color: '#2196F3' },
];

export default function CheckoutScreen() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { cart, items, subtotal, deliveryFee, tax, discount, total, clearCart } = useCart(user?.uid);
  const { createOrder, placingOrder } = useOrders(user?.uid);

  const [selectedPayment, setSelectedPayment] = useState<PaymentMethod>('cod');
  const [deliveryInstructions, setDeliveryInstructions] = useState('');
  const [landmarkPhoto, setLandmarkPhoto] = useState<string | null>(null);
  const [scheduledTime, setScheduledTime] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const defaultAddress = user?.addresses?.find(a => a.isDefault);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image size should be less than 5MB');
      return;
    }

    try {
      // For now, just create a preview. In production, upload to Firebase
      const reader = new FileReader();
      reader.onload = (e) => {
        setLandmarkPhoto(e.target?.result as string);
      };
      reader.readAsDataURL(file);
      toast.success('Photo uploaded successfully');
    } catch (error) {
      toast.error('Failed to upload photo');
    }
  };

  const handlePlaceOrder = async () => {
    if (!cart || !defaultAddress) {
      toast.error('Please select a delivery address');
      return;
    }

    if (!selectedPayment) {
      toast.error('Please select a payment method');
      return;
    }

    setLoading(true);
    try {
      // Upload landmark photo if exists
      let landmarkPhotoUrl = null;
      if (landmarkPhoto && user) {
        // In production, upload to Firebase Storage
        // const result = await storageService.uploadLandmarkPhoto(file, orderId);
        // landmarkPhotoUrl = result.url;
      }

      const result = await createOrder({
        cart,
        paymentMethod: selectedPayment,
        deliveryAddress: defaultAddress,
        deliveryInstructions: deliveryInstructions || undefined,
        landmarkPhotoUrl: landmarkPhotoUrl || undefined,
        promoCode: cart.promoCode,
        loyaltyPointsUsed: 0,
      });

      if (result.meta.requestStatus === 'fulfilled') {
        toast.success('Order placed successfully!');
        await clearCart();
        navigate(`/tracking/${(result.payload as any).orderData.id}`);
      } else {
        throw new Error((result.payload as any) || 'Failed to place order');
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to place order');
    } finally {
      setLoading(false);
    }
  };

  if (!cart || items.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4">
        <div className="text-center">
          <h2 className="text-xl font-semibold mb-2">Your cart is empty</h2>
          <Button onClick={() => navigate('/')} className="btn-primary-gradient">
            Browse Restaurants
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-32">
      {/* Header */}
      <header className="sticky top-0 z-50 glass-card border-b-0 rounded-none px-4 py-4">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate(-1)}
            className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-xl font-bold">Checkout</h1>
        </div>
      </header>

      <main className="px-4 py-6 space-y-6">
        {/* Delivery Address */}
        <section className="glass-card p-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold flex items-center gap-2">
              <MapPin className="w-5 h-5 text-[#FF6B35]" />
              Delivery Address
            </h2>
            <button
              onClick={() => navigate('/addresses')}
              className="text-sm text-[#FF6B35] hover:underline"
            >
              Change
            </button>
          </div>
          
          {defaultAddress ? (
            <div className="bg-white/5 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <Badge variant="secondary">{defaultAddress.label}</Badge>
                {defaultAddress.isDefault && (
                  <Badge className="bg-green-500/20 text-green-400">Default</Badge>
                )}
              </div>
              <p className="font-medium">{defaultAddress.address}</p>
              <p className="text-sm text-gray-400">
                {defaultAddress.city}, {defaultAddress.area}
              </p>
              {defaultAddress.landmark && (
                <p className="text-sm text-gray-400 mt-1">
                  Landmark: {defaultAddress.landmark}
                </p>
              )}
            </div>
          ) : (
            <div className="text-center py-6 bg-white/5 rounded-xl">
              <p className="text-gray-400 mb-3">No delivery address selected</p>
              <Button
                onClick={() => navigate('/addresses')}
                variant="outline"
                className="border-[#FF6B35] text-[#FF6B35]"
              >
                Add Address
              </Button>
            </div>
          )}
        </section>

        {/* Delivery Instructions */}
        <section className="glass-card p-4">
          <h2 className="font-semibold mb-3">Delivery Instructions (Optional)</h2>
          <Textarea
            value={deliveryInstructions}
            onChange={(e) => setDeliveryInstructions(e.target.value)}
            placeholder="Add any special instructions for the delivery rider..."
            className="bg-white/5 border-white/10 resize-none"
          />
        </section>

        {/* Landmark Photo */}
        <section className="glass-card p-4">
          <h2 className="font-semibold mb-3 flex items-center gap-2">
            <Camera className="w-5 h-5" />
            Landmark Photo (Optional)
          </h2>
          <p className="text-sm text-gray-400 mb-3">
            Upload a photo of your building or landmark to help the rider find you easily
          </p>
          
          {landmarkPhoto ? (
            <div className="relative">
              <img
                src={landmarkPhoto}
                alt="Landmark"
                className="w-full h-48 object-cover rounded-xl"
              />
              <button
                onClick={() => setLandmarkPhoto(null)}
                className="absolute top-2 right-2 w-8 h-8 bg-red-500 rounded-full flex items-center justify-center"
              >
                ×
              </button>
            </div>
          ) : (
            <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-white/20 rounded-xl cursor-pointer hover:bg-white/5 transition-colors">
              <Camera className="w-8 h-8 text-gray-400 mb-2" />
              <span className="text-sm text-gray-400">Tap to upload photo</span>
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="hidden"
              />
            </label>
          )}
        </section>

        {/* Scheduled Delivery */}
        <section className="glass-card p-4">
          <h2 className="font-semibold mb-3 flex items-center gap-2">
            <Clock className="w-5 h-5" />
            Schedule Delivery (Optional)
          </h2>
          <div className="grid grid-cols-3 gap-2">
            {['ASAP', '30 min', '1 hour'].map((time) => (
              <button
                key={time}
                onClick={() => setScheduledTime(time === 'ASAP' ? null : time)}
                className={`p-3 rounded-xl text-sm font-medium transition-colors ${
                  (time === 'ASAP' && !scheduledTime) || scheduledTime === time
                    ? 'bg-[#FF6B35] text-white'
                    : 'bg-white/5 text-gray-400 hover:bg-white/10'
                }`}
              >
                {time}
              </button>
            ))}
          </div>
        </section>

        {/* Payment Method */}
        <section className="glass-card p-4">
          <h2 className="font-semibold mb-4">Payment Method</h2>
          <RadioGroup
            value={selectedPayment}
            onValueChange={(value) => setSelectedPayment(value as PaymentMethod)}
            className="space-y-3"
          >
            {paymentMethods.map((method) => (
              <label
                key={method.id}
                className={`flex items-center gap-4 p-4 rounded-xl cursor-pointer transition-colors ${
                  selectedPayment === method.id
                    ? 'bg-[#FF6B35]/10 border border-[#FF6B35]'
                    : 'bg-white/5 border border-transparent hover:bg-white/10'
                }`}
              >
                <RadioGroupItem value={method.id} id={method.id} className="sr-only" />
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center"
                  style={{ backgroundColor: `${method.color}20` }}
                >
                  <method.icon className="w-6 h-6" style={{ color: method.color }} />
                </div>
                <div className="flex-1">
                  <p className="font-medium">{method.name}</p>
                  {method.id === 'cod' && (
                    <p className="text-sm text-gray-400">Pay when you receive</p>
                  )}
                </div>
                <div
                  className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                    selectedPayment === method.id
                      ? 'border-[#FF6B35] bg-[#FF6B35]'
                      : 'border-gray-500'
                  }`}
                >
                  {selectedPayment === method.id && (
                    <div className="w-2 h-2 bg-white rounded-full" />
                  )}
                </div>
              </label>
            ))}
          </RadioGroup>
        </section>

        {/* Order Summary */}
        <section className="glass-card p-4">
          <h2 className="font-semibold mb-4">Order Summary</h2>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-400">Items ({items.length})</span>
              <span>PKR {subtotal}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Delivery Fee</span>
              <span>PKR {deliveryFee}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">GST (16%)</span>
              <span>PKR {tax}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-green-400">
                <span>Discount</span>
                <span>-PKR {discount}</span>
              </div>
            )}
            <Separator className="my-2 bg-white/10" />
            <div className="flex justify-between text-lg font-bold">
              <span>Total to Pay</span>
              <span className="text-[#FF6B35]">PKR {total}</span>
            </div>
          </div>
        </section>
      </main>

      {/* Place Order Button */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-[#1A1A2E] border-t border-white/10">
        <div className="flex items-center justify-between mb-3">
          <div>
            <p className="text-sm text-gray-400">Total Amount</p>
            <p className="text-2xl font-bold text-[#FF6B35]">PKR {total}</p>
          </div>
        </div>
        <Button
          onClick={handlePlaceOrder}
          disabled={loading || placingOrder || !defaultAddress}
          className="w-full h-14 btn-primary-gradient text-lg"
        >
          {loading || placingOrder ? (
            <span className="animate-spin">⏳</span>
          ) : (
            'Place Order'
          )}
        </Button>
      </div>
    </div>
  );
}
