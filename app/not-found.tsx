import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-svh max-w-xl flex-col justify-center px-5">
      <p className="text-sm text-primary">Indigo</p>
      <h1 className="mt-4 text-4xl tracking-tight">This page is not on the site.</h1>
      <p className="mt-4 text-lg text-foreground/75">
        The work, the agency, and the project form are on the home page.
      </p>
      <div className="mt-8 flex gap-6 text-sm">
        <Link href="/en" className="underline underline-offset-4">
          English
        </Link>
        <Link href="/my" className="underline underline-offset-4">
          မြန်မာ
        </Link>
      </div>
    </main>
  );
}
