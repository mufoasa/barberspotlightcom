import { notFound } from 'next/navigation';
import { ShopClient } from './shop-client';
import { sql } from '@/lib/db';
import type { BarberProfile, ShopImage, Staff, Service } from '@/lib/types';

export const dynamic = 'force-dynamic'; // ensures dynamic routes

interface ShopWithDetails extends BarberProfile {
  images: ShopImage[];
  staff: Staff[];
  services: Service[];
}

async function getShop(slug: string): Promise<ShopWithDetails | null> {
  const profiles = await sql`SELECT * FROM barber_profiles WHERE slug = ${slug}`;
  if (!profiles[0]) return null;

  const profile = profiles[0] as BarberProfile;

  const [images, staff, services] = await Promise.all([
    sql`SELECT * FROM shop_images WHERE barber_profile_id = ${profile.id} ORDER BY display_order`,
    sql`SELECT * FROM staff WHERE barber_profile_id = ${profile.id} AND is_active = true`,
    sql`SELECT * FROM services WHERE barber_profile_id = ${profile.id} AND is_active = true ORDER BY name`,
  ]);

  return {
    ...profile,
    images: images.map((img) => ({
      id: img.id,
      url: img.image_url,
      alt: img.alt_text || profile.shop_name,
    })),
    staff: staff as Staff[],
    services: services as Service[],
  };
}

interface ShopPageProps {
  params: { slug: string };
}

export default async function ShopPage({ params }: ShopPageProps) {
  const shop = await getShop(params.slug);
  if (!shop) return notFound();

  return <ShopClient shop={shop} />;
}
