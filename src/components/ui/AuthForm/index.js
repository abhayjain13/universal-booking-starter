'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import styles from './styles.module.scss';

// Validation patterns
const USERNAME_PATTERN = /^[a-zA-Z0-9_]{3,20}$/;
const PASSWORD_PATTERN = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*#?&]{6,}$/;

export default function AuthForm({ mode, onSubmit, redirectUrl }) {
  const router = useRouter();
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const isSignUp = mode === 'signup';

  // Real-time validation
  const validateField = (field, value) => {
    const newErrors = { ...errors };
    
    if (field === 'name') {
      if (!value.trim()) {
        newErrors.name = 'Username is required';
      } else if (!USERNAME_PATTERN.test(value.trim())) {
        newErrors.name = 'Username must be 3-20 characters (letters, numbers, underscore only)';
      } else {
        delete newErrors.name;
      }
    }
    
    if (field === 'password') {
      if (!value) {
        newErrors.password = 'Password is required';
      } else if (value.length < 6) {
        newErrors.password = 'Password must be at least 6 characters';
      } else if (!PASSWORD_PATTERN.test(value)) {
        newErrors.password = 'Password must contain at least one letter and one number';
      } else {
        delete newErrors.password;
      }
    }
    
    if (field === 'confirmPassword' && isSignUp) {
      if (!value) {
        newErrors.confirmPassword = 'Please confirm your password';
      } else if (value !== password) {
        newErrors.confirmPassword = 'Passwords do not match';
      } else {
        delete newErrors.confirmPassword;
      }
    }
    
    setErrors(newErrors);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = {};

    // Validate all fields
    if (!name.trim() || !USERNAME_PATTERN.test(name.trim())) {
      validationErrors.name = !name.trim() 
        ? 'Username is required'
        : 'Username must be 3-20 characters (letters, numbers, underscore only)';
    }
    
    if (!password || !PASSWORD_PATTERN.test(password)) {
      validationErrors.password = !password
        ? 'Password is required'
        : password.length < 6
        ? 'Password must be at least 6 characters'
        : 'Password must contain at least one letter and one number';
    }
    
    if (isSignUp) {
      if (!confirmPassword) {
        validationErrors.confirmPassword = 'Please confirm your password';
      } else if (password !== confirmPassword) {
        validationErrors.confirmPassword = 'Passwords do not match';
      }
    }

    // If there are validation errors, show them and stop
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setLoading(false);
      return;
    }

    setErrors({});
    setLoading(true);

    const result = await onSubmit(name, password);
    
    if (result.success) {
      // Redirect to the specified URL or home page
      router.push(redirectUrl || '/');
    } else {
      setErrors({ submit: result.error || 'An error occurred' });
    }
    
    setLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} className={styles.form}>
      <div className={styles.field}>
        <label htmlFor="name">Username</label>
        <input
          id="name"
          type="text"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            validateField('name', e.target.value);
          }}
          onBlur={() => validateField('name', name)}
          placeholder="Enter your username (3-20 characters)"
          required
          autoComplete="username"
          className={errors.name ? styles.inputError : ''}
        />
        {errors.name && <span className={styles.fieldError}>{errors.name}</span>}
      </div>

      <div className={styles.field}>
        <label htmlFor="password">Password</label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            validateField('password', e.target.value);
            if (isSignUp && confirmPassword) {
              validateField('confirmPassword', confirmPassword);
            }
          }}
          onBlur={() => validateField('password', password)}
          placeholder="Enter your password (min 6 chars, letters + numbers)"
          required
          autoComplete={isSignUp ? 'new-password' : 'current-password'}
          className={errors.password ? styles.inputError : ''}
        />
        {errors.password && <span className={styles.fieldError}>{errors.password}</span>}
      </div>

      {isSignUp && (
        <div className={styles.field}>
          <label htmlFor="confirmPassword">Confirm Password</label>
          <input
            id="confirmPassword"
            type="password"
            value={confirmPassword}
            onChange={(e) => {
              setConfirmPassword(e.target.value);
              validateField('confirmPassword', e.target.value);
            }}
            onBlur={() => validateField('confirmPassword', confirmPassword)}
            placeholder="Confirm your password"
            required
            autoComplete="new-password"
            className={errors.confirmPassword ? styles.inputError : ''}
          />
          {errors.confirmPassword && <span className={styles.fieldError}>{errors.confirmPassword}</span>}
        </div>
      )}

      {errors.submit && <div className={styles.error}>{errors.submit}</div>}

      <button type="submit" className={styles.submit} disabled={loading}>
        {loading ? 'Please wait...' : isSignUp ? 'Sign Up' : 'Login'}
      </button>
    </form>
  );
}

