import { sql } from '@/lib/db';
import { getCurrentBarber } from '@/lib/auth';
import { ImagesClient } from './images-client';

interface ShopImage {
  id: string;
  barber_profile_id: string;
  image_url: string;
  alt_text: string | null;
  display_order: number;
  created_at: string;
}

async function getShopImages(profileId: number | string): Promise<ShopImage[]> {
  const numericId = typeof profileId === 'string' ? parseInt(profileId, 10) : profileId;
  const images = await sql`
    SELECT * FROM shop_images 
    WHERE barber_profile_id = ${numericId}
    ORDER BY display_order ASC
  `;
  return images as ShopImage[];
}

export default async function ImagesPage() {
  const barber = await getCurrentBarber();
  if (!barber?.profile) return null;

  const images = await getShopImages(barber.profile.id);

  return <ImagesClient images={images} />;
}
