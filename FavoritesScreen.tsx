import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Heart, Star, Clock } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/hooks/useAuth';
import { useRestaurants } from '@/hooks/useRestaurants';

export default function FavoritesScreen() {
  const navigate = useNavigate();
  const { user, toggleUserFavorite } = useAuth();
  const { restaurants } = useRestaurants();

  const favoriteRestaurants = restaurants.filter(r => 
    user?.favorites?.includes(r.id)
  );

  const handleRemoveFavorite = (restaurantId: string) => {
    toggleUserFavorite(restaurantId);
  };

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
          <h1 className="text-xl font-bold">Favorites</h1>
        </div>
      </header>

      <main className="px-4 py-6">
        {favoriteRestaurants.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-white/5 flex items-center justify-center">
              <Heart className="w-10 h-10 text-gray-400" />
            </div>
            <p className="text-gray-400">No favorites yet</p>
            <button
              onClick={() => navigate('/')}
              className="mt-4 text-[#FF6B35] hover:underline"
            >
              Discover Restaurants
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {favoriteRestaurants.map((restaurant) => (
              <div
                key={restaurant.id}
                className="glass-card overflow-hidden cursor-pointer hover:ring-2 hover:ring-[#FF6B35] transition-all"
              >
                <div className="relative h-40">
                  <img
                    src={restaurant.imageUrl}
                    alt={restaurant.name}
                    className="w-full h-full object-cover"
                  />
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRemoveFavorite(restaurant.id);
                    }}
                    className="absolute top-3 right-3 w-10 h-10 rounded-full bg-black/50 flex items-center justify-center"
                  >
                    <Heart className="w-5 h-5 fill-[#FF6B35] text-[#FF6B35]" />
                  </button>
                  {restaurant.discount && (
                    <Badge className="absolute bottom-3 left-3 bg-[#FF6B35]">
                      {restaurant.discount.value}% OFF
                    </Badge>
                  )}
                </div>
                <div 
                  className="p-4"
                  onClick={() => navigate(`/restaurant/${restaurant.id}`)}
                >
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
