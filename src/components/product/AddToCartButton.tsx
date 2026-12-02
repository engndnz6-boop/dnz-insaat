"use client";

import { useState } from "react";
import { Check, ShoppingBag } from "lucide-react";
import type { Product } from "@/lib/types";
import { useCart } from "@/lib/cart-context";

export function AddToCartButton({ product }: { product: Product }) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);

  const handleClick = () => {
    addItem(product, Math.max(1, product.minOrder || 1));
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1800);
  };

  const soldOut = !product.inStock || product.stock === 0;
  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={soldOut}
      className="btn-primary flex-1"
    >
      {added ? (
        <>
          <Check className="h-4 w-4" />
          Sepete Eklendi
        </>
      ) : (
        <>
          <ShoppingBag className="h-4 w-4" />
          {soldOut
            ? "Stokta yok"
            : product.minOrder && product.minOrder > 1
              ? `Sepete Ekle (min. ${product.minOrder})`
              : "Sepete Ekle"}
        </>
      )}
    </button>
  );
}
