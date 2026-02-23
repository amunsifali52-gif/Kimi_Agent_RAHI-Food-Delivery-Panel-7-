import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Search, 
  MapPin, 
  Bell, 
  Flame, 
  Star, 
  Clock, 
  TrendingUp,
  Heart,
  ShoppingBag
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';
import { useRestaurants } from '@/hooks/useRestaurants';
import { useAuth } from '@/hooks/useAuth';
import { useCart } from '@/hooks/useCart';
import type { Restaurant } from '@/types';

// Category Icons
const categoryIcons: Record<string, string> = {
  'biryani': '🍗',
  'karahi': '🥘',
  'fast-food': '🍔',
  'desserts': '🍰',
  'drinks': '🥤',
  'breakfast': '🍳',
  'healthy': '🥗',
  'snacks': '🍟',
};

export default function HomeScreen() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { itemCount } = useCart(user?.uid);
  const { 
    restaurants, 
    featuredRestaurants, 
    categories, 
    loading
  } = useRestaurants();

  const [searchQuery, setSearchQuery] = useState('');
  const [greeting, setGreeting] = useState('');

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Good morning');
    else if (hour < 17) setGreeting('Good afternoon');
    else setGreeting('Good evening');
  }, []);

  const handleSearch = () => {
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  const handleRestaurantClick = (restaurantId: string) => {
    navigate(`/restaurant/${restaurantId}`);
  };

  return (
    <div className="min-h-screen pb-20">
      {/* Header */}
      <header className="sticky top-0 z-50 glass-card border-b-0 rounded-none px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#FF6B35] to-[#E55A2B] flex items-center justify-center">
              <MapPin className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-xs text-gray-400">Deliver to</p>
              <p className="text-sm font-medium truncate max-w-[150px]">
                {user?.addresses?.find(a => a.isDefault)?.address || 'Add address'}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <button 
              onClick={() => navigate('/notifications')}
              className="relative w-10 h-10 rounded-full bg-white/5 flex items-center justify-center"
            >
              <Bell className="w-5 h-5" />
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-[#FF6B35] rounded-full text-xs flex items-center justify-center">
                3
              </span>
            </button>
            <button 
              onClick={() => navigate('/cart')}
              className="relative w-10 h-10 rounded-full bg-white/5 flex items-center justify-center"
            >
              <ShoppingBag className="w-5 h-5" />
              {itemCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-[#FF6B35] rounded-full text-xs flex items-center justify-center">
                  {itemCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Search Bar */}
        <div className="mt-4 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
          <Input
            type="text"
            placeholder="Search restaurants, cuisines, dishes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            className="pl-10 bg-white/5 border-white/10 h-12"
          />
          <Button
            onClick={handleSearch}
            className="absolute right-1 top-1/2 -translate-y-1/2 h-10 px-4 bg-[#FF6B35] hover:bg-[#E55A2B]"
          >
            Search
          </Button>
        </div>
      </header>

      <main className="px-4 py-6 space-y-8">
        {/* Greeting */}
        <div>
          <h1 className="text-2xl font-bold">
            {greeting}, {user?.displayName?.split(' ')[0] || 'Guest'}! 👋
          </h1>
          <p className="text-gray-400 mt-1">What would you like to eat today?</p>
        </div>

        {/* Promo Banner */}
        <div className="relative h-40 rounded-2xl overflow-hidden">
          <img
            src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800"
            alt="Promo"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/70 to-transparent flex items-center">
            <div className="p-6">
              <Badge className="bg-[#FF6B35] mb-2">50% OFF</Badge>
              <h3 className="text-xl font-bold">First Order Discount</h3>
              <p className="text-sm text-gray-300 mt-1">Use code: RAHI50</p>
            </div>
          </div>
        </div>

        {/* Categories */}
        <section>
          <h2 className="text-lg font-semibold mb-4">Categories</h2>
          {loading === 'loading' ? (
            <div className="flex gap-3 overflow-x-auto hide-scrollbar">
              {[...Array(6)].map((_, i) => (
                <Skeleton key={i} className="w-20 h-24 rounded-xl flex-shrink-0" />
              ))}
            </div>
          ) : (
            <div className="flex gap-3 overflow-x-auto hide-scrollbar">
              {categories.map((category) => (
                <button
                  key={category.id}
                  onClick={() => navigate(`/search?category=${category.id}`)}
                  className="flex flex-col items-center gap-2 p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors min-w-[80px]"
                >
                  <span className="text-3xl">{categoryIcons[category.id] || '🍽️'}</span>
                  <span className="text-xs text-center whitespace-nowrap">{category.name}</span>
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Featured Restaurants */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <Flame className="w-5 h-5 text-[#FF6B35]" />
              Featured
            </h2>
            <button 
              onClick={() => navigate('/search?featured=true')}
              className="text-sm text-[#FF6B35] hover:underline"
            >
              See all
            </button>
          </div>
          
          {loading === 'loading' ? (
            <div className="flex gap-4 overflow-x-auto hide-scrollbar">
              {[...Array(3)].map((_, i) => (
                <Skeleton key={i} className="w-72 h-48 rounded-2xl flex-shrink-0" />
              ))}
            </div>
          ) : (
            <div className="flex gap-4 overflow-x-auto hide-scrollbar">
              {featuredRestaurants.map((restaurant) => (
                <RestaurantCard
                  key={restaurant.id}
                  restaurant={restaurant}
                  onClick={() => handleRestaurantClick(restaurant.id)}
                  featured
                />
              ))}
            </div>
          )}
        </section>

        {/* Trending Now */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-[#2EC4B6]" />
              Trending Now
            </h2>
            <button 
              onClick={() => navigate('/search?trending=true')}
              className="text-sm text-[#FF6B35] hover:underline"
            >
              See all
            </button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {loading === 'loading' ? (
              [...Array(4)].map((_, i) => (
                <Skeleton key={i} className="h-32 rounded-2xl" />
              ))
            ) : (
              restaurants
                .filter(r => r.tags?.includes('trending'))
                .slice(0, 4)
                .map((restaurant) => (
                  <RestaurantCard
                    key={restaurant.id}
                    restaurant={restaurant}
                    onClick={() => handleRestaurantClick(restaurant.id)}
                    compact
                  />
                ))
            )}
          </div>
        </section>

        {/* All Restaurants */}
        <section>
          <h2 className="text-lg font-semibold mb-4">All Restaurants</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {loading === 'loading' ? (
              [...Array(6)].map((_, i) => (
                <Skeleton key={i} className="h-48 rounded-2xl" />
              ))
            ) : (
              restaurants.map((restaurant) => (
                <RestaurantCard
                  key={restaurant.id}
                  restaurant={restaurant}
                  onClick={() => handleRestaurantClick(restaurant.id)}
                />
              ))
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

// Restaurant Card Component
interface RestaurantCardProps {
  restaurant: Restaurant;
  onClick: () => void;
  featured?: boolean;
  compact?: boolean;
}

function RestaurantCard({ restaurant, onClick, featured, compact }: RestaurantCardProps) {
  const { user, toggleUserFavorite } = useAuth();
  const isFavorite = user?.favorites?.includes(restaurant.id);

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (user) {
      toggleUserFavorite(restaurant.id);
    } else {
      toast.info('Login to add favorites');
    }
  };

  if (featured) {
    return (
      <div
        onClick={onClick}
        className="w-72 flex-shrink-0 rounded-2xl overflow-hidden bg-white/5 cursor-pointer hover:ring-2 hover:ring-[#FF6B35] transition-all"
      >
        <div className="relative h-32">
          <img
            src={restaurant.imageUrl}
            alt={restaurant.name}
            className="w-full h-full object-cover"
          />
          <button
            onClick={handleFavoriteClick}
            className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/50 flex items-center justify-center"
          >
            <Heart className={`w-4 h-4 ${isFavorite ? 'fill-[#FF6B35] text-[#FF6B35]' : ''}`} />
          </button>
          {restaurant.discount && (
            <Badge className="absolute bottom-2 left-2 bg-[#FF6B35]">
              {restaurant.discount.value}% OFF
            </Badge>
          )}
        </div>
        <div className="p-4">
          <h3 className="font-semibold truncate">{restaurant.name}</h3>
          <p className="text-sm text-gray-400 truncate">{restaurant.cuisine.join(', ')}</p>
          <div className="flex items-center gap-4 mt-2 text-sm">
            <span className="flex items-center gap-1 text-green-400">
              <Star className="w-4 h-4 fill-current" />
              {restaurant.rating}
            </span>
            <span className="flex items-center gap-1 text-gray-400">
              <Clock className="w-4 h-4" />
              {restaurant.deliveryTime}
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (compact) {
    return (
      <div
        onClick={onClick}
        className="flex gap-4 p-3 rounded-2xl bg-white/5 cursor-pointer hover:bg-white/10 transition-colors"
      >
        <img
          src={restaurant.imageUrl}
          alt={restaurant.name}
          className="w-24 h-24 rounded-xl object-cover flex-shrink-0"
        />
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold truncate">{restaurant.name}</h3>
          <p className="text-sm text-gray-400 truncate">{restaurant.cuisine.join(', ')}</p>
          <div className="flex items-center gap-3 mt-2 text-sm">
            <span className="flex items-center gap-1 text-green-400">
              <Star className="w-4 h-4 fill-current" />
              {restaurant.rating}
            </span>
            <span className="text-gray-400">•</span>
            <span className="text-gray-400">{restaurant.deliveryTime}</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      onClick={onClick}
      className="rounded-2xl overflow-hidden bg-white/5 cursor-pointer hover:ring-2 hover:ring-[#FF6B35] transition-all"
    >
      <div className="relative h-40">
        <img
          src={restaurant.imageUrl}
          alt={restaurant.name}
          className="w-full h-full object-cover"
        />
        <button
          onClick={handleFavoriteClick}
          className="absolute top-3 right-3 w-10 h-10 rounded-full bg-black/50 flex items-center justify-center"
        >
          <Heart className={`w-5 h-5 ${isFavorite ? 'fill-[#FF6B35] text-[#FF6B35]' : ''}`} />
        </button>
        {restaurant.discount && (
          <Badge className="absolute bottom-3 left-3 bg-[#FF6B35]">
            {restaurant.discount.value}% OFF
          </Badge>
        )}
        {!restaurant.isOpen && (
          <div className="absolute inset-0 bg-black/70 flex items-center justify-center">
            <Badge variant="secondary" className="text-lg">Closed</Badge>
          </div>
        )}
      </div>
      <div className="p-4">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="font-semibold text-lg">{restaurant.name}</h3>
            <p className="text-sm text-gray-400">{restaurant.cuisine.join(', ')}</p>
          </div>
          <div className="flex items-center gap-1 bg-green-500/20 px-2 py-1 rounded-lg">
            <Star className="w-4 h-4 fill-green-400 text-green-400" />
            <span className="text-green-400 font-medium">{restaurant.rating}</span>
          </div>
        </div>
        <div className="flex items-center gap-4 mt-3 text-sm text-gray-400">
          <span className="flex items-center gap-1">
            <Clock className="w-4 h-4" />
            {restaurant.deliveryTime}
          </span>
          <span>•</span>
          <span>PKR {restaurant.deliveryFee} delivery</span>
          <span>•</span>
          <span>Min PKR {restaurant.minOrder}</span>
        </div>
      </div>
    </div>
  );
}
