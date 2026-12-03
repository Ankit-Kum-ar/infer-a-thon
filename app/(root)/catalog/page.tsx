import { Suspense } from "react";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { Navbar } from "@/components/navigation/Navbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { SKU_CATALOG } from "@/constants/skuCatalog";
import type { UserRole } from "@/types/procurement";

async function CatalogContent() {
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
            <h1 className="h1-bold text-dark100_light900">SKU Master Catalog</h1>
            <p className="paragraph-regular text-light400_light500">
              Canonical SKUs, Indian wholesale unit weights, and budget ceilings.
            </p>
          </div>
          <Badge variant="outline">
            {role === "OWNER" ? "Edit Enabled (OWNER)" : "Read-Only (CLERK)"}
          </Badge>
        </div>

        <Card className="card-wrapper border border-light-700 dark:border-dark-400">
          <CardHeader>
            <CardTitle className="h3-semibold text-dark100_light900">
              Registered SKUs ({SKU_CATALOG.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>SKU Code</TableHead>
                  <TableHead>Canonical Name</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Base Unit</TableHead>
                  <TableHead>Budget Cap</TableHead>
                  <TableHead>Aliases</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {SKU_CATALOG.map((sku) => (
                  <TableRow key={sku.skuCode}>
                    <TableCell className="font-mono text-xs text-primary-500">
                      {sku.skuCode}
                    </TableCell>
                    <TableCell className="body-medium text-dark100_light900">
                      {sku.canonicalName}
                    </TableCell>
                    <TableCell>{sku.category}</TableCell>
                    <TableCell>
                      {sku.baseUnit} ({sku.unitWeightKg} kg)
                    </TableCell>
                    <TableCell className="font-semibold">
                      ₹{sku.defaultBudgetCap.toLocaleString("en-IN")}
                    </TableCell>
                    <TableCell className="subtle-medium text-light400_light500">
                      {sku.aliases.join(", ")}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </main>
    </>
  );
}

export default function CatalogPage() {
  return (
    <div className="min-h-screen background-light850_dark100">
      <Suspense
        fallback={
          <div className="p-8 text-center body-regular text-light400_light500">
            Loading catalog...
          </div>
        }
      >
        <CatalogContent />
      </Suspense>
    </div>
  );
}
