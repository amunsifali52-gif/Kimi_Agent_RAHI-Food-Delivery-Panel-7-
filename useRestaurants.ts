import { useEffect, useCallback } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import type { RootState, AppDispatch } from '@/store';
import {
  fetchRestaurants,
  fetchFeaturedRestaurants,
  fetchRestaurantById,
  fetchMenuItems,
  fetchCategories,
  searchRestaurants,
  loadMoreRestaurants,
  setFilters,
  clearFilters,
  clearCurrentRestaurant,
} from '@/store/slices/restaurantSlice';
import type { SearchFilters } from '@/types';

export const useRestaurants = () => {
  const dispatch = useDispatch<AppDispatch>();
  const restaurant = useSelector((state: RootState) => state.restaurant);

  useEffect(() => {
    dispatch(fetchRestaurants());
    dispatch(fetchFeaturedRestaurants());
    dispatch(fetchCategories());
  }, [dispatch]);

  const getRestaurant = useCallback(
    (id: string) => dispatch(fetchRestaurantById(id)),
    [dispatch]
  );

  const getMenuItems = useCallback(
    (restaurantId: string) => dispatch(fetchMenuItems(restaurantId)),
    [dispatch]
  );

  const search = useCallback(
    (filters: SearchFilters) => dispatch(searchRestaurants(filters)),
    [dispatch]
  );

  const loadMore = useCallback(
    () => dispatch(loadMoreRestaurants()),
    [dispatch]
  );

  const updateFilters = useCallback(
    (filters: Partial<SearchFilters>) => dispatch(setFilters(filters)),
    [dispatch]
  );

  const resetFilters = useCallback(
    () => dispatch(clearFilters()),
    [dispatch]
  );

  const clearRestaurant = useCallback(
    () => dispatch(clearCurrentRestaurant()),
    [dispatch]
  );

  return {
    // State
    restaurants: restaurant.restaurants,
    featuredRestaurants: restaurant.featuredRestaurants,
    currentRestaurant: restaurant.currentRestaurant,
    menuItems: restaurant.menuItems,
    categories: restaurant.categories,
    searchResults: restaurant.searchResults,
    filters: restaurant.filters,
    loading: restaurant.loading,
    menuLoading: restaurant.menuLoading,
    error: restaurant.error,
    hasMore: restaurant.hasMore,

    // Actions
    getRestaurant,
    getMenuItems,
    search,
    loadMore,
    updateFilters,
    resetFilters,
    clearRestaurant,
  };
};

export default useRestaurants;
