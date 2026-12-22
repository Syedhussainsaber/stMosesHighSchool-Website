import { readFileSync } from "node:fs"
import { after, before, beforeEach, describe, test } from "node:test"
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
} from "@firebase/rules-unit-testing"
import {
  addDoc, collection, deleteDoc, doc, getDoc, getDocs, setDoc, updateDoc,
} from "firebase/firestore"

const ADMIN_UID = "admin-uid"
const enquiry = {
  name: "Test Parent",
  email: "parent@example.com",
  mobNo: "9876543210",
  message: "Is admission open?",
}

let env, visitor, stranger, admin

before(async () => {
  // A demo- project ID can never reach a live Firebase project.
  env = await initializeTestEnvironment({
    projectId: "demo-stmoses",
    firestore: { rules: readFileSync(new URL("../firestore.rules", import.meta.url), "utf8") },
  })
  visitor = env.unauthenticatedContext().firestore()
  stranger = env.authenticatedContext("stranger-uid", {
    email: "school.st.moses@gmail.com",
    email_verified: true,
  }).firestore()
  admin = env.authenticatedContext(ADMIN_UID).firestore()
})

beforeEach(async () => {
  await env.clearFirestore()
  await env.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore()
    await setDoc(doc(db, "admins", ADMIN_UID), {})
    await setDoc(doc(db, "users", "existing"), enquiry)
  })
})

after(() => env?.cleanup())

describe("creating enquiries", () => {
  test("visitors can send a valid enquiry", () =>
    assertSucceeds(addDoc(collection(visitor, "users"), enquiry)))
  test("the message may be empty", () =>
    assertSucceeds(addDoc(collection(visitor, "users"), { ...enquiry, message: "" })))
  test("values at the length limits are accepted", () =>
    assertSucceeds(addDoc(collection(visitor, "users"), {
      ...enquiry, name: "n".repeat(100), message: "m".repeat(2000),
    })))

  const { message, ...withoutMessage } = enquiry
  const invalid = {
    "missing field": withoutMessage,
    "extra field": { ...enquiry, admin: true },
    "empty name": { ...enquiry, name: "" },
    "blank name": { ...enquiry, name: "   " },
    "long name": { ...enquiry, name: "n".repeat(101) },
    "non-string name": { ...enquiry, name: 5 },
    "malformed email": { ...enquiry, email: "not-an-email" },
    "long email": { ...enquiry, email: `${"e".repeat(250)}@a.co` },
    "short mobile": { ...enquiry, mobNo: "12345" },
    "non-digit mobile": { ...enquiry, mobNo: "98765abcde" },
    "numeric mobile": { ...enquiry, mobNo: 9876543210 },
    "long message": { ...enquiry, message: "m".repeat(2001) },
    "non-string message": { ...enquiry, message: { a: 1 } },
  }
  for (const [label, data] of Object.entries(invalid)) {
    test(`rejects ${label}`, () => assertFails(addDoc(collection(visitor, "users"), data)))
  }
})

describe("reading enquiries", () => {
  test("visitors cannot list", () => assertFails(getDocs(collection(visitor, "users"))))
  test("visitors cannot get one", () => assertFails(getDoc(doc(visitor, "users", "existing"))))
  test("other signed-in accounts cannot list, whatever their email", () =>
    assertFails(getDocs(collection(stranger, "users"))))
  test("other signed-in accounts cannot get one", () =>
    assertFails(getDoc(doc(stranger, "users", "existing"))))
  test("the admin can list and get", async () => {
    await assertSucceeds(getDocs(collection(admin, "users")))
    await assertSucceeds(getDoc(doc(admin, "users", "existing")))
  })
})

describe("everything else is denied", () => {
  for (const [label, db] of [["visitor", () => visitor], ["stranger", () => stranger], ["admin", () => admin]]) {
    test(`${label} cannot change or delete an enquiry`, async () => {
      await assertFails(updateDoc(doc(db(), "users", "existing"), { name: "Changed" }))
      await assertFails(setDoc(doc(db(), "users", "existing"), enquiry))
      await assertFails(deleteDoc(doc(db(), "users", "existing")))
    })
    test(`${label} cannot read or write admins`, async () => {
      await assertFails(getDoc(doc(db(), "admins", ADMIN_UID)))
      await assertFails(setDoc(doc(db(), "admins", "stranger-uid"), {}))
    })
    test(`${label} cannot use other collections`, async () => {
      await assertFails(getDocs(collection(db(), "other")))
      await assertFails(addDoc(collection(db(), "other"), enquiry))
    })
  }
})
