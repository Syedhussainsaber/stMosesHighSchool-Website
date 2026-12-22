import Head from "next/head"
import { useEffect, useState } from "react"
import {
  browserSessionPersistence,
  connectAuthEmulator,
  getAuth,
  onAuthStateChanged,
  setPersistence,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth"
import { collection, onSnapshot } from "firebase/firestore"
import { app, firestore, usingEmulators } from "../../firebaseConfig"
import UsersCard from "@/components/UsersCard"

const auth = getAuth(app)
if (usingEmulators && !auth.emulatorConfig) {
  connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true })
}

const SignInForm = () => {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [signingIn, setSigningIn] = useState(false)

  const handleSignIn = async (event) => {
    event.preventDefault()
    setError("")
    setSigningIn(true)
    try {
      // Sign out when the tab closes, in case the computer is shared.
      await setPersistence(auth, browserSessionPersistence)
      await signInWithEmailAndPassword(auth, email, password)
    } catch (err) {
      console.log(err)
      setError(err.code === "auth/network-request-failed"
        ? "Could not connect. Check your internet connection."
        : "Could not sign in. Check the email and password.")
      setSigningIn(false)
    }
  }

  return (
    <div className="contact-inputs">
      <form className="form-inputs" onSubmit={handleSignIn}>
        <label htmlFor="admin-email">Email</label>
        <input id="admin-email" type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} />
        <label htmlFor="admin-password">Password</label>
        <input id="admin-password" type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} />
        <button type="submit" className="submit-btn" disabled={signingIn}>{signingIn ? "Signing in..." : "Sign in"}</button>
        {error && <p role="alert">{error}</p>}
      </form>
    </div>
  )
}

// Access is decided by firestore.rules. This page only shows the result.
const EnquiryList = () => {
  const [enquiries, setEnquiries] = useState(null)
  const [error, setError] = useState("")

  useEffect(() => onSnapshot(
    collection(firestore, "users"),
    (snapshot) => setEnquiries(snapshot.docs.map((doc) => ({ ...doc.data(), id: doc.id }))),
    (err) => {
      console.log(err)
      setEnquiries(null)
      setError(err.code === "permission-denied"
        ? "This account is not allowed to view enquiries."
        : "Could not load enquiries.")
    }
  ), [])

  if (error) return <p role="alert">{error}</p>
  if (!enquiries) return <p>Loading...</p>
  if (enquiries.length === 0) return <p>No enquiries yet.</p>

  return (
    <div className="users-data">
      <div className="items">
        {enquiries.map((item, i) => (
          <UsersCard key={item.id} index={i + 1} name={item.name} email={item.email} message={item.message} mobileNo={item.mobNo} />
        ))}
      </div>
    </div>
  )
}

const Admin = () => {
  // undefined until Firebase has checked for an existing session.
  const [user, setUser] = useState(undefined)

  useEffect(() => onAuthStateChanged(auth, setUser), [])

  return (
    <>
      <Head>
        <title>Admin</title>
        <meta name="robots" content="noindex" />
      </Head>
      <div className="contact-form">
        <div className="form-title">
          <h3>Enquiries</h3>
        </div>
        {user === undefined && <p>Loading...</p>}
        {user === null && <SignInForm />}
        {user && <>
          <div className="contact-inputs">
            <button type="button" className="submit-btn" onClick={() => signOut(auth)}>Sign out</button>
          </div>
          <EnquiryList key={user.uid} />
        </>}
      </div>
    </>
  )
}

export default Admin
