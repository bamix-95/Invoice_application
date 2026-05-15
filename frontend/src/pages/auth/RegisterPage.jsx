import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useRegister } from "../../hooks/useAuth";
import useAuthStore from "../../store/authStore";
import AuthLayout from "../../components/layout/AuthLayout";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import Alert from "../../components/ui/Alert";

const RegisterPage = () => {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const { mutate: register, isPending, error } = useRegister();

  if (isAuthenticated) return <Navigate to="/dashboard" replace />;

  const handleChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    register(form);
  };

  const fieldErrors = error?.response?.data?.errors;
  const globalError = error?.response?.data?.message;

  return (
    <AuthLayout panel="register">
      <div className="mb-8">
        <h1 className="text-xl font-medium text-gray-900 tracking-tight">
          Create your account
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Start sending invoices in minutes
        </p>
      </div>

      <Alert message={globalError} type="error" />

      <form onSubmit={handleSubmit} className="flex flex-col gap-4 mt-4">
        <Input
          label="Full name"
          name="name"
          type="text"
          placeholder="John Doe"
          value={form.name}
          onChange={handleChange}
          error={fieldErrors?.find((e) => e.path[0] === "name")?.message}
          required
          autoComplete="name"
        />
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
        <Input
          label="Password"
          name="password"
          type="password"
          placeholder="Min. 8 characters"
          value={form.password}
          onChange={handleChange}
          error={fieldErrors?.find((e) => e.path[0] === "password")?.message}
          required
          autoComplete="new-password"
        />

        <Button type="submit" fullWidth loading={isPending} className="mt-2">
          Create account
        </Button>
      </form>

      <p className="text-center text-sm text-gray-500 mt-6">
        Already have an account?{" "}
        <Link to="/login" className="text-gray-900 font-medium hover:underline">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
};

export default RegisterPage;
