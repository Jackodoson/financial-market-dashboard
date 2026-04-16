import { DashboardClient } from "@/components/dashboard-client";
import { getDashboardSnapshot } from "@/lib/server/dashboard-service";

export default async function HomePage() {
  const snapshot = await getDashboardSnapshot();

  return <DashboardClient initialSnapshot={snapshot} />;
}
