import { clearStoredAuth, getStoredAuth, setStoredAuth } from "./auth-store";
import { login, signUp } from "./api";
import type { LoginFormValues, SignupFormValues } from "@/lib/validation/auth";

export function useAuth() {
  return {
    auth: getStoredAuth(),
    signUp: async (values: SignupFormValues) => {
      const result = await signUp(values);
      setStoredAuth(result);
      return result;
    },
    login: async (values: LoginFormValues) => {
      const result = await login(values);
      setStoredAuth(result);
      return result;
    },
    logout: () => {
      clearStoredAuth();
    },
  };
}
