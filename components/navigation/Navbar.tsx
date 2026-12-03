import Link from "next/link";
import { signOut } from "@/auth";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { UserRole } from "@/types/procurement";

interface NavbarProps {
  userName?: string | null;
  userEmail?: string | null;
  role: UserRole;
}

export function Navbar({ userName, userEmail, role }: NavbarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-light-700 dark:border-dark-400 background-light900_dark200">
      <div className="mx-auto flex-between max-w-7xl px-6 py-3.5">
        <div className="flex items-center gap-8">
          <Link href="/dashboard" className="flex items-center gap-2">
            <span className="flex-center h-8 w-8 rounded-lg primary-gradient text-sm font-bold text-white">
              IQ
            </span>
            <span className="h3-bold text-dark100_light900">
              Infer<span className="primary-text-gradient">Quote</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-6 body-medium md:flex">
            <Link
              href="/dashboard"
              className="text-dark100_light900 transition-colors hover:text-primary-500"
            >
              Dashboard
            </Link>
            <Link
              href="/catalog"
              className="text-light400_light500 transition-colors hover:text-primary-500"
            >
              SKU Catalog
            </Link>
            <Link
              href="/orders"
              className="text-light400_light500 transition-colors hover:text-primary-500"
            >
              Purchase Orders
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden text-right sm:block">
            <p className="small-semibold text-dark100_light900">
              {userName ?? "User"}
            </p>
            <p className="subtle-medium text-light400_light500">{userEmail}</p>
          </div>
          <Badge
            variant={role === "OWNER" ? "default" : "secondary"}
            className={
              role === "OWNER"
                ? "bg-emerald-600 text-white hover:bg-emerald-600"
                : "bg-amber-500/15 text-amber-700 dark:text-amber-300"
            }
          >
            {role}
          </Badge>
          <form
            action={async () => {
              "use server";
              await signOut({ redirectTo: "/sign-in" });
            }}
          >
            <Button type="submit" variant="outline" size="sm" className="no-focus">
              Sign Out
            </Button>
          </form>
        </div>
      </div>
    </header>
  );
}
