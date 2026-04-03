import { useSyncExternalStore } from "react";
import { getUser, subscribe, type UserProfile } from "../stores/userStore";

export function useUser(): UserProfile | null {
  return useSyncExternalStore(subscribe, getUser);
}
