/// lib/analytics/types.ts
export type CheckoutStep = 1 | 2 | 3;

export type CheckoutEvent = 
  | 'Checkout Started'
  | 'Checkout Step Viewed'
  | 'Checkout Step Completed'
  | 'Checkout Abandoned'
  | 'Purchase Completed'
  | 'Form Field Interacted'
  | 'Form Error'
  | 'Button Clicked'
  | 'Payment Method Selected'
  | 'Popup Closed';

export interface EventProperties {
  // Product info
  product?: string;
  price?: number;
  currency?: string;
  product_category?: string;
  
  // Step info
  step?: number;
  from_step?: number;
  abandoned_at_step?: number;
  total_steps?: number;
  
  // Timing
  time_spent_seconds?: number;
  total_time_seconds?: number;
  timestamp?: string;
  
  // Form fields
  field_name?: string;
  error_type?: string;
  
  // Buttons
  button_name?: string;
  
  // Abandon reasons
  reason?: string;
  
  // Payment
  payment_method?: string;
  order_value?: number;
  
  // Custom
  [key: string]: string | number | boolean | undefined;
}

export interface CheckoutSessionData {
  startTime?: number;
  currentStep?: CheckoutStep;
  productData?: {
    product: string;
    price: number;
    category?: string;
  };
}