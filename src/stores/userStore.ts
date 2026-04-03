import type { LoginResponse } from "../services/auth-api";

export interface UserProfile {
  id: string;
  fullName: string;
  username: string;
  email: string;
  avatarURL: string;
}

let currentUser: UserProfile | null = null;
const listeners = new Set<() => void>();

export function setUser(user: LoginResponse["user"]) {
  currentUser = user;
  listeners.forEach((fn) => fn());
}

export function getUser(): UserProfile | null {
  return currentUser;
}

export function clearUser() {
  currentUser = null;
  listeners.forEach((fn) => fn());
}

export function subscribe(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
