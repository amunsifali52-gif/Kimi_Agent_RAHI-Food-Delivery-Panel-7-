import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X, Star, Clock } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useRestaurants } from '@/hooks/useRestaurants';
import type { Restaurant } from '@/types';

const sortOptions = [
  { value: 'relevance', label: 'Relevance' },
  { value: 'rating', label: 'Rating' },
  { value: 'delivery_time', label: 'Delivery Time' },
  { value: 'price_low', label: 'Price: Low to High' },
  { value: 'price_high', label: 'Price: High to Low' },
];

const cuisineFilters = [
  'All', 'Biryani', 'Karahi', 'Fast Food', 'BBQ', 'Desserts', 'Breakfast', 'Healthy'
];

export default function SearchScreen() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  
  const { 
    restaurants, 
    searchResults, 
    loading, 
    filters,
    search,
    updateFilters,
    clearFilters 
  } = useRestaurants();

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedCuisine, setSelectedCuisine] = useState('All');

  useEffect(() => {
    const urlQuery = searchParams.get('q');
    if (urlQuery) {
      setQuery(urlQuery);
      search({ ...filters, query: urlQuery });
    }
  }, []);

  const handleSearch = () => {
    if (query.trim()) {
      searchParams.set('q', query);
      setSearchParams(searchParams);
      search({ ...filters, query });
    }
  };

  const handleCuisineSelect = (cuisine: string) => {
    setSelectedCuisine(cuisine);
    if (cuisine === 'All') {
      updateFilters({ cuisine: [] });
    } else {
      updateFilters({ cuisine: [cuisine] });
    }
    search({ ...filters, cuisine: cuisine === 'All' ? [] : [cuisine] });
  };

  const displayedRestaurants = searchResults.length > 0 ? searchResults : restaurants;

  return (
    <div className="min-h-screen pb-20">
      {/* Header */}
      <header className="sticky top-0 z-50 glass-card border-b-0 rounded-none px-4 py-4">
        <div className="flex items-center gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
            <Input
              type="text"
              placeholder="Search restaurants, cuisines..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              className="pl-10 pr-10 bg-white/5 border-white/10"
            />
            {query && (
              <button
                onClick={() => {
                  setQuery('');
                  clearFilters();
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            )}
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`w-10 h-10 rounded-full flex items-center justify-center ${
              showFilters ? 'bg-[#FF6B35]' : 'bg-white/5'
            }`}
          >
            <SlidersHorizontal className="w-5 h-5" />
          </button>
        </div>

        {/* Cuisine Filters */}
        <div className="flex gap-2 mt-4 overflow-x-auto hide-scrollbar">
          {cuisineFilters.map((cuisine) => (
            <button
              key={cuisine}
              onClick={() => handleCuisineSelect(cuisine)}
              className={`px-4 py-2 rounded-full whitespace-nowrap text-sm font-medium transition-colors ${
                selectedCuisine === cuisine
                  ? 'bg-[#FF6B35] text-white'
                  : 'bg-white/5 text-gray-400 hover:bg-white/10'
              }`}
            >
              {cuisine}
            </button>
          ))}
        </div>

        {/* Sort Options */}
        {showFilters && (
          <div className="mt-4 p-4 bg-white/5 rounded-xl">
            <p className="text-sm text-gray-400 mb-2">Sort by</p>
            <div className="flex flex-wrap gap-2">
              {sortOptions.map((option) => (
                <button
                  key={option.value}
                  onClick={() => {
                    updateFilters({ sortBy: option.value as any });
                    search({ ...filters, sortBy: option.value as any });
                  }}
                  className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${
                    filters.sortBy === option.value
                      ? 'bg-[#FF6B35] text-white'
                      : 'bg-white/5 text-gray-400 hover:bg-white/10'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </header>

      <main className="px-4 py-6">
        {/* Results Count */}
        <p className="text-gray-400 mb-4">
          {loading === 'loading' ? 'Searching...' : `${displayedRestaurants.length} results found`}
        </p>

        {/* Results */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {loading === 'loading' ? (
            [...Array(6)].map((_, i) => (
              <Skeleton key={i} className="h-48 rounded-2xl" />
            ))
          ) : displayedRestaurants.length === 0 ? (
            <div className="col-span-full text-center py-12">
              <p className="text-gray-400">No restaurants found</p>
              <button
                onClick={() => {
                  setQuery('');
                  setSelectedCuisine('All');
                }}
                className="mt-4 text-[#FF6B35] hover:underline"
              >
                Clear filters
              </button>
            </div>
          ) : (
            displayedRestaurants.map((restaurant) => (
              <RestaurantCard
                key={restaurant.id}
                restaurant={restaurant}
                onClick={() => navigate(`/restaurant/${restaurant.id}`)}
              />
            ))
          )}
        </div>
      </main>
    </div>
  );
}

function RestaurantCard({ restaurant, onClick }: { restaurant: Restaurant; onClick: () => void }) {
  return (
    <div
      onClick={onClick}
      className="glass-card overflow-hidden cursor-pointer hover:ring-2 hover:ring-[#FF6B35] transition-all"
    >
      <div className="relative h-40">
        <img
          src={restaurant.imageUrl}
          alt={restaurant.name}
          className="w-full h-full object-cover"
        />
        {restaurant.discount && (
          <Badge className="absolute bottom-3 left-3 bg-[#FF6B35]">
            {restaurant.discount.value}% OFF
          </Badge>
        )}
        {!restaurant.isOpen && (
          <div className="absolute inset-0 bg-black/70 flex items-center justify-center">
            <Badge variant="secondary">Closed</Badge>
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
        </div>
      </div>
    </div>
  );
}
  