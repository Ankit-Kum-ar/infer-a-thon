import Image from "next/image";
import { ReactNode } from "react";
import SocialAuthForm from "@/components/forms/SocialAuthForm";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="flex min-h-screen items-center justify-center dark:bg-[url('/images/auth-dark.png')] bg-[url('/images/auth-light.png')] bg-cover bg-center bg-no-repeat px-4 py-10">
      <section className="light-border background-light800_dark200 shadow-light100_dark100 min-w-full rounded-[10px] border px-4 py-10 shadow-md sm:min-w-[520px] sm:px-8">
        <div className="flex items-center justify-between gap-2">
          <div className="space-y-2.5">
            <h1 className="h2-bold text-dark100_light900">Join InferQuote</h1>
            <p className="paragraph-regular text-dark500_light400">
              MSME Supplier Quote Comparator &amp; Voice GRN Agent
            </p>
          </div>
          <Image
            src="/images/site-logo.svg"
            width={50}
            height={50}
            alt="InferQuote logo"
            className="object-contain"
          />
        </div>

        {children}

        <SocialAuthForm />
      </section>
    </main>
  );
}
