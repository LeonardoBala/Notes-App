import type { AppProps } from 'next/app'
import '../styles/globals.css'
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { useRouter } from 'next/router'

export default function App({ Component, pageProps }: AppProps) {

  // Data fetching
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState<any>(null);

  useEffect(() => {
    const getSession = async () => {
      const { data } = await supabase.auth.getSession();
      setSession(data.session);
      setLoading(false);
      if (!data.session && router.pathname !== "/login" && router.pathname !== "/signup") {
        router.push("/login");
      }
    };

    getSession();

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (!session && router.pathname !== "/login" && router.pathname !== "/signup") {
        router.push("/login");
      } else if (session && (router.pathname === "/login" || router.pathname === "/signup")) {
        router.push("/");
      }
    });

    return () => {
      listener.subscription.unsubscribe();
    };
  }, [router]);

  if (loading) return <div>Loading...</div>;

  return <Component {...pageProps}/>;

}
