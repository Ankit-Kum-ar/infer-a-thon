"use client";

import { useState } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function SignUpPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSignUp(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Failed to create account.");
        return;
      }

      const loginRes = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (loginRes?.error) {
        router.push("/sign-in");
      } else {
        router.push("/dashboard");
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSignUp} className="mt-8 space-y-5">
      <div className="space-y-2">
        <label className="paragraph-medium text-dark400_light700">
          Full Name
        </label>
        <Input
          type="text"
          required
          minLength={2}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Ramesh Kumar"
          className="paragraph-regular background-light900_dark300 light-border-2 text-dark300_light700 no-focus min-h-12 rounded-1.5 border"
        />
      </div>

      <div className="space-y-2">
        <label className="paragraph-medium text-dark400_light700">
          Email Address
        </label>
        <Input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="ramesh@delhiwholesale.in"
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
          minLength={6}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Minimum 6 characters"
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
        {loading ? "Creating Account..." : "Sign Up"}
      </Button>

      <p className="paragraph-regular text-dark400_light700">
        Already have an account?{" "}
        <Link
          href="/sign-in"
          className="paragraph-semibold primary-text-gradient"
        >
          Sign in
        </Link>
      </p>
    </form>
  );
}
