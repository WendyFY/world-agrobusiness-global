export interface CartItem {
  productId: string
  name: string
  category: string
  price: number | null
  priceLabel: string | null
  quantity: number
  image: string
  imageAlt: string
}

export interface AppliedPromo {
  code: string
  discountType: string
  discountValue: number
}

export interface CartState {
  items: CartItem[]
  totalItems: number
  totalAmount: number
  discountAmount: number
  finalAmount: number
}

export interface CartContextType {
  cart: CartState
  appliedPromo: AppliedPromo | null
  addToCart: (item: Omit<CartItem, 'quantity'>) => void
  removeFromCart: (productId: string) => void
  updateQuantity: (productId: string, quantity: number) => void
  clearCart: () => void
  applyPromo: (promo: AppliedPromo | null) => void
  isOpen: boolean
  setIsOpen: (open: boolean) => void
  generateWhatsAppMessage: (whatsappNumber: string, reference?: string | null) => string
}
