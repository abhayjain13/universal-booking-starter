"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "../../../containers/AuthContext";
import styles from "./styles.module.scss";

export default function Navbar() {
  const { user, logout, loading } = useAuth();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const mobileMenuRef = useRef(null);
  const menuButtonRef = useRef(null);

  // Close mobile menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        mobileMenuOpen &&
        mobileMenuRef.current &&
        !mobileMenuRef.current.contains(event.target) &&
        menuButtonRef.current &&
        !menuButtonRef.current.contains(event.target)
      ) {
        setMobileMenuOpen(false);
      }
    };

    if (mobileMenuOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("touchstart", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
    };
  }, [mobileMenuOpen]);

  const handleLogout = () => {
    logout();
    router.push("/");
    setMobileMenuOpen(false);
  };

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
  };

  if (loading) {
    return (
      <nav className={styles.navbar}>
        <div className={styles.container}>
          <Link href="/" className={styles.logo}>
            <span className={styles.logoIcon}>📅</span>
            <span className={styles.logoText}>Universal Booking</span>
          </Link>
          <div className={styles.loading}>Loading...</div>
        </div>
      </nav>
    );
  }

  return (
    <nav className={styles.navbar}>
      <div className={styles.container}>
        <Link href="/" className={styles.logo} onClick={closeMobileMenu}>
          <span className={styles.logoText}>Universal Booking</span>
        </Link>

        {/* Desktop Navigation */}
        <div className={styles.navItems}>
          {user ? (
            <>
              <div className={styles.userBadge}>
                <span className={styles.userIcon}>👤</span>
                <span className={styles.username}>Hi, {user.name}</span>
              </div>
              <Link href="/bookings" className={styles.navLink}>
                <span className={styles.navIcon}>📋</span>
                <span>My Bookings</span>
              </Link>
              <button onClick={handleLogout} className={styles.logoutButton}>
                <span>Logout</span>
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className={styles.navLink}>
                <span>Login</span>
              </Link>
              <Link
                href="/signup"
                className={`${styles.navLink} ${styles.signupButton}`}
              >
                <span>Sign Up</span>
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          ref={menuButtonRef}
          className={styles.mobileMenuButton}
          onClick={toggleMobileMenu}
          aria-label="Toggle menu"
          aria-expanded={mobileMenuOpen}
        >
          <span
            className={mobileMenuOpen ? styles.closeIcon : styles.hamburgerIcon}
          >
            {mobileMenuOpen ? "✕" : "☰"}
          </span>
        </button>

        {/* Mobile Menu */}
        <div
          ref={mobileMenuRef}
          className={`${styles.mobileMenu} ${
            mobileMenuOpen ? styles.mobileMenuOpen : ""
          }`}
        >
          {user ? (
            <>
              <Link
                href="/bookings"
                className={styles.mobileNavLink}
                onClick={closeMobileMenu}
              >
                <span className={styles.mobileNavIcon}>📋</span>
                <span>My Bookings</span>
              </Link>
              <div className={styles.mobileUserBadge}>
                <span className={styles.mobileUserIcon}>👤</span>
                <span className={styles.mobileUsername}>{user.name}</span>
              </div>
              <button
                onClick={handleLogout}
                className={styles.mobileLogoutButton}
              >
                <span>Logout</span>
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className={styles.mobileNavLink}
                onClick={closeMobileMenu}
              >
                <span>Login</span>
              </Link>
              <Link
                href="/signup"
                className={styles.mobileSignupButton}
                onClick={closeMobileMenu}
              >
                <span>Sign Up</span>
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
