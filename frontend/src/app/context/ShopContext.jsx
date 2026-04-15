"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import axios from "axios";

export const ShopContext = createContext(null);

const CART_KEY = "cartItems";
const WISHLIST_KEY = "wishlist";
const COUPON_KEY = "appliedCoupon";

const safeParseJSON = (value, fallback) => {
  try {
    if (!value) return fallback;
    return JSON.parse(value);
  } catch {
    return fallback;
  }
};

const cloneJSON = (obj) => JSON.parse(JSON.stringify(obj));

const getProductId = (product) => product?._id ?? product?.id;

const getProductImage = (product) =>
  product?.thumbImg ?? product?.image ?? product?.thumbnail ?? "";

/**
 * Normalizes product -> sizes array of:
 * { size: string, actualprice: number, discountedprice: number }
 */
const getNormalizedSizes = (product) => {
  // Case 1: already matches your cart context shape
  if (Array.isArray(product?.sizes) && product.sizes.length > 0) {
    return product.sizes
      .map((s) => ({
        size: String(s?.size ?? s?.pack ?? "Default"),
        actualprice: Number(s?.actualprice ?? s?.actualPrice ?? s?.price ?? 0),
        discountedprice: Number(
          s?.discountedprice ?? s?.discountedPrice ?? s?.discountPrice ?? s?.discount ?? 0
        ),
      }))
      .filter((s) => s.size);
  }

  // Case 2: variable products (based on how BestSeller formats sizes)
  if (Array.isArray(product?.variant) && product.variant.length > 0) {
    return product.variant
      .map((v) => ({
        size: String(v?.pack ?? v?.size ?? product?.pack ?? "Default"),
        actualprice: Number(v?.price ?? v?.actualprice ?? 0),
        discountedprice: Number(v?.discountPrice ?? v?.discountedPrice ?? 0),
      }))
      .filter((s) => s.size);
  }

  // Case 3: simple product without sizes
  const actualprice = Number(
    product?.actualprice ?? product?.actualPrice ?? product?.price ?? 0
  );
  const discountedprice = Number(
    product?.discountedprice ??
      product?.discountedPrice ??
      product?.discountPrice ??
      0
  );
  return [
    {
      size: String(product?.pack ?? "Default"),
      actualprice,
      discountedprice,
    },
  ];
};

const normalizePrice = (entry) =>
  Number(entry?.discountedprice ?? entry?.actualprice ?? 0) || 0;

export const useShopContext = () => {
  const ctx = useContext(ShopContext);
  if (!ctx) throw new Error("useShopContext must be used inside ShopContextProvider");
  return ctx;
};

const ShopContextProvider = ({ children }) => {
  const router = useRouter();

  // Sidebar UI state (local only, no backend)
  const [isCartSidebarOpen, setCartSidebarOpen] = useState(false);
  const [isWishlistSidebarOpen, setWishlistSidebarOpen] = useState(false);
  const [isProfileSidebarOpen, setProfileSidebarOpen] = useState(false);

  const [cartItems, setCartItems] = useState(() => {
    if (typeof window === "undefined") return {};
    const savedCart = window.localStorage.getItem(CART_KEY);
    return safeParseJSON(savedCart, {});
  });

  useEffect(() => {
    window.localStorage.setItem(CART_KEY, JSON.stringify(cartItems));
  }, [cartItems]);

  const [wishlist, setWishlist] = useState(() => {
    if (typeof window === "undefined") return [];
    const storedWishlist = window.localStorage.getItem(WISHLIST_KEY);
    return safeParseJSON(storedWishlist, []);
  });

  useEffect(() => {
    window.localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
  }, [wishlist]);

  const currency = "₹";
  const delivery_fee = 0; // keeping same field name as your old context

  const getCartCount = useCallback(() => {
    return Object.values(cartItems).reduce((total, item) => {
      const sizes = item?.sizes ?? {};
      return (
        total +
        Object.values(sizes).reduce(
          (sum, sizeDetails) => sum + Number(sizeDetails?.quantity ?? 0),
          0
        )
      );
    }, 0);
  }, [cartItems]);

  const getCartAmount = useCallback(() => {
    return Object.values(cartItems).reduce((totalAmount, item) => {
      const sizes = item?.sizes ?? {};
      return (
        totalAmount +
        Object.values(sizes).reduce((sum, sizeDetails) => {
          const unitPrice = normalizePrice(sizeDetails);
          return sum + unitPrice * Number(sizeDetails?.quantity ?? 0);
        }, 0)
      );
    }, 0);
  }, [cartItems]);

  const getDeliveryFee = useCallback(() => {
    const cartSubtotal = getCartAmount();
    return cartSubtotal < 500 ? 0 : 0;                 // delivery fee is 0 for now and can be changed later
  }, [getCartAmount]);

  // Coupons
  const [activeCoupons, setActiveCoupons] = useState([]);
  const [couponListLoading, setCouponListLoading] = useState(false);
  const [couponApplyLoading, setCouponApplyLoading] = useState(false);

  const [appliedCoupon, setAppliedCoupon] = useState(() => {
    if (typeof window === "undefined") return null;
    const saved = window.localStorage.getItem(COUPON_KEY);
    return safeParseJSON(saved, null);
  });

  const [couponDiscount, setCouponDiscount] = useState(0);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (appliedCoupon) {
      window.localStorage.setItem(COUPON_KEY, JSON.stringify(appliedCoupon));
    } else {
      window.localStorage.removeItem(COUPON_KEY);
    }
  }, [appliedCoupon]);

  const fetchActiveCoupons = useCallback(async () => {
    try {
      setCouponListLoading(true);
      const { data } = await axios.get(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/coupon/active`
      );
      setActiveCoupons(data?.coupons || []);
    } catch {
      setActiveCoupons([]);
    } finally {
      setCouponListLoading(false);
    }
  }, []);

  const removeCoupon = useCallback(() => {
    setAppliedCoupon(null);
    setCouponDiscount(0);
  }, []);

  const applyCouponCode = useCallback(
    async (couponCode, totalAmount) => {
      try {
        setCouponApplyLoading(true);
        const { data } = await axios.post(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/coupon/apply`,
          { couponCode, totalAmount }
        );

        if (!data?.success) {
          return { success: false, message: data?.message || "Failed to apply coupon" };
        }

        setAppliedCoupon(data?.coupon || { couponCode: couponCode?.toUpperCase?.() || couponCode });
        setCouponDiscount(Number(data?.discount || 0));
        return { success: true, discount: Number(data?.discount || 0), newTotalAmount: Number(data?.newTotalAmount || 0) };
      } catch (error) {
        return {
          success: false,
          message: error?.response?.data?.message || "Failed to apply coupon",
        };
      } finally {
        setCouponApplyLoading(false);
      }
    },
    []
  );

  // If cart subtotal changes, keep coupon discount in sync (or drop if invalid)
  useEffect(() => {
    const subtotal = getCartAmount();
    if (!appliedCoupon?.couponCode) {
      if (couponDiscount !== 0) setCouponDiscount(0);
      return;
    }
    if (!subtotal || subtotal <= 0) {
      removeCoupon();
      return;
    }

    // Re-validate with backend to respect minPurchase, expiry, max caps, etc.
    // Debounce not necessary here; cart changes during checkout are rare.
    (async () => {
      const res = await applyCouponCode(appliedCoupon.couponCode, subtotal);
      if (!res.success) {
        removeCoupon();
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cartItems]);

  const getCartAmountAfterCoupon = useCallback(() => {
    const subtotal = getCartAmount();
    return Math.max(0, subtotal - Number(couponDiscount || 0));
  }, [getCartAmount, couponDiscount]);

  const addToWishlist = useCallback((product) => {
    const id = getProductId(product);
    if (!id) return;

    setWishlist((prev) => {
      const alreadyInWishlist = prev.some(
        (item) => getProductId(item) === id
      );
      if (alreadyInWishlist) return prev;
      return [...prev, { ...product }];
    });
  }, []);

  const removeFromWishlist = useCallback((productId) => {
    setWishlist((prev) =>
      prev.filter((item) => getProductId(item) !== productId)
    );
  }, []);

  const getWishlistCount = useCallback(() => wishlist.length, [wishlist]);

  const addToCart = useCallback((product, sizeKey = null, quantity = 1) => {
    const productId = getProductId(product);
    if (!productId) return;

    const sizes = getNormalizedSizes(product);
    if (!sizes.length) return;

    const chosenSize =
      sizeKey ?? sizes[0]?.size ?? "Default";

    const chosen = sizes.find((s) => s.size === chosenSize) ?? sizes[0];

    const cartData = cloneJSON(cartItems);

    if (!cartData[productId]) {
      cartData[productId] = {
        name: product?.name ?? "",
        image: getProductImage(product),
        sizes: {},
      };
    }

    if (!cartData[productId].sizes[chosen.size]) {
      cartData[productId].sizes[chosen.size] = {
        quantity: 0,
        discountedprice: chosen.discountedprice,
        actualprice: chosen.actualprice,
      };
    }

    const qtyToAdd = Math.max(1, Number(quantity) || 1);
    cartData[productId].sizes[chosen.size].quantity += qtyToAdd;
    setCartItems(cartData);
  }, [cartItems]);

  const updateQuantity = useCallback(
    (productId, sizeKey, quantity) => {
      const cartData = cloneJSON(cartItems);
      const line = cartData?.[productId];
      if (!line) return;

      if (quantity === 0) {
        delete cartData[productId].sizes[sizeKey];
        if (Object.keys(cartData[productId].sizes).length === 0) {
          delete cartData[productId];
        }
      } else {
        if (!cartData[productId].sizes[sizeKey]) {
          cartData[productId].sizes[sizeKey] = {
            quantity: 0,
            discountedprice: 0,
            actualprice: 0,
          };
        }
        cartData[productId].sizes[sizeKey].quantity = quantity;
      }

      setCartItems(cartData);
    },
    [cartItems]
  );

  const openCartSidebar = useCallback(() => {
    setWishlistSidebarOpen(false);
    setProfileSidebarOpen(false);
    setCartSidebarOpen(true);
  }, []);

  const openWishlistSidebar = useCallback(() => {
    setCartSidebarOpen(false);
    setProfileSidebarOpen(false);
    setWishlistSidebarOpen(true);
  }, []);

  const openProfileSidebar = useCallback(() => {
    setCartSidebarOpen(false);
    setWishlistSidebarOpen(false);
    setProfileSidebarOpen(true);
  }, []);

  const closeCartSidebar = useCallback(() => {
    setCartSidebarOpen(false);
  }, []);

  const closeWishlistSidebar = useCallback(() => {
    setWishlistSidebarOpen(false);
  }, []);

  const closeProfileSidebar = useCallback(() => {
    setProfileSidebarOpen(false);
  }, []);

  // Admin: update fulfillment status
  const updateOrderStatusAdmin = useCallback(async (orderMongoId, status) => {
    const token = localStorage.getItem("adminToken");
    const { data } = await axios.patch(
      `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/order/${encodeURIComponent(
        orderMongoId,
      )}/status`,
      { status },
      { headers: { Authorization: `Bearer ${token}` } },
    );
    return data;
  }, []);

  const value = useMemo(
    () => ({
      cartItems,
      setCartItems,
      wishlist,
      setWishlist,

      currency,
      delivery_fee,

      activeCoupons,
      couponListLoading,
      couponApplyLoading,
      appliedCoupon,
      couponDiscount,
      fetchActiveCoupons,
      applyCouponCode,
      removeCoupon,
      getCartAmountAfterCoupon,

      isCartSidebarOpen,
      isWishlistSidebarOpen,
      isProfileSidebarOpen,
      openCartSidebar,
      openWishlistSidebar,
      openProfileSidebar,
      closeCartSidebar,
      closeWishlistSidebar,
      closeProfileSidebar,

      addToCart,
      addToWishlist,
      removeFromWishlist,
      updateQuantity,

      getCartCount,
      getCartAmount,
      getDeliveryFee,
      getWishlistCount,

      updateOrderStatusAdmin,

      // Convenience for navigation in case you want to redirect after cart/wishlist actions
      navigate: (href) => router.push(href),
    }),
    [
      activeCoupons,
      addToCart,
      addToWishlist,
      applyCouponCode,
      appliedCoupon,
      cartItems,
      couponApplyLoading,
      couponDiscount,
      couponListLoading,
      delivery_fee,
      closeCartSidebar,
      closeWishlistSidebar,
      getCartAmount,
      getCartAmountAfterCoupon,
      getCartCount,
      getDeliveryFee,
      getWishlistCount,
      isCartSidebarOpen,
      isProfileSidebarOpen,
      isWishlistSidebarOpen,
      updateOrderStatusAdmin,
      fetchActiveCoupons,
      openCartSidebar,
      openProfileSidebar,
      openWishlistSidebar,
      removeFromWishlist,
      removeCoupon,
      router,
      updateQuantity,
      wishlist,
    ]
  );

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
};

export default ShopContextProvider;

