import { sql } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const staffId = searchParams.get('staffId');
    const date = searchParams.get('date');

    if (!staffId || !date) {
      return NextResponse.json({ error: 'Missing staffId or date' }, { status: 400 });
    }

    const numericStaffId = parseInt(staffId, 10);
    if (isNaN(numericStaffId)) {
      return NextResponse.json({ error: 'Invalid staffId' }, { status: 400 });
    }

    // Get all booked time slots for this staff member on this date
    const bookedSlots = await sql`
      SELECT start_time, end_time
      FROM reservations
      WHERE staff_id = ${numericStaffId}
      AND reservation_date = ${date}
      AND status NOT IN ('cancelled', 'completed')
      ORDER BY start_time
    `;

    return NextResponse.json({ bookedSlots });
  } catch (error) {
    console.error('Error fetching booked slots:', error);
    return NextResponse.json({ error: 'Failed to fetch booked slots' }, { status: 500 });
  }
}
