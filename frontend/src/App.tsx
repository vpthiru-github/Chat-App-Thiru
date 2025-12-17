import React, { useState, useEffect } from 'react';
import Login from './components/Login';
import PrivateChat from './components/PrivateChat';
import './App.css';

function App() {
  const [user, setUser] = useState<string | null>(null);

  useEffect(() => {
    const savedUser = localStorage.getItem('username');
    const savedToken = localStorage.getItem('token');
    if (savedUser && savedToken) {
      setUser(savedUser);
    }
  }, []);

  const handleLogin = (username: string, token: string) => {
    setUser(username);
    localStorage.setItem('username', username);
    localStorage.setItem('token', token);
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('username');
    localStorage.removeItem('token');
  };

  return (
    <div className="App">
      {user ? (
        <PrivateChat user={user} onLogout={handleLogout} />
      ) : (
        <Login onLogin={handleLogin} />
      )}
    </div>
  );
}

export default App;