"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import Logo from "@/components/Logo";

export default function LoginPage() {
  const router = useRouter();
  const { login, register } = useAuth();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);

  const isRegister = mode === "register";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsSending(true);
    try {
      if (isRegister) await register(username.trim(), password);
      else await login(username.trim(), password);
      router.push("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setIsSending(false);
    }
  }

  function switchMode() {
    setMode(isRegister ? "login" : "register");
    setError(null);
  }

  return (
    <main className="max-w-sm mx-auto px-4 py-12">
            <div className="mb-6">
        <Logo size={56} showName={false} />
      </div>
      <h1 className="text-3xl font-extrabold mb-2">
        {isRegister ? "Join today." : "Happening now"}
      </h1>
      <p className="text-gray-500 mb-8">
        {isRegister ? "Create your account." : "Sign in to your account."}
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="text"
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          autoComplete="username"
          className="w-full p-3 border border-gray-300 rounded-md focus:outline-sky-500"
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete={isRegister ? "new-password" : "current-password"}
          className="w-full p-3 border border-gray-300 rounded-md focus:outline-sky-500"
        />
        {isRegister && <p className="text-xs text-gray-500">At least 8 characters.</p>}
        {error && <p className="text-red-600 text-sm">{error}</p>}

        <button
          type="submit"
          disabled={isSending || !username.trim() || !password}
          className="w-full bg-black text-white font-bold py-3 rounded-full hover:bg-gray-800 disabled:opacity-50"
        >
          {isSending ? "Please wait..." : isRegister ? "Create account" : "Log in"}
        </button>
      </form>

      <p className="mt-6 text-gray-500">
        {isRegister ? "Already have an account?" : "Don't have an account?"}{" "}
        <button type="button" onClick={switchMode} className="text-sky-500 hover:underline">
          {isRegister ? "Log in" : "Sign up"}
        </button>
      </p>
    </main>
  );
}