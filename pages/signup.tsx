import { useState } from "react";
import { useRouter } from "next/router";
import { supabase } from "../lib/supabaseClient";
import Link from "next/link";

export default function SignupPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [fullName, setFullName] = useState("");
    const [error, setError] = useState("");
    const router = useRouter();

    const handleSignup = async (e: React.FormEvent) => {
        e.preventDefault();

        // Gonna create a new user in supabase auth
        const { data, error: SignupError } = await supabase.auth.signUp({
            email,
            password,
        });

        if (SignupError) {
            setError(SignupError.message);
            return;
        }

        // Insert extra data into users table
        const user = data.user;
        if (user) {
          const { error: insertError } = await supabase.from("users").insert([
            {
              id: user.id,
              email: user.email,
              full_name: fullName,
            },
          ]);
    
          if (insertError) {
            setError(insertError.message);
            return;
          }
        }
    
        router.push("/");
      };       

      return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50">
          <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-md">
            <h1 className="text-2xl font-bold text-center mb-6">Create Account</h1>
            <form onSubmit={handleSignup} className="flex flex-col gap-4">
              <input
                type="text"
                placeholder="Full Name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="border border-slate-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                required
              />
              <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="border border-slate-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                required
              />
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="border border-slate-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                required
              />
              {error && <p className="text-red-500 text-sm">{error}</p>}
              <button 
                type="submit"
                className="bg-green-600 text-white p-3 rounded-lg hover:bg-green-700 transition-colors font-medium"
              >
                Sign Up
              </button>
            </form>
            
            {/* Login Link */}
            <div className="mt-6 text-center">
              <p className="text-slate-600 text-sm">
                Already have an account?{" "}
                <Link 
                  href="/login" 
                  className="text-green-600 hover:text-green-700 font-medium transition-colors"
                >
                  Log in here
                </Link>
              </p>
            </div>
          </div>
        </div>
      );
    }