import { useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "./ui/card";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { Label } from "./ui/label";
import {
  Heart,
  Lock,
  User,
  Eye,
  EyeOff,
  LogIn,
} from "lucide-react";

interface LoginProps {
  onLogin: (user: any) => void;
}

export function Login({ onLogin }: LoginProps) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch(
        "http://localhost/clinic/auth.php",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username, password }),
        },
      );

      const data = await response.json();

      if (data.success) {
        onLogin(data.user);
      } else {
        setError(data.error || "Login failed");
      }
    } catch (err) {
      setError(
        "Cannot connect to server. Make sure XAMPP is running.",
      );
    } finally {
      setLoading(false);
    }
  };

  const quickLogin = (user: string, pass: string) => {
    setUsername(user);
    setPassword(pass);
    setError("");
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-blue-50 via-white to-cyan-50">
      <div className="absolute inset-0 bg-grid-slate-100 [mask-image:linear-gradient(0deg,white,rgba(255,255,255,0.6))] -z-10"></div>

      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl mb-4 shadow-lg shadow-blue-500/30">
            <Heart className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl mb-2 bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">
            HealthCare Portal
          </h1>
          <p className="text-slate-600">
            Clinic Management System
          </p>
        </div>

        <Card className="shadow-xl border-0 backdrop-blur-sm bg-white/80">
          <CardHeader className="space-y-1 pb-4">
            <CardTitle className="text-2xl text-center">
              Welcome Back
            </CardTitle>
            <p className="text-center text-slate-600">
              Sign in to your account
            </p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="username">Username</Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <Input
                    id="username"
                    type="text"
                    value={username}
                    onChange={(e) =>
                      setUsername(e.target.value)
                    }
                    className="pl-10 h-11 border-slate-200 focus:border-blue-500 focus:ring-blue-500"
                    placeholder="Enter your username"
                    required
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) =>
                      setPassword(e.target.value)
                    }
                    className="pl-10 pr-10 h-11 border-slate-200 focus:border-blue-500 focus:ring-blue-500"
                    placeholder="Enter your password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setShowPassword(!showPassword)
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                    tabIndex={-1}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>
              {error && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-red-600 text-sm">
                    {error}
                  </p>
                </div>
              )}
              <Button
                type="submit"
                className="w-full h-11 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 shadow-lg shadow-blue-500/30 transition-all"
                disabled={loading}
              >
                {loading ? "Signing in..." : "Sign In"}
              </Button>
            </form>

            <div className="mt-6 p-4 bg-gradient-to-br from-slate-50 to-blue-50 rounded-lg border border-slate-200">
              <p className="text-sm text-slate-700 mb-3">
                Quick Login - Demo Accounts:
              </p>
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() =>
                    quickLogin("admin", "password")
                  }
                  className="w-full flex items-center justify-between p-3 bg-white hover:bg-gradient-to-r hover:from-purple-500 hover:to-pink-500 hover:text-white rounded-lg border border-slate-200 hover:border-purple-300 transition-all group shadow-sm hover:shadow-md"
                >
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-500 group-hover:bg-white/20 rounded-lg flex items-center justify-center transition-all">
                      <User className="w-4 h-4 text-white" />
                    </div>
                    <div className="text-left">
                      <p className="text-sm group-hover:text-white transition-colors">
                        Admin Portal
                      </p>
                      <p className="text-xs text-slate-500 group-hover:text-purple-100 transition-colors">
                        Full system access
                      </p>
                    </div>
                  </div>
                  <LogIn className="w-4 h-4 text-slate-400 group-hover:text-white transition-colors" />
                </button>

                <button
                  type="button"
                  onClick={() =>
                    quickLogin("doctor1", "password")
                  }
                  className="w-full flex items-center justify-between p-3 bg-white hover:bg-gradient-to-r hover:from-blue-500 hover:to-cyan-500 hover:text-white rounded-lg border border-slate-200 hover:border-blue-300 transition-all group shadow-sm hover:shadow-md"
                >
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-cyan-500 group-hover:bg-white/20 rounded-lg flex items-center justify-center transition-all">
                      <Heart className="w-4 h-4 text-white" />
                    </div>
                    <div className="text-left">
                      <p className="text-sm group-hover:text-white transition-colors">
                        Doctor Portal
                      </p>
                      <p className="text-xs text-slate-500 group-hover:text-blue-100 transition-colors">
                        Manage appointments
                      </p>
                    </div>
                  </div>
                  <LogIn className="w-4 h-4 text-slate-400 group-hover:text-white transition-colors" />
                </button>

                <button
                  type="button"
                  onClick={() =>
                    quickLogin("patient1", "password")
                  }
                  className="w-full flex items-center justify-between p-3 bg-white hover:bg-gradient-to-r hover:from-emerald-500 hover:to-green-500 hover:text-white rounded-lg border border-slate-200 hover:border-emerald-300 transition-all group shadow-sm hover:shadow-md"
                >
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-gradient-to-br from-emerald-500 to-green-500 group-hover:bg-white/20 rounded-lg flex items-center justify-center transition-all">
                      <User className="w-4 h-4 text-white" />
                    </div>
                    <div className="text-left">
                      <p className="text-sm group-hover:text-white transition-colors">
                        Patient Portal
                      </p>
                      <p className="text-xs text-slate-500 group-hover:text-emerald-100 transition-colors">
                        View appointments
                      </p>
                    </div>
                  </div>
                  <LogIn className="w-4 h-4 text-slate-400 group-hover:text-white transition-colors" />
                </button>
              </div>
              <p className="text-xs text-slate-500 mt-3 text-center">
                Click any card to auto-fill credentials
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}