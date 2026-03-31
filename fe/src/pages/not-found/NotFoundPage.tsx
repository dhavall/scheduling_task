import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageShell } from "@/components/shared/page-shell";

export function NotFoundPage() {
  return (
    <PageShell title="Page Not Found" subtitle="The booking link is invalid or no longer available.">
      <Card className="max-w-xl">
        <CardHeader>
          <CardTitle>We could not find that page.</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            If you expected this booking page to work, please ask the host to generate a fresh link.
          </p>
          <Button asChild>
            <Link to="/login">Back to login</Link>
          </Button>
        </CardContent>
      </Card>
    </PageShell>
  );
}
