import { useEffect, useCallback } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import type { RootState, AppDispatch } from '@/store';
import {
  fetchCart,
  subscribeToCart,
  addToCart,
  updateCartItemQuantity,
  removeFromCart,
  clearCartAsync,
  applyPromoCode,
  setDeliveryFee,
} from '@/store/slices/cartSlice';
import type { CartItem } from '@/types';

export const useCart = (userId?: string) => {
  const dispatch = useDispatch<AppDispatch>();
  const cart = useSelector((state: RootState) => state.cart);

  useEffect(() => {
    if (userId) {
      dispatch(fetchCart(userId));
      dispatch(subscribeToCart(userId));
    }
  }, [dispatch, userId]);

  const addItem = useCallback(
    (
      item: Omit<CartItem, 'id'>,
      restaurantId: string
    ) => {
      if (!userId) return Promise.reject('User not authenticated');
      return dispatch(addToCart({ userId, item, restaurantId }));
    },
    [dispatch, userId]
  );

  const updateQuantity = useCallback(
    (itemId: string, quantity: number) => {
      if (!userId) return Promise.reject('User not authenticated');
      return dispatch(updateCartItemQuantity({ userId, itemId, quantity }));
    },
    [dispatch, userId]
  );

  const removeItem = useCallback(
    (itemId: string) => {
      if (!userId) return Promise.reject('User not authenticated');
      return dispatch(removeFromCart({ userId, itemId }));
    },
    [dispatch, userId]
  );

  const clearCart = useCallback(() => {
    if (!userId) return Promise.reject('User not authenticated');
    return dispatch(clearCartAsync(userId));
  }, [dispatch, userId]);

  const applyPromo = useCallback(
    (code: string) => {
      if (!userId) return Promise.reject('User not authenticated');
      return dispatch(applyPromoCode({ userId, code }));
    },
    [dispatch, userId]
  );

  const updateDeliveryFee = useCallback(
    (fee: number) => {
      dispatch(setDeliveryFee(fee));
    },
    [dispatch]
  );

  return {
    // State
    cart: cart.cart,
    items: cart.items,
    restaurantId: cart.restaurantId,
    subtotal: cart.subtotal,
    deliveryFee: cart.deliveryFee,
    tax: cart.tax,
    discount: cart.discount,
    total: cart.total,
    itemCount: cart.itemCount,
    loading: cart.loading,
    isSyncing: cart.isSyncing,
    error: cart.error,

    // Actions
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
    applyPromo,
    updateDeliveryFee,
  };
};

export default useCart;
