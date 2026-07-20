import { ANIMAL_TYPE_LABELS, type Booking } from '@/types/booking';
import { formatCurrency } from '@/utils/formatCurrency';
import styles from './BookingsList.module.css';

interface BookingsListProps {
  bookings: Booking[];
}

function formatDate(date: string): string {
  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
  }).format(new Date(`${date}T00:00:00`));
}

export function BookingsList({ bookings }: BookingsListProps) {
  if (bookings.length === 0) {
    return (
      <p className={styles.empty} data-testid="bookings-empty">
        No bookings yet. Submit a booking from the home page.
      </p>
    );
  }

  return (
    <div className={styles.tableWrapper}>
      <table className={styles.table} data-testid="bookings-table">
        <thead>
          <tr>
            <th>Customer</th>
            <th>Pet</th>
            <th>Type</th>
            <th>Hours</th>
            <th>Service Date</th>
            <th>Quoted Price</th>
            <th>Submitted</th>
          </tr>
        </thead>
        <tbody>
          {bookings.map((booking) => (
            <tr key={booking.id} data-testid={`booking-row-${booking.id}`}>
              <td>
                {booking.firstName} {booking.lastName}
              </td>
              <td>{booking.animalName}</td>
              <td>{ANIMAL_TYPE_LABELS[booking.animalType]}</td>
              <td>{booking.hoursRequested}</td>
              <td>{formatDate(booking.serviceDate)}</td>
              <td>{formatCurrency(booking.quotedPrice)}</td>
              <td>{new Date(booking.createdAt).toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
