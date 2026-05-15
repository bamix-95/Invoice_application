import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useLogin } from "../../hooks/useAuth";
import useAuthStore from "../../store/authStore";
import AuthLayout from "../../components/layout/AuthLayout";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import Alert from "../../components/ui/Alert";

const LoginPage = () => {
  const [form, setForm] = useState({ email: "", password: "" });
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const { mutate: login, isPending, error } = useLogin();

  if (isAuthenticated) return <Navigate to="/dashboard" replace />;

  const handleChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    login(form);
  };

  const fieldErrors = error?.response?.data?.errors;
  const globalError = error?.response?.data?.message;

  return (
    <AuthLayout panel="login">
      <div className="mb-8">
        <h1 className="text-xl font-medium text-gray-900 tracking-tight">
          Welcome back
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Sign in to your Paymint account
        </p>
      </div>

      <Alert message={globalError} type="error" />

      <form onSubmit={handleSubmit} className="flex flex-col gap-4 mt-4">
        <Input
          label="Email address"
          name="email"
          type="email"
          placeholder="you@company.com"
          value={form.email}
          onChange={handleChange}
          error={fieldErrors?.find((e) => e.path[0] === "email")?.message}
          required
          autoComplete="email"
        />
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">
              Password
            </span>
            <Link
              to="/forgot-password"
              className="text-xs text-gray-400 hover:text-gray-600 transition-colors"
            >
              Forgot password?
            </Link>
          </div>
          <Input
            name="password"
            type="password"
            placeholder="••••••••"
            value={form.password}
            onChange={handleChange}
            error={fieldErrors?.find((e) => e.path[0] === "password")?.message}
            required
            autoComplete="current-password"
          />
        </div>

        <Button type="submit" fullWidth loading={isPending} className="mt-2">
          Sign in
        </Button>
      </form>

      <p className="text-center text-sm text-gray-500 mt-6">
        Don't have an account?{" "}
        <Link
          to="/register"
          className="text-gray-900 font-medium hover:underline"
        >
          Create one
        </Link>
      </p>
    </AuthLayout>
  );
};

export default LoginPage;
