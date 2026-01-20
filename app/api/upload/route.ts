import { NextResponse } from "next/server";
import { put, del } from "@vercel/blob";
import { sql } from "@/lib/db";

export const POST = async (req: Request) => {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const barberProfileId = formData.get("barberProfileId")?.toString();

    if (!file || !barberProfileId) {
      return NextResponse.json(
        { error: "Missing file or barber profile ID" },
        { status: 400 }
      );
    }

    // Upload to Vercel Blob
    const blob = await put(
      `shops/${barberProfileId}/${Date.now()}-${file.name}`,
      file,
      {
        access: "public",
      }
    );

    const imageUrl = blob.url;

    // Check if image already exists
    const existing = await sql<{ id: number; image_url: string | null }[]>`
      SELECT id, image_url
      FROM shop_images
      WHERE barber_profile_id = ${barberProfileId}
    `;

    if (existing.length > 0) {
      await sql`
        UPDATE shop_images
        SET image_url = ${imageUrl},
            alt_text = ${"Shop Image"},
            display_order = 1
        WHERE barber_profile_id = ${barberProfileId}
      `;
    } else {
      await sql`
        INSERT INTO shop_images
          (barber_profile_id, image_url, alt_text, display_order, created_at)
        VALUES
          (${barberProfileId}, ${imageUrl}, ${"Shop Image"}, 1, NOW())
      `;
    }

    return NextResponse.json({ url: imageUrl });
  } catch (err) {
    console.error("Upload error:", err);
    return NextResponse.json(
      { error: "Failed to upload image" },
      { status: 500 }
    );
  }
};

export const DELETE = async (req: Request) => {
  try {
    const { barberProfileId } = await req.json();

    if (!barberProfileId) {
      return NextResponse.json(
        { error: "Missing barber profile ID" },
        { status: 400 }
      );
    }

    // Get existing image URL
    const existing = await sql<{ image_url: string | null }[]>`
      SELECT image_url
      FROM shop_images
      WHERE barber_profile_id = ${barberProfileId}
    `;

    if (existing.length > 0 && existing[0].image_url) {
      // Delete from Vercel Blob
      await del(existing[0].image_url);
    }

    // Remove from DB
    await sql`
      UPDATE shop_images
      SET image_url = NULL
      WHERE barber_profile_id = ${barberProfileId}
    `;

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Delete error:", err);
    return NextResponse.json(
      { error: "Failed to delete image" },
      { status: 500 }
    );
  }
};
