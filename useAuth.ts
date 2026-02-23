import { useEffect, useCallback } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import type { RootState, AppDispatch } from '@/store';
import {
  initializeAuth,
  loginWithEmail,
  signupWithEmail,
  loginWithGoogle,
  logoutUser,
  updateUserProfile,
  addAddress,
  removeAddress,
  toggleFavorite,
  setGuestMode,
} from '@/store/slices/authSlice';
import { authService } from '@/services/authService';
import type { Address } from '@/types';

export const useAuth = () => {
  const dispatch = useDispatch<AppDispatch>();
  const auth = useSelector((state: RootState) => state.auth);

  useEffect(() => {
    dispatch(initializeAuth());
  }, [dispatch]);

  const loginEmail = useCallback(
    (email: string, password: string) =>
      dispatch(loginWithEmail({ email, password })),
    [dispatch]
  );

  const signupEmail = useCallback(
    (email: string, password: string, name: string) =>
      dispatch(signupWithEmail({ email, password, name })),
    [dispatch]
  );

  const loginGoogle = useCallback(() => dispatch(loginWithGoogle()), [dispatch]);

  const logout = useCallback(() => dispatch(logoutUser()), [dispatch]);

  const updateProfile = useCallback(
    (updates: Parameters<typeof updateUserProfile>[0]) =>
      dispatch(updateUserProfile(updates)),
    [dispatch]
  );

  const addUserAddress = useCallback(
    (address: Omit<Address, 'id'>) => dispatch(addAddress(address)),
    [dispatch]
  );

  const removeUserAddress = useCallback(
    (addressId: string) => dispatch(removeAddress(addressId)),
    [dispatch]
  );

  const toggleUserFavorite = useCallback(
    (restaurantId: string) => dispatch(toggleFavorite(restaurantId)),
    [dispatch]
  );

  const enableGuestMode = useCallback(
    () => dispatch(setGuestMode(true)),
    [dispatch]
  );

  const disableGuestMode = useCallback(
    () => dispatch(setGuestMode(false)),
    [dispatch]
  );

  // Phone auth helpers
  const initPhoneAuth = useCallback((containerId: string) => {
    return authService.initRecaptcha(containerId);
  }, []);

  const sendPhoneOTP = useCallback(async (phoneNumber: string) => {
    return authService.sendOTP(phoneNumber);
  }, []);

  const verifyPhoneOTP = useCallback(async (confirmationResult: any, otp: string) => {
    return authService.verifyOTP(confirmationResult, otp);
  }, []);

  const clearPhoneRecaptcha = useCallback(() => {
    authService.clearRecaptcha();
  }, []);

  return {
    // State
    user: auth.user,
    isAuthenticated: auth.isAuthenticated,
    isGuest: auth.isGuest,
    loading: auth.loading,
    error: auth.error,
    otpSent: auth.otpSent,
    confirmationResult: auth.confirmationResult,

    // Actions
    loginEmail,
    signupEmail,
    loginGoogle,
    logout,
    updateProfile,
    addUserAddress,
    removeUserAddress,
    toggleUserFavorite,
    enableGuestMode,
    disableGuestMode,

    // Phone auth
    initPhoneAuth,
    sendPhoneOTP,
    verifyPhoneOTP,
    clearPhoneRecaptcha,
  };
};

export default useAuth;
