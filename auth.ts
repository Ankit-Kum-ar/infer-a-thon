import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import bcrypt from "bcryptjs";
import { dbConnect } from "@/lib/mongoose";
import User from "@/database/user.model";
import type { UserRole } from "@/types/procurement";

const DEMO_USERS: Record<
  string,
  { id: string; name: string; email: string; role: UserRole }
> = {
  "karthik@delhiwholesale.in": {
    id: "demo-owner-karthik",
    name: "Karthik Sharma",
    email: "karthik@delhiwholesale.in",
    role: "OWNER",
  },
  "ramesh@delhiwholesale.in": {
    id: "demo-clerk-ramesh",
    name: "Ramesh Kumar",
    email: "ramesh@delhiwholesale.in",
    role: "CLERK",
  },
};

export const { handlers, signIn, signOut, auth } = NextAuth({
  trustHost: true,
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/sign-in",
  },
  providers: [
    Google({
      clientId: process.env.AUTH_GOOGLE_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET,
    }),
    Credentials({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        const email = String(credentials.email).toLowerCase().trim();
        const password = String(credentials.password);
        const conn = await dbConnect();

        if (!conn) {
          const demo = DEMO_USERS[email];
          if (demo && password === "Password123!") {
            return demo;
          }
          return null;
        }

        let user = await User.findOne({ email });

        if (!user && DEMO_USERS[email]) {
          const demo = DEMO_USERS[email];
          const passwordHash = await bcrypt.hash("Password123!", 12);
          user = await User.create({
            name: demo.name,
            email: demo.email,
            passwordHash,
            role: demo.role,
          });
        }

        if (!user || !user.passwordHash) {
          return null;
        }

        const isValid = await bcrypt.compare(password, user.passwordHash);
        if (!isValid) {
          return null;
        }

        return {
          id: String(user._id),
          name: user.name,
          email: user.email,
          role: user.role as UserRole,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = (user as { role?: UserRole }).role ?? "CLERK";
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as { role?: UserRole }).role =
          (token.role as UserRole) ?? "CLERK";
      }
      return session;
    },
  },
});
