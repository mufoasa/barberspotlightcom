import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { getCurrentBarber } from '@/lib/auth';
import { put } from '@vercel/blob';

export async function GET() {
  try {
    const barber = await getCurrentBarber();
    if (!barber?.profile) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const images = await sql`
      SELECT * FROM shop_images 
      WHERE barber_profile_id = ${barber.profile.id}
      ORDER BY display_order ASC
    `;

    return NextResponse.json(images);
  } catch (error) {
    console.error('Failed to get images:', error);
    return NextResponse.json({ error: 'Failed to get images' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const barber = await getCurrentBarber();
    if (!barber?.profile) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get('file') as File;
    const altText = formData.get('alt') as string || null;

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    // Upload to Vercel Blob
    const blob = await put(`shop-images/${barber.profile.id}/${Date.now()}-${file.name}`, file, {
      access: 'public',
    });

    // Get the next display order
    const [maxOrder] = await sql`
      SELECT COALESCE(MAX(display_order), 0) + 1 as next_order
      FROM shop_images
      WHERE barber_profile_id = ${barber.profile.id}
    `;

    // Insert into database
    const [newImage] = await sql`
      INSERT INTO shop_images (barber_profile_id, image_url, alt_text, display_order)
      VALUES (${barber.profile.id}, ${blob.url}, ${altText}, ${maxOrder.next_order})
      RETURNING *
    `;

    return NextResponse.json(newImage);
  } catch (error) {
    console.error('Failed to upload image:', error);
    return NextResponse.json({ error: 'Failed to upload image' }, { status: 500 });
  }
}
