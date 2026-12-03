import { Suspense } from "react";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { Navbar } from "@/components/navigation/Navbar";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { UserRole } from "@/types/procurement";

async function DashboardContent() {
  const session = await auth();
  if (!session?.user) {
    redirect("/sign-in");
  }

  const role = (session.user as { role?: UserRole }).role ?? "CLERK";

  return (
    <>
      <Navbar
        userName={session.user.name}
        userEmail={session.user.email}
        role={role}
      />
      <main className="mx-auto max-w-7xl p-6 space-y-6">
        <div className="flex-between">
          <div>
            <h1 className="h1-bold text-dark100_light900">
              Procurement &amp; AP Console
            </h1>
            <p className="paragraph-regular text-light400_light500">
              Active RFQ: 100 Bags UltraTech 50kg Cement • Budget Cap: ₹38,500
            </p>
          </div>
          <Badge className="bg-primary-100 text-primary-500 hover:bg-primary-100">
            Phase 2 Ready
          </Badge>
        </div>

        <Card className="card-wrapper border border-light-700 dark:border-dark-400">
          <CardHeader>
            <CardTitle className="h3-semibold text-dark100_light900">
              Session Active
            </CardTitle>
            <CardDescription className="paragraph-regular text-light400_light500">
              Authenticated as{" "}
              <span className="font-semibold text-dark100_light900">
                {session.user.name}
              </span>{" "}
              ({role}). Ready for Phase 3 (SIE Pipeline) &amp; Phase 4 (Rule Engine).
            </CardDescription>
          </CardHeader>
          <CardContent className="body-regular text-dark500_light700">
            Use the top navigation to inspect the SKU Catalog or Purchase Orders ledger.
          </CardContent>
        </Card>
      </main>
    </>
  );
}

export default function DashboardPage() {
  return (
    <div className="min-h-screen background-light850_dark100">
      <Suspense
        fallback={
          <div className="p-8 text-center body-regular text-light400_light500">
            Loading console...
          </div>
        }
      >
        <DashboardContent />
      </Suspense>
    </div>
  );
}
