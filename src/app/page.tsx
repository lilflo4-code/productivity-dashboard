import { getDashboardData } from "./actions";
import { CozyPlanner } from "@/components/CozyPlanner";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const data = await getDashboardData();
  return <CozyPlanner data={data} />;
}