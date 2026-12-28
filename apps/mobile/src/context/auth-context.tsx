import { deleteToken, getToken, saveToken } from "@/lib/auth";
import { api } from "@/lib/axios";
import { User } from "@food-delivery/types";
import { createContext, useContext, useEffect, useState } from "react";

interface RegisterData {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  role: string;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<{
    user: User | null;
    isLoading: boolean;
  }>({
    user: null,
    isLoading: false,
  });

  useEffect(() => {
    checkExistingSession();
  }, []);

  async function checkExistingSession() {
    try {
      setState((prev) => ({
        ...prev,
        isLoading: true,
      }));
      const token = await getToken();
      if (token) {
        const res = await api.get("/auth/me");
        setState((prev) => ({
          ...prev,
          user: res.data,
        }));
      }
    } catch (error) {
      await deleteToken();
    } finally {
      setState((prev) => ({
        ...prev,
        isLoading: false,
      }));
    }
  }
  async function login(email: string, password: string) {
    const res = await api.post("/auth/login", { email, password });
    await saveToken(res.data.token);
    setState((prev) => ({
      ...prev,
      user: res.data.user,
    }));
  }

  async function register(data: RegisterData) {
    const res = await api.post("/auth/register", data);
    console.log("res", res);
    if (res?.data?.token) {
      await saveToken(res.data.token);
      setState((prev) => ({
        ...prev,
        user: res.data.user,
      }));
    }
  }

  async function logout() {
    await deleteToken();
    setState((prev) => ({
      ...prev,
      user: null,
    }));
  }
  return (
    <AuthContext.Provider
      value={{
        user: state?.user,
        isLoading: state?.isLoading,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
};
