import AsyncStorage from "@react-native-async-storage/async-storage";
import { StoredAccount, UserProfile } from "./types";

const ACTIVE_USER_KEY = "careerpilot:active_user";
const ACCOUNTS_KEY = "careerpilot:registered_accounts";

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "CP";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

// Simple deterministic hash for local client-side demo storage
function simpleHash(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash * 31 + str.charCodeAt(i)) >>> 0;
  }
  return hash.toString(16);
}

export async function getActiveUser(): Promise<UserProfile | null> {
  try {
    const raw = await AsyncStorage.getItem(ACTIVE_USER_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as UserProfile;
  } catch {
    return null;
  }
}

export async function setActiveUser(user: UserProfile | null): Promise<void> {
  if (user) {
    await AsyncStorage.setItem(ACTIVE_USER_KEY, JSON.stringify(user));
  } else {
    await AsyncStorage.removeItem(ACTIVE_USER_KEY);
  }
}

async function getStoredAccounts(): Promise<StoredAccount[]> {
  try {
    const raw = await AsyncStorage.getItem(ACCOUNTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    throw new Error(
      "Saved accounts could not be read. Check device storage and try again.",
    );
  }
}

async function saveStoredAccounts(accounts: StoredAccount[]): Promise<void> {
  await AsyncStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
}

export async function signup(
  name: string,
  email: string,
  password: string,
): Promise<{ ok: true; user: UserProfile } | { ok: false; error: string }> {
  const cleanName = name.trim();
  const cleanEmail = email.trim().toLowerCase();

  if (!cleanName) {
    return { ok: false, error: "Please enter your full name." };
  }
  if (!cleanEmail || !cleanEmail.includes("@") || !cleanEmail.includes(".")) {
    return { ok: false, error: "Please enter a valid email address." };
  }
  if (password.length < 6) {
    return { ok: false, error: "Password must be at least 6 characters long." };
  }

  const accounts = await getStoredAccounts();
  const exists = accounts.some((a) => a.email === cleanEmail);
  if (exists) {
    return {
      ok: false,
      error: "An account with this email already exists. Please log in instead.",
    };
  }

  const newUser: StoredAccount = {
    id: `user_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    name: cleanName,
    email: cleanEmail,
    initials: getInitials(cleanName),
    isGuest: false,
    createdAt: new Date().toISOString(),
    passwordHash: simpleHash(password),
  };

  accounts.push(newUser);
  await saveStoredAccounts(accounts);

  const profile: UserProfile = {
    id: newUser.id,
    name: newUser.name,
    email: newUser.email,
    initials: newUser.initials,
    isGuest: false,
    createdAt: newUser.createdAt,
  };

  await setActiveUser(profile);
  return { ok: true, user: profile };
}

export async function login(
  email: string,
  password: string,
): Promise<{ ok: true; user: UserProfile } | { ok: false; error: string }> {
  const cleanEmail = email.trim().toLowerCase();

  if (!cleanEmail) {
    return { ok: false, error: "Please enter your email address." };
  }
  if (!password) {
    return { ok: false, error: "Please enter your password." };
  }

  // Pre-configured demo account fallback
  if (
    cleanEmail === "alex.morgan@careerpilot.ai" &&
    (password === "password" ||
      password === "demo123" ||
      password === "password123")
  ) {
    const demoUser = await loginAsDemo();
    return { ok: true, user: demoUser };
  }

  const accounts = await getStoredAccounts();
  const account = accounts.find((a) => a.email === cleanEmail);

  if (!account) {
    return {
      ok: false,
      error: "No account found with this email. Please check spelling or create an account.",
    };
  }

  if (account.passwordHash !== simpleHash(password)) {
    return { ok: false, error: "Incorrect password. Please try again." };
  }

  const profile: UserProfile = {
    id: account.id,
    name: account.name,
    email: account.email,
    initials: account.initials,
    isGuest: false,
    createdAt: account.createdAt,
  };

  await setActiveUser(profile);
  return { ok: true, user: profile };
}

export async function loginAsDemo(): Promise<UserProfile> {
  const demo: UserProfile = {
    id: "demo_user_alex_morgan",
    name: "Alex Morgan",
    email: "alex.morgan@careerpilot.ai",
    initials: "AM",
    isGuest: false,
    createdAt: "2026-01-15T09:00:00.000Z",
  };
  await setActiveUser(demo);
  return demo;
}

export async function loginAsGuest(): Promise<UserProfile> {
  const guest: UserProfile = {
    id: `guest_${Date.now()}`,
    name: "Guest Explorer",
    email: "guest@careerpilot.local",
    initials: "GE",
    isGuest: true,
    createdAt: new Date().toISOString(),
  };
  await setActiveUser(guest);
  return guest;
}

export async function logout(): Promise<void> {
  await setActiveUser(null);
}
