import { refreshDashboardSnapshot } from "../src/lib/server/dashboard-service";

async function main() {
  const snapshot = await refreshDashboardSnapshot();
  console.log(`dashboard refreshed at ${snapshot.generatedAt}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
