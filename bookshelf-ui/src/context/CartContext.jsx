import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { cartService } from "../api/services";
import { useAuth } from "./AuthContext";
import { ROLES } from "../utils/constants";

const CartContext = createContext(null);

export function CartProvider({ children }) {

    const { isAuthenticated, role } = useAuth();

    const [cartCount, setCartCount] = useState(0);

    const refreshCart = useCallback(async () => {

        if (!isAuthenticated || role !== ROLES.BUYER) {
            setCartCount(0);
            return;
        }

        try {

            const cart = await cartService.get();

            const count = cart.items?.length || 0;

            setCartCount(count);

        } catch {

            setCartCount(0);

        }

    }, [isAuthenticated, role]);

    useEffect(() => {

        refreshCart();

    }, [refreshCart]);

    const clearCart = () => {

        setCartCount(0);

    };

    return (

        <CartContext.Provider
            value={{
                cartCount,
                refreshCart,
                clearCart
            }}
        >

            {children}

        </CartContext.Provider>

    );

}

export function useCart() {

    const context = useContext(CartContext);

    if (!context) {

        throw new Error("useCart must be used inside CartProvider");

    }

    return context;

}