import { useEffect, useCallback } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import type { RootState, AppDispatch } from '@/store';
import {
  fetchOrders,
  fetchActiveOrders,
  subscribeToOrder,
  placeOrder,
  cancelOrder,
  rateOrder,
  reorder,
  setCurrentOrder,
  clearCurrentOrder,
} from '@/store/slices/orderSlice';
import type { Order, PaymentMethod, Address, Cart } from '@/types';

export const useOrders = (userId?: string) => {
  const dispatch = useDispatch<AppDispatch>();
  const order = useSelector((state: RootState) => state.order);

  useEffect(() => {
    if (userId) {
      dispatch(fetchOrders(userId));
      dispatch(fetchActiveOrders(userId));
    }
  }, [dispatch, userId]);

  const getOrder = useCallback(
    (orderId: string) => {
      dispatch(subscribeToOrder(orderId));
    },
    [dispatch]
  );

  const createOrder = useCallback(
    ({
      cart,
      paymentMethod,
      deliveryAddress,
      deliveryInstructions,
      landmarkPhotoUrl,
      promoCode,
      loyaltyPointsUsed,
    }: {
      cart: Cart;
      paymentMethod: PaymentMethod;
      deliveryAddress: Address;
      deliveryInstructions?: string;
      landmarkPhotoUrl?: string;
      promoCode?: string;
      loyaltyPointsUsed: number;
    }) => {
      return dispatch(
        placeOrder({
          cart,
          paymentMethod,
          deliveryAddress,
          deliveryInstructions,
          landmarkPhotoUrl,
          promoCode,
          loyaltyPointsUsed,
        })
      );
    },
    [dispatch]
  );

  const cancel = useCallback(
    (orderId: string, reason?: string) => {
      return dispatch(cancelOrder({ orderId, reason }));
    },
    [dispatch]
  );

  const rate = useCallback(
    ({
      orderId,
      restaurantRating,
      riderRating,
      review,
    }: {
      orderId: string;
      restaurantRating: number;
      riderRating?: number;
      review?: string;
    }) => {
      return dispatch(
        rateOrder({ orderId, restaurantRating, riderRating, review })
      );
    },
    [dispatch]
  );

  const reorderOrder = useCallback(
    (orderId: string) => {
      return dispatch(reorder(orderId));
    },
    [dispatch]
  );

  const setOrder = useCallback(
    (order: Order | null) => {
      dispatch(setCurrentOrder(order));
    },
    [dispatch]
  );

  const clearOrder = useCallback(() => {
    dispatch(clearCurrentOrder());
  }, [dispatch]);

  return {
    // State
    orders: order.orders,
    currentOrder: order.currentOrder,
    activeOrders: order.activeOrders,
    loading: order.loading,
    placingOrder: order.placingOrder,
    error: order.error,

    // Actions
    getOrder,
    createOrder,
    cancel,
    rate,
    reorder: reorderOrder,
    setOrder,
    clearOrder,
  };
};

export default useOrders;
