import { NextResponse } from "next/server";
import type { NextRequest } from "next/request";

export function middleware(request: NextRequest) {
  // Since we use localStorage for tokens, we can't fully check auth on the server
  // This middleware is a placeholder for cookie-based auth or basic routing logic
  // Real auth check is done in the AuthContext and useEffect guards in pages
  
  const token = request.cookies.get("token")?.value;
  const { pathname } = request.nextUrl;

  // Root redirect is handled by app/page.tsx
  if (pathname === "/") return NextResponse.next();

  return NextResponse.next();
}

export const config = {
  matcher: ["/scanner", "/analytics", "/deepfake"],
};
