/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Catalog, { INITIAL_PRODUCTS } from "./components/Catalog";
import MapConfigurator from "./components/MapConfigurator";
import Sustainability from "./components/Sustainability";
import Cart from "./components/Cart";
import FavoritesDrawer from "./components/FavoritesDrawer";
import Checkout from "./components/Checkout";
import OrderSuccess from "./components/OrderSuccess";
import PaymentsPlan from "./components/PaymentsPlan";
import AdminDashboard from "./components/AdminDashboard";
import LoginModal from "./components/LoginModal";
import LoginRequiredModal from "./components/LoginRequiredModal";
import { CartItem, Order, Product } from "./types";
import { Sliders, RefreshCw, Smartphone, Star, Map, ShieldAlert, CheckCircle, Instagram } from "lucide-react";

// Initial simulated history of orders
const DEMO_ORDERS_INITIAL: Order[] = [
  {
    items: [
      {
        id: "frag_bog_1818_maderanatural",
        productId: "frag_bog",
        name: "Fragmento Bogotá (Cerros Orientales)",
        size: "18x18",
        color: "Madera natural",
        price: 159000,
        quantity: 1,
        image: "/src/assets/images/bogota_3d_frame_1781095869593.png",
      },
    ],
    shipping: {
      fullName: "Camilo Torres",
      email: "camilo.torres@gmail.com",
      phone: "3204567890",
      department: "Bogotá D.C.",
      city: "Chapinero",
      address: "Calle 72 # 5 - 12",
      notes: "Esquina junto al café, edificio de fachas de ladrillo.",
    },
    subtotal: 159000,
    shippingCost: 0,
    total: 159000,
    paymentMethod: "wompi",
    status: "processing",
    createdAt: "2026-06-08T15:20:00Z",
  },
  {
    items: [
      {
        id: "custom_4.6534_-74.0532_1818_Negro",
        productId: "custom_3d_frame",
        name: "Cuadro 3D Personalizado: Usaquén",
        size: "18x18",
        color: "Negro",
        price: 159000,
        quantity: 1,
        image: "/src/assets/images/bogota_3d_frame_1781095869593.png",
        isCustom: true,
        customDetails: {
          latitude: 4.6973,
          longitude: -74.0298,
          zoom: 14,
          address: "Usaquén, Bogotá, Colombia",
          style: "dark",
        },
      },
    ],
    shipping: {
      fullName: "Isabella Restrepo",
      email: "isa.restrepo@outlook.com",
      phone: "3159876543",
      department: "Bogotá D.C.",
      city: "Usaquén",
      address: "Carrera 7d # 120 - 45",
      notes: "Dejar con vigilante.",
    },
    subtotal: 159000,
    shippingCost: 0,
    total: 159000,
    paymentMethod: "epayco",
    status: "shipped",
    createdAt: "2026-06-09T09:45:00Z",
  },
];

export default function App() {
  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem("fragmentos_cart");
    return saved ? JSON.parse(saved) : [];
  });

  const [orders, setOrders] = useState<Order[]>(() => {
    const saved = localStorage.getItem("fragmentos_orders");
    return saved ? JSON.parse(saved) : DEMO_ORDERS_INITIAL;
  });

  const [currentView, setCurrentView] = useState<"store" | "checkout" | "success" | "payments_plan" | "admin">("store");
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [favoritesOpen, setFavoritesOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [loginRequiredOpen, setLoginRequiredOpen] = useState(false);
  
  const [likedProducts, setLikedProducts] = useState<Record<string, boolean>>(() => {
    const saved = localStorage.getItem("fragmentos_liked");
    return saved ? JSON.parse(saved) : {};
  });

  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem("fragmentos_products");
    return saved ? JSON.parse(saved) : INITIAL_PRODUCTS;
  });

  const [currentUser, setCurrentUser] = useState<{ username: string; isAdmin: boolean } | null>(() => {
    const saved = localStorage.getItem("fragmentos_user");
    return saved ? JSON.parse(saved) : null;
  });

  // Cross-component coordinates focus state
  const [focusedLocation, setFocusedLocation] = useState<{ lat: number; lng: number; zoom: number; name: string } | null>(null);

  // Save changes to localstorage
  useEffect(() => {
    localStorage.setItem("fragmentos_cart", JSON.stringify(cartItems));
  }, [cartItems]);

  useEffect(() => {
    localStorage.setItem("fragmentos_liked", JSON.stringify(likedProducts));
  }, [likedProducts]);

  useEffect(() => {
    localStorage.setItem("fragmentos_products", JSON.stringify(products));
  }, [products]);

  // Save orders to localstorage
  useEffect(() => {
    localStorage.setItem("fragmentos_orders", JSON.stringify(orders));
  }, [orders]);

  // Save user to localstorage
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem("fragmentos_user", JSON.stringify(currentUser));
    } else {
      localStorage.removeItem("fragmentos_user");
    }
  }, [currentUser]);

  // Security check: If a normal user is on an admin view, kick to store
  useEffect(() => {
    if (!currentUser?.isAdmin && (currentView === "admin" || currentView === "payments_plan")) {
      setCurrentView("store");
    }
  }, [currentUser, currentView]);

  const handleAddToCart = (newItem: CartItem) => {
    setCartItems((prev) => {
      const existingIdx = prev.findIndex((item) => item.id === newItem.id);
      if (existingIdx > -1) {
        const copy = [...prev];
        copy[existingIdx].quantity += newItem.quantity;
        return copy;
      }
      return [...prev, newItem];
    });
  };

  const handleUpdateQuantity = (id: string, delta: number) => {
    setCartItems((prev) => {
      return prev
        .map((item) => {
          if (item.id === id) {
            const nextQty = item.quantity + delta;
            return { ...item, quantity: Math.max(1, nextQty) };
          }
          return item;
        });
    });
  };

  const handleRemoveItem = (id: string) => {
    setCartItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleScrollToSection = (id: string) => {
    setCurrentView("store");
    // Ensure Leaflet triggers resize if coming back
    setTimeout(() => {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
      }
    }, 100);
  };

  const handleSelectProductInMap = (lat: number, lng: number, zoom: number, name: string) => {
    setFocusedLocation({ lat, lng, zoom, name });
    handleScrollToSection("configurador");
  };

  const handleProceedToCheckout = () => {
    setCartOpen(false);
    setCurrentView("checkout");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmitOrder = (order: Order) => {
    setOrders((prev) => [order, ...prev]);
    setPlacedOrder(order);
    setCartItems([]); // Clear cart
    setCurrentView("success");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleUpdateOrderStatus = (index: number, newStatus: "pending" | "processing" | "shipped") => {
    setOrders((prev) => {
      const copy = [...prev];
      copy[index].status = newStatus;
      return copy;
    });
  };

  const handleSeedDemoOrders = () => {
    setOrders(DEMO_ORDERS_INITIAL);
  };

  const handleClearOrders = () => {
    setOrders([]);
  };

  const handleAddProduct = (newProduct: Product) => {
    setProducts((prev) => [...prev, newProduct]);
  };

  const handleEditProduct = (updatedProduct: Product) => {
    setProducts((prev) => prev.map(p => p.id === updatedProduct.id ? updatedProduct : p));
  };

  const handleDeleteProduct = (id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
  };

  const handleToggleLike = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!currentUser) {
      setLoginRequiredOpen(true);
      return;
    }
    setLikedProducts((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const totalCartCount = cartItems.reduce((acc, it) => acc + it.quantity, 0);

  const handleLogin = (username: string, isAdmin: boolean) => {
    setCurrentUser({ username, isAdmin });
    setLoginOpen(false);
  };

  const handleLogout = () => {
    setCurrentUser(null);
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-neutral-900 font-sans antialiased selection:bg-neutral-900 selection:text-white">
      
      {/* Header navigation bar */}
      <Navbar
        currentView={currentView}
        cartCount={totalCartCount}
        onOpenCart={() => setCartOpen(true)}
        onOpenFavorites={() => {
          if (!currentUser) {
            setLoginRequiredOpen(true);
          } else {
            setFavoritesOpen(true);
          }
        }}
        onScrollToSection={handleScrollToSection}
        onOpenAdmin={() => {
          setCurrentView("admin");
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
        currentUser={currentUser}
        onLoginClick={() => setLoginOpen(true)}
        onLogout={handleLogout}
      />

      {/* Main views router */}
      {currentView === "store" && (
        <main className="w-full">
          {/* Parallax display gallery introduction */}
          <Hero
            onScrollToCatalog={() => handleScrollToSection("catalogo")}
            onScrollToConfigurator={() => handleScrollToSection("configurador")}
          />

          {/* Sizing of ready catalog models */}
          <Catalog
            onAddToCart={handleAddToCart}
            onOpenCart={() => setCartOpen(true)}
            onSelectProductInMap={handleSelectProductInMap}
            likedProducts={likedProducts}
            onToggleLike={handleToggleLike}
            products={products}
          />

          {/* Interactive OSM custom map configurator */}
          <MapConfigurator
            onAddToCart={handleAddToCart}
            onOpenCart={() => setCartOpen(true)}
            focusedLocation={focusedLocation}
          />

          {/* Bio sustainability overview */}
          <Sustainability />

          {/* Bottom brand footer */}
          <footer className="bg-neutral-950 text-neutral-400 py-16 px-4 md:px-8 border-t border-neutral-900 font-mono text-xs text-center md:text-left select-none">
            <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
              <div className="space-y-1.5 text-center md:text-left">
                <span className="font-serif font-semibold tracking-widest text-white text-base uppercase">Fragmentos</span>
                <p className="text-[10px] text-neutral-500">Mapeados en relieve físico biodegradable, ensamblados a mano en Bogotá.</p>
              </div>
              <div className="flex gap-6 uppercase tracking-wider text-[10px]">
                <button onClick={() => handleScrollToSection("catalogo")} className="hover:text-white transition-colors">Colección</button>
                <button onClick={() => handleScrollToSection("configurador")} className="hover:text-white transition-colors">Personalizador</button>
                <button onClick={() => handleScrollToSection("sostenibilidad")} className="hover:text-white transition-colors">Sostenibilidad</button>
                {currentUser?.isAdmin && (
                  <button onClick={() => setCurrentView("admin")} className="hover:text-white text-zinc-500 transition-colors">Administrador</button>
                )}
              </div>
              <span className="text-[10px] text-neutral-600 block md:inline">© 2026 Fragmentos Co. Hecho con bioplástico PLA de maíz.</span>
            </div>
          </footer>
        </main>
      )}

      {currentView === "checkout" && (
        <Checkout
          cartItems={cartItems}
          onBackToCart={() => {
            setCurrentView("store");
            setCartOpen(true);
          }}
          onSubmitOrder={handleSubmitOrder}
        />
      )}

      {currentView === "success" && placedOrder && (
        <OrderSuccess
          order={placedOrder}
          onBackToHome={() => {
            setPlacedOrder(null);
            setCurrentView("store");
          }}
        />
      )}

      {currentView === "payments_plan" && (
        <main>
          <div className="pt-20 bg-neutral-900">
            <PaymentsPlan />
          </div>
          <div className="bg-neutral-950 text-center py-10">
            <button
              onClick={() => setCurrentView("store")}
              className="text-xs font-mono tracking-widest uppercase text-neutral-400 hover:text-white underline"
            >
              ← Volver a la Tienda
            </button>
          </div>
        </main>
      )}

      {currentView === "admin" && (
        <main>
          <div className="pt-16">
            <AdminDashboard
              orders={orders}
              onUpdateOrderStatus={handleUpdateOrderStatus}
              onSelectProductInMap={handleSelectProductInMap}
              onSeedDemoOrders={handleSeedDemoOrders}
              onClearOrders={handleClearOrders}
              products={products}
              onAddProduct={handleAddProduct}
              onEditProduct={handleEditProduct}
              onDeleteProduct={handleDeleteProduct}
            />
          </div>
          <div className="bg-[#FAF8F5] text-center pb-20">
            <button
              onClick={() => setCurrentView("store")}
              className="text-xs font-mono tracking-widest uppercase text-neutral-550 hover:text-neutral-900 border border-neutral-300 py-2.5 px-6 rounded hover:bg-neutral-50"
            >
              ← Regresar al E-commerce Público
            </button>
          </div>
        </main>
      )}

      {/* Call to Action Drawers & Modals */}
      <FavoritesDrawer
        isOpen={favoritesOpen}
        onClose={() => setFavoritesOpen(false)}
        likedProducts={likedProducts}
        onToggleLike={handleToggleLike}
        products={products}
        onScrollToSection={handleScrollToSection}
      />

      {/* Cart Sliding Overlay */}
      <Cart
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        cartItems={cartItems}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onProceedToCheckout={handleProceedToCheckout}
      />

      {/* Login Authentication Modal */}
      <LoginModal
        isOpen={loginOpen}
        onClose={() => setLoginOpen(false)}
        onLogin={handleLogin}
      />

      <LoginRequiredModal
        isOpen={loginRequiredOpen}
        onClose={() => setLoginRequiredOpen(false)}
        onOpenLogin={() => setLoginOpen(true)}
      />

      {/* Global Footer */}
      <footer className="bg-white border-t border-gray-100 py-12 md:py-16">
        <div className="max-w-7xl mx-auto px-4 md:px-8 text-center flex flex-col items-center">
          <div className="mb-4">
            <span className="text-[10px] uppercase font-mono tracking-[0.4em] text-neutral-400 font-bold">
              Fragmentos de la Ciudad
            </span>
          </div>
          <p className="text-gray-500 font-sans text-xs max-w-md mx-auto mb-6">
            Obras de arte topográficas tridimensionales, elaboradas con bioplásticos.
          </p>
          <a
            href="https://www.instagram.com/fragmentos.city/"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2 p-3 bg-neutral-50 hover:bg-black hover:text-white border border-gray-100 transition-all font-mono text-[10px] uppercase tracking-widest text-black mb-10"
          >
            <Instagram className="w-4 h-4" />
            Síguenos en Instagram
          </a>
          
          <div className="text-[9px] font-mono tracking-widest text-neutral-400 uppercase">
            © {new Date().getFullYear()} Fragmentos. Todos los derechos reservados.
          </div>
        </div>
      </footer>

    </div>
  );
}
