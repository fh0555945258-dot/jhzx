import { createContext, useContext, useEffect, useState } from 'react';
import { api, getUserToken, setUserToken } from '../api/client.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('login');

  useEffect(() => {
    if (!getUserToken()) {
      setAuthReady(true);
      return;
    }
    api
      .me()
      .then((res) => setUser(res.user || null))
      .catch(() => {
        setUserToken('');
        setUser(null);
      })
      .finally(() => setAuthReady(true));
  }, []);

  const openAuthModal = (mode = 'login') => {
    setModalMode(mode);
    setModalOpen(true);
  };

  const closeAuthModal = () => setModalOpen(false);

  const login = async (username, password) => {
    const res = await api.login({ username, password });
    setUserToken(res.token);
    setUser(res.user);
    setModalOpen(false);
    return res.user;
  };

  const register = async ({ username, nickname, password }) => {
    const res = await api.register({ username, nickname, password });
    setUserToken(res.token);
    setUser(res.user);
    setModalOpen(false);
    return res.user;
  };

  const logout = () => {
    setUserToken('');
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        authReady,
        modalOpen,
        modalMode,
        setModalMode,
        openAuthModal,
        closeAuthModal,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
