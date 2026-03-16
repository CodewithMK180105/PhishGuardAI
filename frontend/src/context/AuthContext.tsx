"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { API_BASE } from "@/lib/constants";

interface AuthContextType {
  token: string | null;
  userEmail: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (token: string, email: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      const storedToken = localStorage.getItem("token");
      const storedEmail = localStorage.getItem("user_email");
      
      if (storedToken && storedEmail) {
        try {
          // Verify token with backend
          const response = await fetch(`${API_BASE}/verify-token`, {
            headers: {
              "Authorization": `Bearer ${storedToken}`
            }
          });
          
          if (response.ok) {
            setToken(storedToken);
            setUserEmail(storedEmail);
          } else {
            // Token invalid or expired
            localStorage.removeItem("token");
            localStorage.removeItem("user_email");
          }
        } catch (error) {
          console.error("Auth verification failed", error);
        }
      }
      setIsLoading(false);
    };

    checkAuth();
  }, []);

  const login = (newToken: string, email: string) => {
    localStorage.setItem("token", newToken);
    localStorage.setItem("user_email", email);
    setToken(newToken);
    setUserEmail(email);
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user_email");
    setToken(null);
    setUserEmail(null);
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        userEmail,
        isAuthenticated: !!token,
        isLoading,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuthContext() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuthContext must be used within an AuthProvider");
  }
  return context;
}
