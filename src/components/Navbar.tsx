"use client";

import Link from "next/link";

export default function Navbar() {
  return (
    <nav className="relative z-50 w-[92vw] mx-auto flex items-center justify-between py-8">
      <Link href="/" className="mono text-white text-xs tracking-[0.4em] font-bold">
        MOVIETASTE
      </Link>
    </nav>
  );
}
