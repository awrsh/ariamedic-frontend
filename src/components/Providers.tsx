"use client";

import { CartProvider } from "@/context/CartContext";
import { FavoritesProvider } from "@/context/FavoritesContext";
import { CompareProvider } from "@/context/CompareContext";
import { ToastProvider } from "@/context/ToastContext";
import { SiteSettingsProvider } from "@/context/SiteSettingsContext";
import { UserProvider } from "@/context/UserContext";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <UserProvider>
      <SiteSettingsProvider>
        <CartProvider>
          <FavoritesProvider>
            <CompareProvider>
              <ToastProvider>{children}</ToastProvider>
            </CompareProvider>
          </FavoritesProvider>
        </CartProvider>
      </SiteSettingsProvider>
    </UserProvider>
  );
}
