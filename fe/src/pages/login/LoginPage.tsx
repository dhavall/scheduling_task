import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getErrorMessage } from "@/lib/graphql/client";
import { loginFormSchema, type LoginFormValues } from "@/lib/validation/auth";
import { useAuth } from "@/features/auth/use-auth";
import { PageShell } from "@/components/shared/page-shell";

export function LoginPage() {
  const navigate = useNavigate();
  const { auth, login } = useAuth();
  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  useEffect(() => {
    if (auth) {
      navigate("/dashboard", { replace: true });
    }
  }, [auth, navigate]);

  const onSubmit = form.handleSubmit(async values => {
    try {
      await login(values);
      toast.success("Welcome back");
      navigate("/dashboard", { replace: true });
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  });

  return (
    <PageShell title="Login" subtitle="Sign in to manage your booking link and available time slots." className="max-w-2xl">
      <Card className="mx-auto w-full max-w-md">
        <CardHeader>
          <CardTitle>Login</CardTitle>
          <CardDescription>Use your email and password to access the dashboard.</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={onSubmit}>
            <div className="space-y-2">
              <Label htmlFor="login-email">Email</Label>
              <Input id="login-email" type="email" {...form.register("email")} />
              {form.formState.errors.email ? (
                <p className="text-sm font-medium text-destructive">{form.formState.errors.email.message}</p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="login-password">Password</Label>
              <Input id="login-password" type="password" {...form.register("password")} />
              {form.formState.errors.password ? (
                <p className="text-sm font-medium text-destructive">{form.formState.errors.password.message}</p>
              ) : null}
            </div>

            <Button className="w-full" type="submit" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting ? "Signing in..." : "Login"}
            </Button>
          </form>

          <p className="mt-6 text-sm text-muted-foreground">
            New here?{" "}
            <Link className="font-medium text-foreground underline underline-offset-4" to="/signup">
              Create an account
            </Link>
          </p>
        </CardContent>
      </Card>
    </PageShell>
  );
}
