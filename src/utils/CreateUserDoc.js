// src/utils/createUserDoc.js
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../firebase";

export async function createUserDoc(user, extra = {}) {
  await setDoc(
    doc(db, "users", user.uid),
    {
      email: user.email,
      displayName: user.displayName ?? "",
      createdAt: serverTimestamp(),
      ...extra, // e.g. first, last
    },
    { merge: true } // don’t overwrite if doc exists
  );
}
