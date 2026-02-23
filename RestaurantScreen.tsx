import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  Star, 
  Clock, 
  Heart, 
  Info,
  Search
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';
import { useRestaurants } from '@/hooks/useRestaurants';
import { useAuth } from '@/hooks/useAuth';
import { useCart } from '@/hooks/useCart';
import type { MenuItem } from '@/types';

export default function RestaurantScreen() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, toggleUserFavorite } = useAuth();
  const { addItem } = useCart(user?.uid);
  
  const { 
    currentRestaurant, 
    menuItems, 
    loading, 
    menuLoading,
    getRestaurant, 
    getMenuItems,
    clearRestaurant 
  } = useRestaurants();

  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [showCustomization, setShowCustomization] = useState(false);

  useEffect(() => {
    if (id) {
      getRestaurant(id);
      getMenuItems(id);
    }
    
    return () => {
      clearRestaurant();
    };
  }, [id]);

  const isFavorite = user?.favorites?.includes(id || '');

  const handleFavoriteToggle = () => {
    if (user && id) {
      toggleUserFavorite(id);
      toast.success(isFavorite ? 'Removed from favorites' : 'Added to favorites');
    } else {
      toast.info('Login to add favorites');
    }
  };

  const handleAddToCart = async (item: MenuItem, customizations?: any[], addons?: any[]) => {
    if (!user) {
      toast.info('Please login to add items to cart');
      navigate('/login');
      return;
    }

    if (!currentRestaurant) return;

    try {
      await addItem({
        menuItemId: item.id,
        name: item.name,
        imageUrl: item.imageUrl,
        price: item.price,
        quantity: 1,
        customizations: customizations || [],
        addons: addons || [],
        subtotal: item.price,
      }, currentRestaurant.id);
      
      toast.success(`${item.name} added to cart`);
      setShowCustomization(false);
      setSelectedItem(null);
    } catch (error: any) {
      toast.error(error.message || 'Failed to add to cart');
    }
  };

  const filteredItems = menuItems.filter(item => {
    const matchesCategory = selectedCategory === 'all' || item.categoryId === selectedCategory;
    const matchesSearch = !searchQuery || 
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const categories = ['all', ...new Set(menuItems.map(item => item.categoryId))];

  if (loading === 'loading') {
    return (
      <div className="min-h-screen pb-20">
        <Skeleton className="h-64 w-full" />
        <div className="px-4 py-6 space-y-4">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-32" />
          <div className="flex gap-2">
            {[...Array(4)].map((_, i) => (
              <Skeleton key={i} className="h-10 w-24" />
            ))}
          </div>
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
      </div>
    );
  }

  if (!currentRestaurant) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-400">Restaurant not found</p>
          <Button onClick={() => navigate('/')} className="mt-4">
            Go Home
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-20">
      {/* Header Image */}
      <div className="relative h-64">
        <img
          src={currentRestaurant.coverImageUrl || currentRestaurant.imageUrl}
          alt={currentRestaurant.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1A1A2E] via-transparent to-transparent" />
        
        {/* Navigation */}
        <div className="absolute top-0 left-0 right-0 p-4 flex items-center justify-between">
          <button
            onClick={() => navigate(-1)}
            className="w-10 h-10 rounded-full bg-black/50 flex items-center justify-center"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex gap-2">
            <button
              onClick={handleFavoriteToggle}
              className="w-10 h-10 rounded-full bg-black/50 flex items-center justify-center"
            >
              <Heart className={`w-5 h-5 ${isFavorite ? 'fill-[#FF6B35] text-[#FF6B35]' : ''}`} />
            </button>
            <button className="w-10 h-10 rounded-full bg-black/50 flex items-center justify-center">
              <Info className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Restaurant Info */}
      <div className="px-4 -mt-16 relative z-10">
        <div className="glass-card p-4">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-2xl font-bold">{currentRestaurant.name}</h1>
              <p className="text-gray-400 text-sm mt-1">
                {currentRestaurant.cuisine.join(', ')}
              </p>
            </div>
            <div className="flex items-center gap-1 bg-green-500/20 px-3 py-1 rounded-lg">
              <Star className="w-4 h-4 fill-green-400 text-green-400" />
              <span className="text-green-400 font-medium">{currentRestaurant.rating}</span>
              <span className="text-gray-400 text-sm">({currentRestaurant.reviewCount})</span>
            </div>
          </div>

          <div className="flex items-center gap-4 mt-4 text-sm text-gray-400">
            <span className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              {currentRestaurant.deliveryTime}
            </span>
            <span>•</span>
            <span>PKR {currentRestaurant.deliveryFee} delivery</span>
            <span>•</span>
            <span>Min PKR {currentRestaurant.minOrder}</span>
          </div>

          {currentRestaurant.discount && (
            <div className="mt-4 p-3 bg-[#FF6B35]/10 rounded-lg border border-[#FF6B35]/30">
              <p className="text-[#FF6B35] font-medium">
                {currentRestaurant.discount.description}
              </p>
              {currentRestaurant.discount.code && (
                <p className="text-sm text-gray-400 mt-1">
                  Use code: <span className="font-mono font-medium">{currentRestaurant.discount.code}</span>
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Search */}
      <div className="px-4 mt-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
          <input
            type="text"
            placeholder="Search menu..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-[#FF6B35]"
          />
        </div>
      </div>

      {/* Menu */}
      <div className="mt-6">
        {/* Category Tabs */}
        <div className="px-4 flex gap-2 overflow-x-auto hide-scrollbar pb-2">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-4 py-2 rounded-full whitespace-nowrap text-sm font-medium transition-colors ${
                selectedCategory === category
                  ? 'bg-[#FF6B35] text-white'
                  : 'bg-white/5 text-gray-400 hover:bg-white/10'
              }`}
            >
              {category === 'all' ? 'All Items' : category.charAt(0).toUpperCase() + category.slice(1)}
            </button>
          ))}
        </div>

        {/* Menu Items */}
        <div className="px-4 mt-4 space-y-4">
          {menuLoading === 'loading' ? (
            [...Array(4)].map((_, i) => (
              <Skeleton key={i} className="h-28 w-full" />
            ))
          ) : filteredItems.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-400">No items found</p>
            </div>
          ) : (
            filteredItems.map((item) => (
              <MenuItemCard
                key={item.id}
                item={item}
                onAdd={() => {
                  if (item.customizationGroups.length > 0 || item.addons.length > 0) {
                    setSelectedItem(item);
                    setShowCustomization(true);
                  } else {
                    handleAddToCart(item);
                  }
                }}
              />
            ))
          )}
        </div>
      </div>

      {/* Customization Modal */}
      {showCustomization && selectedItem && (
        <CustomizationModal
          item={selectedItem}
          onClose={() => {
            setShowCustomization(false);
            setSelectedItem(null);
          }}
          onAdd={handleAddToCart}
        />
      )}
    </div>
  );
}

// Menu Item Card
function MenuItemCard({ item, onAdd }: { item: MenuItem; onAdd: () => void }) {
  return (
    <div className="flex gap-4 p-4 rounded-2xl bg-white/5">
      <div className="relative w-24 h-24 flex-shrink-0">
        <img
          src={item.imageUrl}
          alt={item.name}
          className="w-full h-full rounded-xl object-cover"
        />
        {item.isVegetarian && (
          <span className="absolute top-1 left-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white" />
        )}
        {item.isSpicy && (
          <span className="absolute top-1 right-1 text-xs bg-red-500 px-1 rounded">🌶️</span>
        )}
      </div>
      
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="font-semibold">{item.name}</h3>
            {item.rating > 0 && (
              <div className="flex items-center gap-1 text-sm text-green-400">
                <Star className="w-3 h-3 fill-current" />
                <span>{item.rating}</span>
              </div>
            )}
          </div>
          <div className="text-right">
            <p className="font-semibold">PKR {item.price}</p>
            {item.originalPrice && (
              <p className="text-sm text-gray-500 line-through">PKR {item.originalPrice}</p>
            )}
          </div>
        </div>
        
        <p className="text-sm text-gray-400 mt-1 line-clamp-2">{item.description}</p>
        
        <div className="flex items-center justify-between mt-3">
          <div className="flex gap-2">
            {item.isPopular && (
              <Badge className="bg-[#FF6B35]/20 text-[#FF6B35]">Popular</Badge>
            )}
            {item.isRecommended && (
              <Badge className="bg-[#2EC4B6]/20 text-[#2EC4B6]">Recommended</Badge>
            )}
          </div>
          <Button
            onClick={onAdd}
            size="sm"
            className="bg-[#FF6B35] hover:bg-[#E55A2B]"
          >
            Add
          </Button>
        </div>
      </div>
    </div>
  );
}

// Customization Modal
function CustomizationModal({ 
  item, 
  onClose, 
  onAdd 
}: { 
  item: MenuItem; 
  onClose: () => void; 
  onAdd: (item: MenuItem, customizations: any[], addons: any[]) => void;
}) {
  const [selectedCustomizations, setSelectedCustomizations] = useState<Record<string, string[]>>({});
  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);
  const [specialInstructions, setSpecialInstructions] = useState('');

  const calculateTotal = () => {
    let total = item.price;
    
    // Add customization prices
    item.customizationGroups.forEach(group => {
      const selected = selectedCustomizations[group.id] || [];
      selected.forEach(optionId => {
        const option = group.options.find(o => o.id === optionId);
        if (option) total += option.price;
      });
    });
    
    // Add addon prices
    selectedAddons.forEach(addonId => {
      const addon = item.addons.find(a => a.id === addonId);
      if (addon) total += addon.price;
    });
    
    return total;
  };

  const handleCustomizationChange = (groupId: string, optionId: string, isMultiple: boolean) => {
    setSelectedCustomizations(prev => {
      const current = prev[groupId] || [];
      if (isMultiple) {
        if (current.includes(optionId)) {
          return { ...prev, [groupId]: current.filter(id => id !== optionId) };
        } else {
          return { ...prev, [groupId]: [...current, optionId] };
        }
      } else {
        return { ...prev, [groupId]: [optionId] };
      }
    });
  };

  const handleAdd = () => {
    const customizations = item.customizationGroups.map(group => ({
      groupId: group.id,
      groupName: group.name,
      options: (selectedCustomizations[group.id] || []).map(optionId => {
        const option = group.options.find(o => o.id === optionId);
        return {
          optionId,
          name: option?.name || '',
          price: option?.price || 0,
        };
      }),
    }));

    const addons = selectedAddons.map(addonId => {
      const addon = item.addons.find(a => a.id === addonId);
      return {
        addonId,
        name: addon?.name || '',
        price: addon?.price || 0,
      };
    });

    onAdd(item, customizations, addons);
  };

  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-black/70" onClick={onClose} />
      <div className="absolute bottom-0 left-0 right-0 max-h-[90vh] overflow-y-auto bg-[#1A1A2E] rounded-t-3xl">
        <div className="p-6">
          {/* Handle */}
          <div className="w-12 h-1 bg-gray-600 rounded-full mx-auto mb-6" />
          
          {/* Item Info */}
          <div className="flex gap-4 mb-6">
            <img
              src={item.imageUrl}
              alt={item.name}
              className="w-24 h-24 rounded-xl object-cover"
            />
            <div>
              <h3 className="text-xl font-bold">{item.name}</h3>
              <p className="text-gray-400 text-sm mt-1">{item.description}</p>
              <p className="text-[#FF6B35] font-semibold mt-2">PKR {calculateTotal()}</p>
            </div>
          </div>

          {/* Customizations */}
          {item.customizationGroups.map(group => (
            <div key={group.id} className="mb-6">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-semibold">{group.name}</h4>
                {group.isRequired && <Badge>Required</Badge>}
              </div>
              <div className="space-y-2">
                {group.options.map(option => (
                  <label
                    key={option.id}
                    className="flex items-center justify-between p-3 rounded-xl bg-white/5 cursor-pointer hover:bg-white/10"
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type={group.maxSelections > 1 ? 'checkbox' : 'radio'}
                        name={group.id}
                        checked={(selectedCustomizations[group.id] || []).includes(option.id)}
                        onChange={() => handleCustomizationChange(group.id, option.id, group.maxSelections > 1)}
                        className="w-4 h-4 accent-[#FF6B35]"
                      />
                      <span>{option.name}</span>
                    </div>
                    {option.price > 0 && (
                      <span className="text-gray-400">+PKR {option.price}</span>
                    )}
                  </label>
                ))}
              </div>
            </div>
          ))}

          {/* Addons */}
          {item.addons.length > 0 && (
            <div className="mb-6">
              <h4 className="font-semibold mb-3">Add-ons</h4>
              <div className="space-y-2">
                {item.addons.map(addon => (
                  <label
                    key={addon.id}
                    className="flex items-center justify-between p-3 rounded-xl bg-white/5 cursor-pointer hover:bg-white/10"
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={selectedAddons.includes(addon.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedAddons([...selectedAddons, addon.id]);
                          } else {
                            setSelectedAddons(selectedAddons.filter(id => id !== addon.id));
                          }
                        }}
                        className="w-4 h-4 accent-[#FF6B35]"
                      />
                      <span>{addon.name}</span>
                    </div>
                    <span className="text-gray-400">+PKR {addon.price}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Special Instructions */}
          <div className="mb-6">
            <h4 className="font-semibold mb-3">Special Instructions</h4>
            <textarea
              value={specialInstructions}
              onChange={(e) => setSpecialInstructions(e.target.value)}
              placeholder="Any special requests?"
              className="w-full p-3 rounded-xl bg-white/5 border border-white/10 resize-none h-24"
            />
          </div>

          {/* Add Button */}
          <Button
            onClick={handleAdd}
            className="w-full h-14 btn-primary-gradient text-lg"
          >
            Add to Cart - PKR {calculateTotal()}
          </Button>
        </div>
      </div>
    </div>
  );
}
