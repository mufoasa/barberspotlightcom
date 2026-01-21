import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { getCurrentBarber } from '@/lib/auth';
import { del } from '@vercel/blob';

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const barber = await getCurrentBarber();
    if (!barber?.profile) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    // Get the image URL first for blob deletion
    const [image] = await sql`
      SELECT * FROM shop_images 
      WHERE id = ${id} AND barber_profile_id = ${barber.profile.id}
    `;

    if (!image) {
      return NextResponse.json({ error: 'Image not found' }, { status: 404 });
    }

    // Delete from Vercel Blob
    try {
      await del(image.image_url);
    } catch {
      // Ignore blob deletion errors
    }

    // Delete from database
    await sql`
      DELETE FROM shop_images 
      WHERE id = ${id} AND barber_profile_id = ${barber.profile.id}
    `;

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Failed to delete image:', error);
    return NextResponse.json({ error: 'Failed to delete image' }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const barber = await getCurrentBarber();
    if (!barber?.profile) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const { altText, displayOrder } = await request.json();

    await sql`
      UPDATE shop_images 
      SET 
        alt_text = COALESCE(${altText}, alt_text),
        display_order = COALESCE(${displayOrder}, display_order)
      WHERE id = ${id} AND barber_profile_id = ${barber.profile.id}
    `;

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Failed to update image:', error);
    return NextResponse.json({ error: 'Failed to update image' }, { status: 500 });
  }
}
