import { NavLink, Outlet } from 'react-router-dom';
import logo from '@/assets/logo.png';
import styles from './Layout.module.css';

export function Layout() {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.brand}>
          <img src={logo} alt="" className={styles.logo} />
          <div>
            <p className={styles.eyebrow}>Home Service</p>
            <h1 className={styles.title}>PetSitter</h1>
          </div>
        </div>
        <nav className={styles.nav} aria-label="Main navigation">
          <NavLink
            to="/"
            className={({ isActive }) => (isActive ? styles.activeLink : styles.link)}
            end
          >
            Book Now
          </NavLink>
          <NavLink
            to="/admin"
            className={({ isActive }) => (isActive ? styles.activeLink : styles.link)}
          >
            My Bookings
          </NavLink>
        </nav>
      </header>
      <main className={styles.main}>
        <Outlet />
      </main>
    </div>
  );
}
