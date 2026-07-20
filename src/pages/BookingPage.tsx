import { BookingForm } from '@/components/BookingForm/BookingForm';

export function BookingPage() {
  return (
    <section>
      <header className="page-header">
        <h2 className="page-header__title">Book a Pet Sitter</h2>
        <p className="page-header__subtitle">
          Tell us about your pet and preferred schedule. Your quote updates live as you adjust
          hours and animal type.
        </p>
      </header>
      <BookingForm />
    </section>
  );
}
