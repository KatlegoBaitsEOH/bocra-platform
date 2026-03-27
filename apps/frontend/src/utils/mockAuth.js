import { storage } from './storage';

const USERS_KEY = 'bocra_mock_users';

const seedUsers = [
  {
    id: 'admin-1',
    name: 'BOCRA Admin',
    email: 'admin@bocra.co.bw',
    password: 'Admin123!',
    role: 'ADMIN',
  },
  {
    id: 'citizen-demo',
    name: 'Demo Citizen',
    email: 'citizen@example.com',
    password: 'Citizen123!',
    role: 'CITIZEN',
  },
];

export function getUsers() {
  const existing = storage.get(USERS_KEY, null);
  if (existing?.length) return existing;
  storage.set(USERS_KEY, seedUsers);
  return seedUsers;
}

export function registerMockUser(payload) {
  const users = getUsers();
  if (users.some((user) => user.email.toLowerCase() === payload.email.toLowerCase())) {
    throw new Error('An account with that email already exists.');
  }

  const newUser = {
    id: `user-${Date.now()}`,
    name: payload.name,
    email: payload.email,
    password: payload.password,
    role: payload.role || 'CITIZEN',
  };

  const nextUsers = [...users, newUser];
  storage.set(USERS_KEY, nextUsers);
  return sanitizeUser(newUser);
}

export function loginMockUser(payload) {
  const users = getUsers();
  const found = users.find(
    (user) => user.email.toLowerCase() === payload.email.toLowerCase() && user.password === payload.password
  );

  if (!found) {
    throw new Error('Invalid email or password.');
  }

  return {
    token: `mock-token-${found.id}`,
    user: sanitizeUser(found),
  };
}

export function sanitizeUser(user) {
  const { password, ...safeUser } = user;
  return safeUser;
}
