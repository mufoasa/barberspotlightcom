import { sql } from '@/lib/db';
import { getCurrentBarber } from '@/lib/auth';
import { ServicesClient } from './services-client';
import type { Service } from '@/lib/types';

async function getServices(profileId: number | string): Promise<Service[]> {
  const numericId = typeof profileId === 'string' ? parseInt(profileId, 10) : profileId;
  const services = await sql`
    SELECT * FROM services WHERE barber_profile_id = ${numericId} ORDER BY name
  `;
  return services as Service[];
}

export default async function ServicesPage() {
  const barber = await getCurrentBarber();
  if (!barber?.profile) return null;

  const services = await getServices(barber.profile.id);

  return <ServicesClient services={services} currency={barber.profile.currency} profileId={barber.profile.id} />;
}
