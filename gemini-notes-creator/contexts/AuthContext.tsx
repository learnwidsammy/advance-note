import React, { createContext, useState, useContext, useEffect, ReactNode } from 'react';

interface User {
  email: string;
  name: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, pass: string) => Promise<void>;
  socialLogin: (provider: string) => Promise<void>;
  signup: (email: string, pass: string, phone?: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const mockLogin = (email: string): User => ({
  email,
  name: email.split('@')[0],
});

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate checking for a user session
    try {
      const storedUser = localStorage.getItem('user');
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
    } catch (error) {
      console.error("Failed to parse user from localStorage", error);
      localStorage.removeItem('user');
    } finally {
      setLoading(false);
    }
  }, []);

  const login = async (email: string, pass: string) => {
    // Simulate API call
    return new Promise<void>((resolve) => {
      setTimeout(() => {
        if (email && pass) {
          const loggedInUser = mockLogin(email);
          localStorage.setItem('user', JSON.stringify(loggedInUser));
          setUser(loggedInUser);
        }
        resolve();
      }, 500);
    });
  };

  const socialLogin = async (provider: string) => {
     return new Promise<void>((resolve) => {
      setTimeout(() => {
          const loggedInUser = mockLogin(`${provider}user@example.com`);
          localStorage.setItem('user', JSON.stringify(loggedInUser));
          setUser(loggedInUser);
          resolve();
      }, 500);
    });
  };

  const signup = async (email: string, pass: string, phone?: string) => {
    return new Promise<void>((resolve) => {
      setTimeout(() => {
        if (email && pass) {
           const newUser = mockLogin(email);
           localStorage.setItem('user', JSON.stringify(newUser));
           setUser(newUser);
        }
        resolve();
      }, 500);
    });
  };

  const logout = () => {
    localStorage.removeItem('user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, socialLogin, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
