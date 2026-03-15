// app/admin/components/InactivityLogout.tsx
'use client';

import { useEffect, useRef } from 'react';
import { signOut } from 'next-auth/react';
import { useRouter } from 'next/navigation';

export default function InactivityLogout({ timeoutMinutes = 10 }: { timeoutMinutes?: number }) {
  const router = useRouter();
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const TIMEOUT_MS = timeoutMinutes * 60 * 1000;

    const resetTimer = () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      
      timeoutRef.current = setTimeout(async () => {
        console.log('🔒 Auto-logout: Inaktivitet');
        await signOut({ redirect: false });
        router.push('/login');
      }, TIMEOUT_MS);
    };

    resetTimer();

    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart', 'click'];
    events.forEach(event => document.addEventListener(event, resetTimer));

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      events.forEach(event => document.removeEventListener(event, resetTimer));
    };
  }, [router, timeoutMinutes]);

  return null; // Renderar ingenting
}