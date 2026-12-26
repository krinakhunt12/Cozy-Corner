import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "About us" };

export default function AboutPage() {
  return (
    <article className="mx-auto max-w-2xl space-y-4 leading-7">
      <h1 className="text-3xl font-semibold">About Cozy Corner</h1>
      <p>A home does not have to be furnished all at once. We start with one corner: somewhere to sit, somewhere to put your cup and a warm light to read by.</p>
      <p>Browse sofas, chairs, tables, beds, storage and lighting, or put a corner together and watch the total as you go.</p>
      <Link href="/corner" className="btn inline-block">Build your corner</Link>
    </article>
  );
}
