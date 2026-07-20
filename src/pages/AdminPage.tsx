import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { BookingsList } from '@/components/BookingsList/BookingsList';
import { getBookings } from '@/services/bookingStorage';
import type { Booking } from '@/types/booking';

export function AdminPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const location = useLocation();

  useEffect(() => {
    setBookings(getBookings());
  }, [location.key]);

  return (
    <section>
      <header className="page-header">
        <h2 className="page-header__title">My Bookings</h2>
      </header>
      <BookingsList bookings={bookings} />
    </section>
  );
}
