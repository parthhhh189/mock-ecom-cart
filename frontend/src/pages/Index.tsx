import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { ProductCard } from '@/components/ProductCard';
import { CartSidebar } from '@/components/CartSidebar';
import { CheckoutForm } from '@/components/CheckoutForm';
import { ReceiptModal } from '@/components/ReceiptModal';
import { CartProvider, useCart } from '@/context/CartContext';
import { products } from '@/data/products';
import { ShoppingCart } from 'lucide-react';

const StoreContent = () => {
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [receiptOpen, setReceiptOpen] = useState(false);
  const [orderData, setOrderData] = useState<{ name: string; email: string; total: number } | null>(null);
  const { getTotalItems, clearCart } = useCart();

  const handleCheckout = () => {
    setCheckoutOpen(true);
  };

  const handleOrderSuccess = (data: { name: string; email: string; total: number }) => {
    setOrderData(data);
    setCheckoutOpen(false);
    setReceiptOpen(true);
    clearCart();
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
      <header className="border-b bg-background/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            Ecom-Store
          </h1>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCartOpen(true)}
            className="relative"
          >
            <ShoppingCart className="h-4 w-4 mr-2" />
            Cart
            {getTotalItems() > 0 && (
              <span className="absolute -top-2 -right-2 h-5 w-5 rounded-full bg-gradient-to-r from-primary to-accent text-white text-xs flex items-center justify-center">
                {getTotalItems()}
              </span>
            )}
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <h2 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            Premium Clothing Products
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Discover our curated collection of premium clothing products, crafted with the finest materials and designed for style and comfort.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </main>

      <CartSidebar
        open={cartOpen}
        onOpenChange={setCartOpen}
        onCheckout={handleCheckout}
      />
      <CheckoutForm
        open={checkoutOpen}
        onOpenChange={setCheckoutOpen}
        onSuccess={handleOrderSuccess}
      />
      <ReceiptModal
        open={receiptOpen}
        onOpenChange={setReceiptOpen}
        orderData={orderData}
      />
    </div>
  );
};

const Index = () => {
  return (
    <CartProvider>
      <StoreContent />
    </CartProvider>
  );
};

export default Index;
