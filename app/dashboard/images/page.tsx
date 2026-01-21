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

async function getShopImages(profileId: string): Promise<ShopImage[]> {
  const images = await sql`
    SELECT * FROM shop_images 
    WHERE barber_profile_id = ${profileId}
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
