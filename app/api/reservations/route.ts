import { sql } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      profileId,
      staffId,
      serviceId,
      customerName,
      customerPhone,
      customerNote,
      reservationDate,
      startTime,
      endTime,
    } = body;

    if (!profileId || !staffId || !serviceId || !customerName || !customerPhone || !reservationDate || !startTime || !endTime) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Check for overlapping reservations (prevent double booking)
    const existingReservations = await sql`
      SELECT id FROM reservations
      WHERE staff_id = ${staffId}
      AND reservation_date = ${reservationDate}
      AND status NOT IN ('cancelled', 'completed')
      AND (
        (start_time <= ${startTime} AND end_time > ${startTime})
        OR (start_time < ${endTime} AND end_time >= ${endTime})
        OR (start_time >= ${startTime} AND end_time <= ${endTime})
      )
    `;

    if (existingReservations.length > 0) {
      return NextResponse.json(
        { error: 'This time slot is already booked. Please choose a different time.' },
        { status: 409 }
      );
    }

    const [newReservation] = await sql`
      INSERT INTO reservations (
        barber_profile_id, staff_id, service_id, 
        customer_name, customer_phone, customer_note,
        reservation_date, start_time, end_time, status
      ) VALUES (
        ${profileId}, ${staffId}, ${serviceId},
        ${customerName}, ${customerPhone}, ${customerNote || null},
        ${reservationDate}, ${startTime}, ${endTime}, 'pending'
      )
      RETURNING id
    `;

    return NextResponse.json({ success: true, id: newReservation.id });
  } catch (error) {
    console.error('Error creating reservation:', error);
    return NextResponse.json({ error: 'Failed to create reservation' }, { status: 500 });
  }
}
