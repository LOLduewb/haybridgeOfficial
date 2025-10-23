import { useState } from "react";
import {
  createUserWithEmailAndPassword,
  updateProfile,
  signInWithPopup,
  GoogleAuthProvider,
} from "firebase/auth";
import { auth } from "../firebase";

import { setDoc, doc, serverTimestamp } from "firebase/firestore";
import { db } from "../firebase";

import { useNavigate, Link } from "react-router-dom";
import { Screen, Card, GoogleIcon } from "../components/AuthCard";
import { createUserDoc } from "../utils/CreateUserDoc";

/* ≥8 chars, at least 1 letter + 1 number */
const strongEnough = (pw) =>
  /^(?=.*[A-Za-z])(?=.*\d)[\w!@#$%^&*()\-+=]{8,}$/.test(pw);

export default function Signup() {
  const [first, setFirst] = useState("");
  const [last, setLast] = useState("");
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [error, setError] = useState("");

  const nav = useNavigate();
  const provider = new GoogleAuthProvider();

  /* -------------  E-MAIL + PASSWORD  ------------- */
  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!strongEnough(pw)) {
      setError(
        "Password must be ≥ 8 characters and include letters & numbers."
      );
      return;
    }

    try {
      const { user } = await createUserWithEmailAndPassword(auth, email, pw);
      /* write “First Last” to Auth profile (for Navbar greeting) */
      await updateProfile(user, { displayName: `${first} ${last}` });
      await user.reload(); 
      await createUserDoc(user, { first, last });

      /* kick the user to Home ***before*** any extra I/O */
      nav("/", { replace: true });

    } catch (err) {
      /* Account creation failed */
      setError(err.message);
    }
  }

  /* -------------  GOOGLE POP-UP  ------------- */
  async function handleGoogle() {
    setError("");
    try {
      const { user } = await signInWithPopup(auth, provider);

      /* send user straight to Home */
      nav("/", { replace: true });

      /* add / merge Firestore profile */
      const [gFirst = "", ...rest] = (user.displayName || "").split(" ");
      const gLast = rest.join(" ");
      await createUserDoc(user, { first: gFirst, last: gLast});

    } catch (err) {
      setError("Google sign-in failed: " + err.code);
    }
  }

  return (
    <Screen>
      <Card onSubmit={handleSubmit}>
        <h2>Create&nbsp;Account</h2>

        {error && (
          <p style={{ color: "#ffb3b3", marginBottom: "0.9rem" }}>{error}</p>
        )}

        <input
          placeholder="First name"
          value={first}
          onChange={(e) => setFirst(e.target.value)}
          required
        />
        <input
          placeholder="Last  name"
          value={last}
          onChange={(e) => setLast(e.target.value)}
          required
        />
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
          value={pw}
          onChange={(e) => setPw(e.target.value)}
          required
        />

        <button type="submit">Sign&nbsp;Up</button>

        <button type="button" className="google-btn" onClick={handleGoogle}>
          <GoogleIcon size={20} />
          Continue with Google
        </button>

        <p>
          Already registered? <Link to="/login">Log in</Link>
        </p>
      </Card>
    </Screen>
  );
}
