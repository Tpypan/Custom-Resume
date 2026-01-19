import { fetchInstances } from "@/app/actions";
import { DashboardClient } from "@/components/DashboardClient";

export default async function Home() {
  const instances = await fetchInstances();

  return (
    <main className="min-h-screen bg-gray-50/50 dark:bg-zinc-950">
      <DashboardClient instances={instances} />
    </main>
  );
}
