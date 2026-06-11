import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { User, onAuthStateChanged, signOut } from "firebase/auth";
import { auth, db } from "../../lib/firebase";
import { collection, query, where, getDocs } from "firebase/firestore";

interface UserData {
  name: string;
  email: string;
  role: string;
}

interface AuthContextType {
  user: User | null;
  userData: UserData | null;
  loading: boolean;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser && currentUser.email) {
        try {
          const q = query(
            collection(db, "voluntarios"),
            where("email", "==", currentUser.email.toLowerCase().trim())
          );
          const snap = await getDocs(q);
          if (!snap.empty) {
            const data = snap.docs[0].data();
            setUserData({
              name: data.name || currentUser.displayName || "Voluntário",
              email: data.email || currentUser.email || "",
              role: data.role || data.cargo || "Voluntário",
            });
          } else {
            setUserData({
              name: currentUser.displayName || "Voluntário",
              email: currentUser.email || "",
              role: "Voluntário",
            });
          }
        } catch (error) {
          console.error("Erro ao buscar dados do voluntário no Firestore:", error);
          setUserData({
            name: currentUser.displayName || "Voluntário",
            email: currentUser.email || "",
            role: "Voluntário",
          });
        }
      } else {
        setUserData(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const logout = async () => {
    await signOut(auth);
  };

  return (
    <AuthContext.Provider value={{ user, userData, loading, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
