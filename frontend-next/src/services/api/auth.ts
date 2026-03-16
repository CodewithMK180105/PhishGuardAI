import { api } from "@/lib/api";

export const AuthService = {
  login: (data: { email: string; password: string; captcha_token?: string }) =>
    api.post("/login", data),
  
  signup: (data: { email: string; password: string; captcha_token?: string }) =>
    api.post("/signup", data),
};
