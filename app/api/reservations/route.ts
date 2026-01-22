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
      startDatetime,
      endDatetime,
    } = body;

    if (!profileId || !staffId || !serviceId || !customerName || !customerPhone || !startDatetime || !endDatetime) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Parse the datetime strings to extract date and time components
    const startDate = new Date(startDatetime);
    const endDate = new Date(endDatetime);
    
    // Format date as YYYY-MM-DD
    const reservationDate = startDate.toISOString().split('T')[0];
    
    // Format times as HH:MM:SS
    const startTime = startDate.toTimeString().split(' ')[0];
    const endTime = endDate.toTimeString().split(' ')[0];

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
