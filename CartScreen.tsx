import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  Plus, 
  Minus, 
  Trash2, 
  MapPin, 
  Tag
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';
import { useCart } from '@/hooks/useCart';
import { useAuth } from '@/hooks/useAuth';

export default function CartScreen() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { 
    cart, 
    items, 
    subtotal, 
    deliveryFee, 
    tax, 
    discount, 
    total, 
    itemCount,
    isSyncing,
    updateQuantity, 
    removeItem,
    applyPromo
  } = useCart(user?.uid);

  const [promoCode, setPromoCode] = useState('');
  const [applyingPromo, setApplyingPromo] = useState(false);

  if (!cart || items.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4">
        <div className="text-center">
          <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-white/5 flex items-center justify-center">
            <span className="text-5xl">🛒</span>
          </div>
          <h2 className="text-xl font-semibold mb-2">Your cart is empty</h2>
          <p className="text-gray-400 mb-6">Add some delicious items to get started</p>
          <Button onClick={() => navigate('/')} className="btn-primary-gradient">
            Browse Restaurants
          </Button>
        </div>
      </div>
    );
  }

  const handleApplyPromo = async () => {
    if (!promoCode.trim()) {
      toast.error('Please enter a promo code');
      return;
    }

    setApplyingPromo(true);
    try {
      await applyPromo(promoCode);
      toast.success('Promo code applied!');
      setPromoCode('');
    } catch (error: any) {
      toast.error(error.message || 'Invalid promo code');
    } finally {
      setApplyingPromo(false);
    }
  };

  const handleCheckout = () => {
    if (!user?.addresses?.length) {
      toast.info('Please add a delivery address first');
      navigate('/addresses');
      return;
    }
    navigate('/checkout');
  };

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
          <div>
            <h1 className="text-xl font-bold">Your Cart</h1>
            <p className="text-sm text-gray-400">{itemCount} items</p>
          </div>
        </div>
      </header>

      <main className="px-4 py-6 space-y-6">
        {/* Restaurant Info */}
        <div className="glass-card p-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-[#FF6B35]/20 flex items-center justify-center">
              <span className="text-2xl">🍽️</span>
            </div>
            <div>
              <p className="text-sm text-gray-400">Ordering from</p>
              <p className="font-semibold">{cart.restaurantId}</p>
            </div>
          </div>
        </div>

        {/* Cart Items */}
        <div className="space-y-4">
          <h2 className="font-semibold">Items</h2>
          {items.map((item) => (
            <div key={item.id} className="glass-card p-4">
              <div className="flex gap-4">
                <img
                  src={item.imageUrl}
                  alt={item.name}
                  className="w-20 h-20 rounded-xl object-cover flex-shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold">{item.name}</h3>
                  
                  {/* Customizations */}
                  {item.customizations.length > 0 && (
                    <div className="text-sm text-gray-400 mt-1">
                      {item.customizations.map(c => 
                        c.options.map(o => o.name).join(', ')
                      ).join('; ')}
                    </div>
                  )}
                  
                  {/* Addons */}
                  {item.addons.length > 0 && (
                    <div className="text-sm text-gray-400">
                      + {item.addons.map(a => a.name).join(', ')}
                    </div>
                  )}

                  <div className="flex items-center justify-between mt-3">
                    <p className="font-semibold text-[#FF6B35]">PKR {item.subtotal}</p>
                    
                    <div className="flex items-center gap-3">
                      {/* Quantity Controls */}
                      <div className="flex items-center gap-2 bg-white/5 rounded-lg">
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          disabled={isSyncing}
                          className="w-8 h-8 flex items-center justify-center hover:bg-white/10 rounded-lg disabled:opacity-50"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className="w-8 text-center font-medium">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          disabled={isSyncing}
                          className="w-8 h-8 flex items-center justify-center hover:bg-white/10 rounded-lg disabled:opacity-50"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                      
                      {/* Remove Button */}
                      <button
                        onClick={() => removeItem(item.id)}
                        className="w-8 h-8 flex items-center justify-center text-red-500 hover:bg-red-500/10 rounded-lg"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Promo Code */}
        <div className="glass-card p-4">
          <h3 className="font-semibold mb-3 flex items-center gap-2">
            <Tag className="w-5 h-5" />
            Promo Code
          </h3>
          <div className="flex gap-2">
            <Input
              type="text"
              placeholder="Enter promo code"
              value={promoCode}
              onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
              className="flex-1 bg-white/5 border-white/10 uppercase"
            />
            <Button
              onClick={handleApplyPromo}
              disabled={applyingPromo || !promoCode.trim()}
              variant="outline"
              className="border-[#FF6B35] text-[#FF6B35] hover:bg-[#FF6B35]/10"
            >
              {applyingPromo ? '...' : 'Apply'}
            </Button>
          </div>
          {discount > 0 && (
            <p className="text-green-400 text-sm mt-2">
              You saved PKR {discount}!
            </p>
          )}
        </div>

        {/* Bill Summary */}
        <div className="glass-card p-4">
          <h3 className="font-semibold mb-4">Bill Summary</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-400">Subtotal</span>
              <span>PKR {subtotal}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Delivery Fee</span>
              <span>PKR {deliveryFee}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Tax (16%)</span>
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
              <span>Total</span>
              <span className="text-[#FF6B35]">PKR {total}</span>
            </div>
          </div>
        </div>

        {/* Delivery Address */}
        <div className="glass-card p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <MapPin className="w-5 h-5 text-[#FF6B35]" />
              <div>
                <p className="font-medium">Delivery Address</p>
                <p className="text-sm text-gray-400">
                  {user?.addresses?.find(a => a.isDefault)?.address || 'No address selected'}
                </p>
              </div>
            </div>
            <button
              onClick={() => navigate('/addresses')}
              className="text-[#FF6B35] text-sm hover:underline"
            >
              Change
            </button>
          </div>
        </div>
      </main>

      {/* Checkout Button */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-[#1A1A2E] border-t border-white/10">
        <div className="flex items-center justify-between mb-3">
          <div>
            <p className="text-sm text-gray-400">Total Amount</p>
            <p className="text-2xl font-bold text-[#FF6B35]">PKR {total}</p>
          </div>
          <Button
            onClick={handleCheckout}
            className="h-14 px-8 btn-primary-gradient text-lg"
          >
            Checkout
          </Button>
        </div>
      </div>
    </div>
  );
}
