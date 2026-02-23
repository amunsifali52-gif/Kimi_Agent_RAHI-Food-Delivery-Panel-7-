import { httpsCallable } from 'firebase/functions';
import { functions, trackEvent } from '@/firebase/config';
import type { PaymentMethod } from '@/types';

interface PaymentResult {
  success: boolean;
  transactionId?: string;
  message?: string;
  redirectUrl?: string;
}

class PaymentService {
  // Process payment based on method
  async processPayment(
    orderId: string,
    amount: number,
    method: PaymentMethod,
    metadata?: Record<string, any>
  ): Promise<PaymentResult> {
    try {
      trackEvent('initiate_payment', {
        order_id: orderId,
        amount,
        method,
      });

      switch (method) {
        case 'cod':
          return this.processCOD(orderId, amount);
        
        case 'jazzcash':
          return this.processJazzCash(orderId, amount, metadata);
        
        case 'easypaisa':
          return this.processEasypaisa(orderId, amount, metadata);
        
        case 'card':
          return this.processCard(orderId, amount, metadata);
        
        default:
          throw new Error('Unsupported payment method');
      }
    } catch (error: any) {
      console.error('Payment processing error:', error);
      return {
        success: false,
        message: error.message,
      };
    }
  }

  // Cash on Delivery
  private async processCOD(orderId: string, _amount: number): Promise<PaymentResult> {
    // COD doesn't require immediate payment processing
    // Just confirm the order
    return {
      success: true,
      transactionId: `COD-${orderId}`,
      message: 'Cash on Delivery confirmed',
    };
  }

  // JazzCash Payment
  private async processJazzCash(
    orderId: string,
    amount: number,
    metadata?: Record<string, any>
  ): Promise<PaymentResult> {
    try {
      const initiateJazzCash = httpsCallable(functions, 'initiateJazzCashPayment');
      const result = await initiateJazzCash({
        orderId,
        amount,
        customerPhone: metadata?.customerPhone,
        customerEmail: metadata?.customerEmail,
        returnUrl: `${window.location.origin}/payment/callback`,
      });

      const data = result.data as any;

      if (data.success && data.paymentUrl) {
        // Redirect to JazzCash payment page
        window.location.href = data.paymentUrl;
        return {
          success: true,
          redirectUrl: data.paymentUrl,
        };
      }

      return {
        success: false,
        message: data.message || 'JazzCash payment initiation failed',
      };
    } catch (error: any) {
      console.error('JazzCash error:', error);
      return {
        success: false,
        message: error.message,
      };
    }
  }

  // Easypaisa Payment
  private async processEasypaisa(
    orderId: string,
    amount: number,
    metadata?: Record<string, any>
  ): Promise<PaymentResult> {
    try {
      const initiateEasypaisa = httpsCallable(functions, 'initiateEasypaisaPayment');
      const result = await initiateEasypaisa({
        orderId,
        amount,
        customerPhone: metadata?.customerPhone,
        customerEmail: metadata?.customerEmail,
        returnUrl: `${window.location.origin}/payment/callback`,
      });

      const data = result.data as any;

      if (data.success && data.paymentUrl) {
        window.location.href = data.paymentUrl;
        return {
          success: true,
          redirectUrl: data.paymentUrl,
        };
      }

      return {
        success: false,
        message: data.message || 'Easypaisa payment initiation failed',
      };
    } catch (error: any) {
      console.error('Easypaisa error:', error);
      return {
        success: false,
        message: error.message,
      };
    }
  }

  // Card Payment (Stripe/PayFast)
  private async processCard(
    orderId: string,
    amount: number,
    metadata?: Record<string, any>
  ): Promise<PaymentResult> {
    try {
      const initiateCard = httpsCallable(functions, 'initiateCardPayment');
      const result = await initiateCard({
        orderId,
        amount,
        customerEmail: metadata?.customerEmail,
        customerName: metadata?.customerName,
        returnUrl: `${window.location.origin}/payment/callback`,
      });

      const data = result.data as any;

      if (data.success && data.clientSecret) {
        // Return client secret for Stripe Elements
        return {
          success: true,
          transactionId: data.clientSecret,
          message: 'Card payment initiated',
        };
      }

      return {
        success: false,
        message: data.message || 'Card payment initiation failed',
      };
    } catch (error: any) {
      console.error('Card payment error:', error);
      return {
        success: false,
        message: error.message,
      };
    }
  }

  // Verify payment status
  async verifyPayment(orderId: string, transactionId: string): Promise<PaymentResult> {
    try {
      const verifyPayment = httpsCallable(functions, 'verifyPayment');
      const result = await verifyPayment({
        orderId,
        transactionId,
      });

      const data = result.data as PaymentResult;
      return data;
    } catch (error: any) {
      console.error('Payment verification error:', error);
      return {
        success: false,
        message: error.message,
      };
    }
  }

  // Refund payment
  async refundPayment(
    orderId: string,
    transactionId: string,
    amount: number,
    reason?: string
  ): Promise<PaymentResult> {
    try {
      const refundPayment = httpsCallable(functions, 'refundPayment');
      const result = await refundPayment({
        orderId,
        transactionId,
        amount,
        reason,
      });

      const data = result.data as PaymentResult;
      
      trackEvent('refund_payment', {
        order_id: orderId,
        amount,
        reason,
      });

      return data;
    } catch (error: any) {
      console.error('Refund error:', error);
      return {
        success: false,
        message: error.message,
      };
    }
  }

  // Calculate delivery fee based on distance
  async calculateDeliveryFee(
    restaurantLat: number,
    restaurantLng: number,
    deliveryLat: number,
    deliveryLng: number
  ): Promise<{ fee: number; distance: number; duration: number }> {
    try {
      const calculateFee = httpsCallable(functions, 'calculateDeliveryFee');
      const result = await calculateFee({
        origin: { lat: restaurantLat, lng: restaurantLng },
        destination: { lat: deliveryLat, lng: deliveryLng },
      });

      return result.data as { fee: number; distance: number; duration: number };
    } catch (error: any) {
      console.error('Delivery fee calculation error:', error);
      // Return default fee
      return { fee: 50, distance: 0, duration: 0 };
    }
  }
}

export const paymentService = new PaymentService();
export default paymentService;
