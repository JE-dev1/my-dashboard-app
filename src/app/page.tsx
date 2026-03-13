import { webpageRepo } from '@/lib/db';
import Dashboard from '@/components/Dashboard';

export default async function Home() {
  const webpages = await webpageRepo.findAll();
  return <Dashboard initialWebpages={webpages} />;
}
