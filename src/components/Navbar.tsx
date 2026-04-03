"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import type { User } from "@supabase/supabase-js";

export default function Navbar() {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUser(data.user));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });
    return () => subscription.unsubscribe();
  }, []);

  async function handleLogout() {
    await supabase.auth.signOut();
    setUser(null);
  }

  return (
    <nav className="relative z-50 w-[92vw] mx-auto flex items-center justify-between py-8">
      {/* Brand */}
      <Link href="/" className="mono text-white text-xs tracking-[0.4em] font-bold">
        MOVIETASTE
      </Link>

      {/* Right side */}
      <div className="flex items-center gap-2">
        {user && (
          <Link
            href="/history"
            className="mono text-[10px] text-white/50 hover:text-white/80 transition-colors px-4 py-2 border border-white/10 rounded-lg bg-white/5"
          >
            MY HISTORY
          </Link>
        )}
        {user ? (
          <button
            onClick={handleLogout}
            className="mono text-[10px] text-white/50 hover:text-white/80 transition-colors px-4 py-2 border border-white/10 rounded-lg bg-white/5"
          >
            LOGOUT
          </button>
        ) : (
          <Link
            href="/login"
            className="silver-btn text-[10px] px-5 py-2 rounded-xl"
          >
            LOGIN
          </Link>
        )}
      </div>
    </nav>
  );
}
