// src/pages/Login.jsx
import { useState } from "react";
import {
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
} from "firebase/auth";
import { auth } from "../firebase";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { Screen, Card, GoogleIcon } from "../components/AuthCard";
import { fetchSignInMethodsForEmail } from "firebase/auth";

const prettyError = (code) => {
  switch (code) {
    case "auth/user-not-found":
      return (
        <>
          No account exists for that e-mail.{" "}
          <Link to="/signup" style={{ color: "#fff" }}>
            Create one here.
          </Link>
        </>
      );
    case "auth/wrong-password":
      return "Incorrect password. Try again.";
    case "auth/invalid-email":
      return "Please enter a valid e-mail.";
    default:
      return "Something went wrong. Please try again.";
  }
};

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const nav = useNavigate();
  const loc = useLocation();
  const provider = new GoogleAuthProvider();

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    try {
        await signInWithEmailAndPassword(auth, email, password);
        nav(loc.state?.from?.pathname || "/", { replace: true });
      } catch (err) {
        if (err.code === "auth/invalid-credential") {
          // was it wrong-password or no-user? → check methods
          const methods = await fetchSignInMethodsForEmail(auth, email);
          if (methods.length === 0) {
            setError(
              <>
                No account exists for that e-mail.&nbsp;
                <Link to="/signup" style={{ color: "#fff" }}>Create one here.</Link>
              </>
            );
            return;
          }
        }
        setError(prettyError(err.code));   // fallback to generic mapping
      }
  }

  async function handleGoogle() {
    try {
      await signInWithPopup(auth, provider);
      nav(loc.state?.from?.pathname || "/", { replace: true });
    } catch (err) {
      setError("Google sign-in failed.");
    }
  }

  return (
    <Screen>
      <Card onSubmit={handleSubmit}>
        <h2>Log&nbsp;In</h2>

        {error && (
          <p style={{ color: "#ffb3b3", marginBottom: "0.9rem" }}>{error}</p>
        )}

        <input
          type="email"
          placeholder="E-mail"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <button type="submit">Log In</button>

        <button
          type="button"
          className="google-btn"
          onClick={handleGoogle}
          title="Continue with Google"
        >
          <GoogleIcon size={20} />
          Continue with Google
        </button>

        <p>
          No account? <Link to="/signup">Create one</Link>
        </p>
      </Card>
    </Screen>
  );
}
