"use client";

import { useState } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function SignInPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleLogin(loginEmail: string, loginPassword: string) {
    setError(null);
    setLoading(true);
    try {
      const res = await signIn("credentials", {
        email: loginEmail,
        password: loginPassword,
        redirect: false,
      });

      if (res?.error) {
        setError("Invalid email or password.");
      } else {
        router.push("/dashboard");
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mt-8 space-y-6">
      <div className="space-y-2.5">
        <Button
          type="button"
          disabled={loading}
          onClick={() =>
            handleLogin("karthik@delhiwholesale.in", "Password123!")
          }
          className="w-full min-h-11 primary-gradient text-white paragraph-semibold no-focus"
        >
          1-Click Demo: Karthik Sharma (OWNER)
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={loading}
          onClick={() => handleLogin("ramesh@delhiwholesale.in", "Password123!")}
          className="w-full min-h-11 no-focus"
        >
          1-Click Demo: Ramesh Kumar (CLERK)
        </Button>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleLogin(email, password);
        }}
        className="space-y-5"
      >
        <div className="space-y-2">
          <label className="paragraph-medium text-dark400_light700">
            Email Address
          </label>
          <Input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="karthik@delhiwholesale.in"
            className="paragraph-regular background-light900_dark300 light-border-2 text-dark300_light700 no-focus min-h-12 rounded-1.5 border"
          />
        </div>

        <div className="space-y-2">
          <label className="paragraph-medium text-dark400_light700">
            Password
          </label>
          <Input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password123!"
            className="paragraph-regular background-light900_dark300 light-border-2 text-dark300_light700 no-focus min-h-12 rounded-1.5 border"
          />
        </div>

        {error && (
          <p className="rounded-md bg-destructive/10 p-2.5 small-medium text-destructive">
            {error}
          </p>
        )}

        <Button
          type="submit"
          disabled={loading}
          className="primary-gradient paragraph-medium min-h-12 w-full rounded-2 px-4 py-3 text-light-900 no-focus"
        >
          {loading ? "Signing In..." : "Sign In"}
        </Button>

        <p className="paragraph-regular text-dark400_light700">
          Don&apos;t have an account?{" "}
          <Link
            href="/sign-up"
            className="paragraph-semibold primary-text-gradient"
          >
            Sign up
          </Link>
        </p>
      </form>
    </div>
  );
}
