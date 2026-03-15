import { track } from '@vercel/analytics';
import type { EventProperties, CheckoutSessionData, CheckoutStep } from './types';

class AnalyticsTracker {
  private sessionData: CheckoutSessionData = {};

  // ============================================
  // SESSION MANAGEMENT
  // ============================================
  
  initCheckoutSession(productData: { product: string; price: number; category?: string }) {
    this.sessionData = {
      startTime: Date.now(),
      currentStep: 1,
      productData
    };
  }

  private getTimeSpent(): number {
    return this.sessionData.startTime 
      ? Math.floor((Date.now() - this.sessionData.startTime) / 1000)
      : 0;
  }

  // Filtrera bort undefined värden
  private cleanProperties(properties: EventProperties): Record<string, string | number | boolean> {
    const cleaned: Record<string, string | number | boolean> = {};
    
    Object.entries(properties).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        cleaned[key] = value;
      }
    });
    
    return cleaned;
  }

 private sendEvent(eventName: string, properties?: EventProperties) {
    const baseProperties: EventProperties = {
      timestamp: new Date().toISOString(),
      ...properties
    };

    const cleanedProperties = this.cleanProperties(baseProperties);
    
    track(eventName, cleanedProperties);
    
    // Dev logging - endast om aktiverat i .env
    if (process.env.NEXT_PUBLIC_ENABLE_ANALYTICS_LOGS === 'true') {
      console.log('📊 Analytics Event:', eventName, cleanedProperties);
    }
  }

  // ============================================
  // CHECKOUT EVENTS
  // ============================================

  checkoutStarted(product: string, price: number, category?: string) {
    this.initCheckoutSession({ product, price, category });
    
    this.sendEvent('Checkout Started', {
      product,
      price,
      currency: 'SEK',
      product_category: category
    });
  }

  checkoutStepViewed(step: CheckoutStep) {
    this.sessionData.currentStep = step;
    
    this.sendEvent('Checkout Step Viewed', {
      step,
      time_spent_seconds: this.getTimeSpent(),
      product: this.sessionData.productData?.product
    });
  }

  checkoutStepCompleted(step: CheckoutStep, additionalData?: EventProperties) {
    this.sendEvent('Checkout Step Completed', {
      step,
      time_spent_seconds: this.getTimeSpent(),
      product: this.sessionData.productData?.product,
      ...additionalData
    });
  }

  checkoutAbandoned(reason?: string) {
    const step = this.sessionData.currentStep || 1;
    
    this.sendEvent('Checkout Abandoned', {
      abandoned_at_step: step,
      total_steps: 3,
      reason: reason || 'unknown',
      time_spent_seconds: this.getTimeSpent(),
      product: this.sessionData.productData?.product,
      price: this.sessionData.productData?.price
    });

    // Reset session
    this.sessionData = {};
  }

  checkoutCompleted(orderData: { 
    product: string;
    price: number;
    paymentMethod: string;
    orderId?: string;
  }) {
    this.sendEvent('Purchase Completed', {
      product: orderData.product,
      order_value: orderData.price,
      payment_method: orderData.paymentMethod,
      total_time_seconds: this.getTimeSpent(),
      order_id: orderData.orderId
    });

    // Reset session
    this.sessionData = {};
  }

  // ============================================
  // FORM EVENTS
  // ============================================

  formFieldInteracted(fieldName: string, step: CheckoutStep) {
    this.sendEvent('Form Field Interacted', {
      field_name: fieldName,
      step,
      product: this.sessionData.productData?.product
    });
  }

  formFieldBlurred(fieldName: string, step: CheckoutStep, hasValue: boolean) {
    this.sendEvent('Form Field Blurred', {
      field_name: fieldName,
      step,
      has_value: hasValue,
      product: this.sessionData.productData?.product
    });
  }

  formError(fieldName: string, errorType: string, step: CheckoutStep) {
    this.sendEvent('Form Error', {
      field_name: fieldName,
      error_type: errorType,
      step,
      product: this.sessionData.productData?.product
    });
  }

  // ============================================
  // BUTTON EVENTS
  // ============================================

  buttonClicked(buttonName: string, step: CheckoutStep, additionalData?: EventProperties) {
    this.sendEvent('Button Clicked', {
      button_name: buttonName,
      step,
      product: this.sessionData.productData?.product,
      ...additionalData
    });
  }

  // ============================================
  // PAYMENT EVENTS
  // ============================================

  paymentMethodSelected(method: string, step: CheckoutStep) {
    this.sendEvent('Payment Method Selected', {
      payment_method: method,
      step,
      product: this.sessionData.productData?.product
    });
  }

  // ============================================
  // POPUP EVENTS
  // ============================================

  popupClosed(reason: 'user_action' | 'escape_key' | 'outside_click' | 'back_button') {
    const step = this.sessionData.currentStep || 1;
    
    this.sendEvent('Popup Closed', {
      reason,
      step,
      time_spent_seconds: this.getTimeSpent(),
      product: this.sessionData.productData?.product
    });
  }
}

// Singleton instance - använd denna överallt
export const analytics = new AnalyticsTracker();