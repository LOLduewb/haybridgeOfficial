import { createContext, useContext, useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../firebase";



const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  console.log("Auth loading:", loading, "user:", user);

  useEffect(() => {
    // listener keeps user in sync on refresh
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
    return unsub;
  }, []);

  if (loading) return null; // or a full-screen spinner
  return (
    <AuthContext.Provider value={{ user }}>{children}</AuthContext.Provider>
  );
}
