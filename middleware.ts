import { auth } from "@/auth";

export default auth((req) => {
  const { nextUrl } = req;
  const isLoggedIn = !!req.auth;

  const publicPaths = ["/", "/login", "/signup"];
  const isPublicPath = publicPaths.includes(nextUrl.pathname);
  const isAuthApi = nextUrl.pathname.startsWith("/api/auth");

  if (isAuthApi) {
    return;
  }

  if (!isLoggedIn && !isPublicPath) {
    return Response.redirect(new URL("/login", nextUrl));
  }

  return;
});

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
