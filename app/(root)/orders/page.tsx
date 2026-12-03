import { Suspense } from "react";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { Navbar } from "@/components/navigation/Navbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { UserRole } from "@/types/procurement";

async function OrdersContent() {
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
        <div>
          <h1 className="h1-bold text-dark100_light900">Purchase Orders Ledger</h1>
          <p className="paragraph-regular text-light400_light500">
            Immutable record of human-approved Purchase Orders and GRN payouts.
          </p>
        </div>

        <Card className="card-wrapper border border-light-700 dark:border-dark-400">
          <CardHeader>
            <CardTitle className="h3-semibold text-dark100_light900">
              Approved Orders
            </CardTitle>
          </CardHeader>
          <CardContent className="body-regular text-light400_light500">
            No Purchase Orders approved yet. Once Karthik (OWNER) approves a quote on the Dashboard, it will appear here.
          </CardContent>
        </Card>
      </main>
    </>
  );
}

export default function OrdersPage() {
  return (
    <div className="min-h-screen background-light850_dark100">
      <Suspense
        fallback={
          <div className="p-8 text-center body-regular text-light400_light500">
            Loading orders...
          </div>
        }
      >
        <OrdersContent />
      </Suspense>
    </div>
  );
}
