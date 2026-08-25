"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { mockUser } from "@/data/user";
import type { UserAddress, Order } from "@/types";
import { api, ApiError, type AuthUser, setToken, getToken } from "@/lib/api";

interface UserSettings {
  smsNotifications: boolean;
  emailNotifications: boolean;
}

interface WalletTransaction {
  id: string;
  type: "deposit" | "purchase";
  amount: number;
  date: string;
  description: string;
}

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  date: string;
  read: boolean;
}

interface UserProfile {
  name: string;
  email: string;
  phone: string;
}

interface UserContextValue {
  profile: UserProfile;
  addresses: UserAddress[];
  orders: Order[];
  walletBalance: number;
  transactions: WalletTransaction[];
  settings: UserSettings;
  notifications: NotificationItem[];
  updateProfile: (data: Partial<UserProfile>) => void;
  addAddress: (address: Omit<UserAddress, "id">) => void;
  updateAddress: (id: string, data: Partial<UserAddress>) => void;
  deleteAddress: (id: string) => void;
  setDefaultAddress: (id: string) => void;
  topUpWallet: (amount: number) => void;
  updateSettings: (data: Partial<UserSettings>) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  authReady: boolean;
  isAuthenticated: boolean;
  isAdmin: boolean;
  authUser: AuthUser | null;
  requestOtp: (phone: string) => Promise<{ isNewUser: boolean; phone: string }>;
  verifyOtp: (phone: string, code: string) => Promise<AuthUser>;
  logout: () => void;
}

const UserContext = createContext<UserContextValue | null>(null);
const STORAGE_KEY = "medical-aria-user";

const emptyProfile: UserProfile = { name: "", email: "", phone: "" };

const defaultNotifications: NotificationItem[] = [
  {
    id: "1",
    title: "سفارش شما ارسال شد",
    message: "سفارش ORD-1403-002 با موفقیت ارسال شد.",
    date: "۱۴۰۳/۰۹/۱۵",
    read: false,
  },
  {
    id: "2",
    title: "تخفیف ویژه",
    message: "تا ۲۰٪ تخفیف روی فشارسنج‌ها!",
    date: "۱۴۰۳/۰۹/۱۰",
    read: true,
  },
  {
    id: "3",
    title: "تحویل سفارش",
    message: "سفارش ORD-1403-001 تحویل داده شد.",
    date: "۱۴۰۳/۰۸/۲۸",
    read: true,
  },
];

const defaultTransactions: WalletTransaction[] = [
  {
    id: "t1",
    type: "deposit",
    amount: 500000,
    date: "2025-12-01",
    description: "شارژ کیف پول",
  },
  {
    id: "t2",
    type: "purchase",
    amount: 250000,
    date: "2025-11-20",
    description: "پرداخت سفارش ORD-1403-001",
  },
];

interface StoredUserState {
  profile: UserProfile;
  addresses: UserAddress[];
  walletBalance: number;
  transactions: WalletTransaction[];
  settings: UserSettings;
  notifications: NotificationItem[];
}

function loadState(): StoredUserState {
  if (typeof window === "undefined") {
    return {
      profile: emptyProfile,
      addresses: [],
      walletBalance: 0,
      transactions: [],
      settings: { smsNotifications: true, emailNotifications: false },
      notifications: [],
    };
  }
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) return JSON.parse(stored) as StoredUserState;
  } catch {
    /* ignore */
  }
  return {
    profile: emptyProfile,
    addresses: mockUser.addresses,
    walletBalance: mockUser.walletBalance,
    transactions: defaultTransactions,
    settings: { smsNotifications: true, emailNotifications: false },
    notifications: defaultNotifications,
  };
}

export function UserProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [profile, setProfile] = useState<UserProfile>(emptyProfile);
  const [addresses, setAddresses] = useState<UserAddress[]>([]);
  const [walletBalance, setWalletBalance] = useState(0);
  const [transactions, setTransactions] = useState<WalletTransaction[]>([]);
  const [settings, setSettings] = useState<UserSettings>({
    smsNotifications: true,
    emailNotifications: false,
  });
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  const applyAuthUser = useCallback((user: AuthUser | null) => {
    setAuthUser(user);
    if (user) {
      setProfile({
        name: user.name || "کاربر",
        email: user.email ?? "",
        phone: user.phone,
      });
    } else {
      setProfile(emptyProfile);
    }
  }, []);

  useEffect(() => {
    const state = loadState();
    setAddresses(state.addresses);
    setWalletBalance(state.walletBalance);
    setTransactions(state.transactions);
    setSettings(state.settings);
    setNotifications(state.notifications);
    setHydrated(true);

    const token = getToken();
    if (!token) {
      setAuthReady(true);
      return;
    }

    void api<AuthUser>("/auth/me")
      .then((user) => applyAuthUser(user))
      .catch(() => {
        setToken(null);
        applyAuthUser(null);
      })
      .finally(() => setAuthReady(true));
  }, [applyAuthUser]);

  useEffect(() => {
    if (!hydrated) return;
    const state: StoredUserState = {
      profile,
      addresses,
      walletBalance,
      transactions,
      settings,
      notifications,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [profile, addresses, walletBalance, transactions, settings, notifications, hydrated]);

  const requestOtp = useCallback(async (phone: string) => {
    return api<{ isNewUser: boolean; phone: string }>("/auth/request-otp", {
      method: "POST",
      body: { phone },
      auth: false,
    });
  }, []);

  const verifyOtp = useCallback(
    async (phone: string, code: string) => {
      const result = await api<{
        accessToken: string;
        isNewUser: boolean;
        user: AuthUser;
      }>("/auth/verify-otp", {
        method: "POST",
        body: { phone, code },
        auth: false,
      });
      setToken(result.accessToken);
      applyAuthUser(result.user);
      return result.user;
    },
    [applyAuthUser]
  );

  const logout = useCallback(() => {
    setToken(null);
    applyAuthUser(null);
  }, [applyAuthUser]);

  const updateProfile = useCallback((data: Partial<UserProfile>) => {
    setProfile((prev) => ({ ...prev, ...data }));
    const token = getToken();
    if (!token) return;
    void api<AuthUser>("/auth/me", {
      method: "PATCH",
      body: {
        name: data.name,
        email: data.email || undefined,
      },
    })
      .then((user) => applyAuthUser(user))
      .catch(() => undefined);
  }, [applyAuthUser]);

  const addAddress = useCallback((address: Omit<UserAddress, "id">) => {
    setAddresses((prev) => {
      const id = String(Date.now());
      const newAddress = { ...address, id };
      if (address.isDefault) {
        return [...prev.map((a) => ({ ...a, isDefault: false })), newAddress];
      }
      return [...prev, newAddress];
    });
  }, []);

  const updateAddress = useCallback((id: string, data: Partial<UserAddress>) => {
    setAddresses((prev) =>
      prev.map((a) => {
        if (a.id !== id) {
          return data.isDefault ? { ...a, isDefault: false } : a;
        }
        return { ...a, ...data };
      })
    );
  }, []);

  const deleteAddress = useCallback((id: string) => {
    setAddresses((prev) => prev.filter((a) => a.id !== id));
  }, []);

  const setDefaultAddress = useCallback((id: string) => {
    setAddresses((prev) =>
      prev.map((a) => ({ ...a, isDefault: a.id === id }))
    );
  }, []);

  const topUpWallet = useCallback((amount: number) => {
    setWalletBalance((prev) => prev + amount);
    setTransactions((prev) => [
      {
        id: String(Date.now()),
        type: "deposit",
        amount,
        date: new Date().toISOString().split("T")[0],
        description: "شارژ کیف پول",
      },
      ...prev,
    ]);
  }, []);

  const updateSettings = useCallback((data: Partial<UserSettings>) => {
    setSettings((prev) => ({ ...prev, ...data }));
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const value = useMemo(
    () => ({
      profile,
      addresses,
      orders: mockUser.orders,
      walletBalance,
      transactions,
      settings,
      notifications,
      updateProfile,
      addAddress,
      updateAddress,
      deleteAddress,
      setDefaultAddress,
      topUpWallet,
      updateSettings,
      markNotificationRead,
      markAllNotificationsRead,
      authReady,
      isAuthenticated: Boolean(authUser),
      isAdmin:
        authUser?.role === "ADMIN" ||
        authUser?.role === "SUPPORT" ||
        authUser?.role === "ACCOUNTANT",
      authUser,
      requestOtp,
      verifyOtp,
      logout,
    }),
    [
      profile,
      addresses,
      walletBalance,
      transactions,
      settings,
      notifications,
      updateProfile,
      addAddress,
      updateAddress,
      deleteAddress,
      setDefaultAddress,
      topUpWallet,
      updateSettings,
      markNotificationRead,
      markAllNotificationsRead,
      authReady,
      authUser,
      requestOtp,
      verifyOtp,
      logout,
    ]
  );

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
}

export function useUser() {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error("useUser must be used within UserProvider");
  return ctx;
}

export function apiErrorMessage(error: unknown) {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error) return error.message;
  return "خطای غیرمنتظره";
}
