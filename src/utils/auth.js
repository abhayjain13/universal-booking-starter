// Authentication utilities using localStorage

const STORAGE_KEY = 'booking_users';
const CURRENT_USER_KEY = 'current_user';
const BOOKINGS_KEY = 'user_bookings';

// Get all users from localStorage
export function getUsers() {
  if (typeof window === 'undefined') return [];
  try {
    const users = localStorage.getItem(STORAGE_KEY);
    return users ? JSON.parse(users) : [];
  } catch {
    return [];
  }
}

// Save users to localStorage
function saveUsers(users) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
  } catch (error) {
    console.error('Failed to save users:', error);
  }
}

// Register a new user
export function signUp(name, password) {
  const users = getUsers();
  
  // Check if user already exists
  if (users.find((u) => u.name.toLowerCase() === name.toLowerCase())) {
    throw new Error('Username already exists');
  }
  
  // Add new user (in production, password should be hashed)
  const newUser = {
    id: Date.now().toString(),
    name: name.trim(),
    password, // In production, hash this!
    createdAt: new Date().toISOString(),
  };
  
  users.push(newUser);
  saveUsers(users);
  return newUser;
}

// Login user
export function login(name, password) {
  const users = getUsers();
  const user = users.find(
    (u) => u.name.toLowerCase() === name.toLowerCase() && u.password === password
  );
  
  if (!user) {
    throw new Error('Invalid username or password');
  }
  
  // Save current user
  if (typeof window !== 'undefined') {
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify({ name: user.name, id: user.id }));
  }
  
  return { name: user.name, id: user.id };
}

// Logout user
export function logout() {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(CURRENT_USER_KEY);
  }
}

// Get current logged in user
export function getCurrentUser() {
  if (typeof window === 'undefined') return null;
  try {
    const user = localStorage.getItem(CURRENT_USER_KEY);
    return user ? JSON.parse(user) : null;
  } catch {
    return null;
  }
}

// Check if user is authenticated
export function isAuthenticated() {
  return getCurrentUser() !== null;
}

