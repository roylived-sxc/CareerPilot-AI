export interface UserProfile {
  id: string;
  name: string;
  email: string;
  initials: string;
  isGuest?: boolean;
  createdAt: string;
}

export interface StoredAccount extends UserProfile {
  passwordHash: string;
}
