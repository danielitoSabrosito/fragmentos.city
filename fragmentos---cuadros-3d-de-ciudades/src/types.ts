/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Product {
  id: string;
  name: string;
  description: string;
  basePrice: number;
  image: string;
  stock: number;
  details: {
    lat: number;
    lng: number;
    zoom: number;
  };
}

export type FrameSize = "10x10" | "18x18";
export type FrameColor = "Madera natural" | "Negro" | "Blanco";

export interface CartItem {
  id: string; // Unique ID for cart item (productID_size_color or customID)
  productId: string;
  name: string;
  size: FrameSize;
  color: FrameColor;
  price: number;
  quantity: number;
  image: string;
  // If custom city:
  isCustom?: boolean;
  customDetails?: {
    latitude: number;
    longitude: number;
    zoom: number;
    address: string;
    style: "light" | "dark";
  };
}

export interface ShippingInfo {
  fullName: string;
  email: string;
  phone: string;
  department: string;
  city: string;
  address: string;
  notes?: string;
}

export interface Order {
  id?: string;
  items: CartItem[];
  shipping: ShippingInfo;
  subtotal: number;
  shippingCost: number;
  total: number;
  paymentMethod: "wompi" | "epayco" | "contraentrega";
  status: "pending" | "paid" | "processing" | "shipped";
  createdAt: string;
}
