
import { useState } from "react";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
} from "firebase/auth";
import { doc, setDoc, getDoc } from "firebase/firestore";
import { auth, db } from "./firebase";
import "./Auth.css";

function Auth({ onClose, onLogin }) {
  const [isRegister, setIsRegister] = useState(false);
  const [role, setRole] = useState("Citizen");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      let user;

      if (isRegister) {
        if (role === "Admin") {
          throw new Error("Admin accounts cannot be registered here.");
        }

        const result = await createUserWithEmailAndPassword(
          auth, email, password
        );

        user = result.user;
        await updateProfile(user, { displayName: name });

        await setDoc(doc(db, "users", user.uid), {
          uid: user.uid,
          fullName: name,
          email,
          role,
          createdAt: new Date(),
        });
      } else {
        const result = await signInWithEmailAndPassword(
          auth, email, password
        );

        user = result.user;

        const userDoc = await getDoc(doc(db, "users", user.uid));

        if (!userDoc.exists()) {
          throw new Error("User profile not found.");
        }

        const userData = userDoc.data();
        console.log("Firestore user data:", userData);

        onLogin({ ...userData, uid: user.uid });
        return;
      }

      const userDoc = await getDoc(doc(db, "users", user.uid));
      onLogin({ ...userDoc.data(), uid: user.uid });

    } catch (err) {
  console.error("LOGIN ERROR:", err.code, err.message);
  setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-overlay">
      <div className="auth-box">
        <button className="auth-close" onClick={onClose}>×</button>

        <h2>{isRegister ? "Create your account" : "Welcome back"}</h2>
        <p>Access SevaSetu government service assistance.</p>

        <form onSubmit={handleSubmit}>
          {isRegister && (
            <input
              type="text"
              placeholder="Full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          )}

          <label>Account type</label>
          <select value={role} onChange={(e) => setRole(e.target.value)}>
            <option value="Citizen">Citizen</option>
            <option value="Service Agent">Service Agent</option>
            {!isRegister && <option value="Admin">Admin</option>}
          </select>

          <input
            type="email"
            placeholder="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Password (minimum 6 characters)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={6}
            required
          />

          {error && <p className="auth-error">{error}</p>}

          <button type="submit" disabled={loading}>
            {loading ? "Please wait..." : isRegister ? "Register" : "Log in"}
          </button>
        </form>

        <p className="auth-switch">
          {isRegister ? "Already have an account?" : "New to SevaSetu?"}
          <button onClick={() => {
            setIsRegister(!isRegister);
            setError("");
          }}>
            {isRegister ? "Log in" : "Register"}
          </button>
        </p>
      </div>
    </div>
  );
}

export default Auth;
