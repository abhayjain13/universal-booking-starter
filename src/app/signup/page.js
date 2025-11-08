'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../containers/AuthContext';
import AuthForm from '../../components/ui/AuthForm';
import styles from './page.module.scss';

export default function SignUpPage() {
  const { user, loading, signUp } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // Redirect to home if user is already logged in
    if (!loading && user) {
      router.push('/');
    }
  }, [user, loading, router]);

  // Show loading state while checking authentication
  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.card}>
          <div className={styles.loading}>Loading...</div>
        </div>
      </div>
    );
  }

  // Don't render signup form if user is logged in (will redirect)
  if (user) {
    return null;
  }

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <h1 className={styles.title}>Sign Up</h1>
        <p className={styles.subtitle}>Create a new account</p>
        <AuthForm mode="signup" onSubmit={signUp} />
        <p className={styles.footer}>
          Already have an account? <a href="/login">Login</a>
        </p>
      </div>
    </div>
  );
}

