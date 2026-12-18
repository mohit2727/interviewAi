'use client';

import { createContext, useContext } from 'react';
import type { User } from './api';

const Ctx = createContext<{ user: User | null; signOut: () => void }>({ user: null, signOut: () => {} });

export const AuthProvider = Ctx.Provider;
export const useAuth = () => useContext(Ctx);
