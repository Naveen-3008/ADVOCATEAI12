import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  type Unsubscribe
} from "firebase/firestore";
import { deleteObject, getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { db, storage } from "./firebase";
import type {
  ChatMessage,
  Conversation,
  LegalBookmark,
  LegalDocumentRecord,
  LegalMatter,
  LegalReminder,
  NyayaLanguageCode,
  TrackedCase,
  UserProfile
} from "./types";

function requireDb() {
  if (!db) throw new Error("Firebase Firestore is not configured yet.");
  return db;
}

export async function ensureUserProfile(
  uid: string,
  displayName: string,
  email?: string
): Promise<void> {
  const firestore = requireDb();
  const userRef = doc(firestore, "users", uid);
  const payload: Record<string, unknown> = {
    userId: uid,
    displayName: (displayName || "Citizen").slice(0, 100),
    preferredLanguage: "EN",
    jurisdictionState: "Tamil Nadu",
    hearingRemindersEnabled: true,
    caseStatusAlertsEnabled: true,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  };
  if (email) payload.email = email.slice(0, 150);
  await setDoc(userRef, payload, { merge: false }).catch(async () => {
    await updateDoc(userRef, {
      displayName: (displayName || "Citizen").slice(0, 100),
      ...(email ? { email: email.slice(0, 150) } : {}),
      updatedAt: serverTimestamp()
    });
  });
}

export function subscribeUserProfile(uid: string, cb: (p: UserProfile | null) => void): Unsubscribe {
  const firestore = requireDb();
  return onSnapshot(doc(firestore, "users", uid), (snap) => {
    cb(snap.exists() ? (snap.data() as UserProfile) : null);
  });
}

export async function updateUserProfile(
  uid: string,
  updates: Partial<
    Pick<
      UserProfile,
      "displayName" | "preferredLanguage" | "jurisdictionState" | "hearingRemindersEnabled" | "caseStatusAlertsEnabled"
    >
  >
) {
  await updateDoc(doc(requireDb(), "users", uid), {
    ...updates,
    updatedAt: serverTimestamp()
  });
}

export function subscribeCollection<T>(
  uid: string,
  subcollection: "conversations" | "matters" | "trackedCases" | "documents" | "reminders" | "bookmarks",
  cb: (items: T[]) => void
): Unsubscribe {
  const q = query(collection(requireDb(), "users", uid, subcollection), orderBy("updatedAt", "desc"));
  return onSnapshot(q, (snap) => {
    cb(snap.docs.map((d) => ({ id: d.id, ...(d.data() as object) }) as T));
  });
}

export function subscribeMessages(
  uid: string,
  conversationId: string,
  cb: (msgs: ChatMessage[]) => void
): Unsubscribe {
  const q = query(
    collection(requireDb(), "users", uid, "conversations", conversationId, "messages"),
    orderBy("createdAt", "asc")
  );
  return onSnapshot(q, (snap) => {
    cb(snap.docs.map((d) => ({ id: d.id, ...(d.data() as object) }) as ChatMessage));
  });
}

export async function createConversation(
  uid: string,
  title: string,
  topic: string,
  languageCode: NyayaLanguageCode
): Promise<string> {
  const res = await addDoc(collection(requireDb(), "users", uid, "conversations"), {
    userId: uid,
    title: title.slice(0, 200) || "Legal Consultation",
    topic: topic.slice(0, 80) || "General Legal Query",
    languageCode,
    messageCount: 0,
    lastMessagePreview: "",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  });
  return res.id;
}

export async function addChatMessage(
  uid: string,
  conversationId: string,
  role: "user" | "model",
  text: string,
  languageCode: NyayaLanguageCode,
  nextMessageCount: number
) {
  const firestore = requireDb();
  await addDoc(collection(firestore, "users", uid, "conversations", conversationId, "messages"), {
    userId: uid,
    role,
    text: text.slice(0, 20000),
    languageCode,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  });
  await updateDoc(doc(firestore, "users", uid, "conversations", conversationId), {
    messageCount: Math.min(1000, nextMessageCount),
    lastMessagePreview: text.slice(0, 480),
    languageCode,
    updatedAt: serverTimestamp()
  });
}

export async function updateConversationSummary(uid: string, conversationId: string, summary: string) {
  await updateDoc(doc(requireDb(), "users", uid, "conversations", conversationId), {
    summary: summary.slice(0, 2000),
    updatedAt: serverTimestamp()
  });
}

export async function deleteConversation(uid: string, conversationId: string) {
  const firestore = requireDb();
  const msgsSnap = await getDocs(collection(firestore, "users", uid, "conversations", conversationId, "messages"));
  await Promise.all(msgsSnap.docs.map((d) => deleteDoc(d.ref)));
  await deleteDoc(doc(firestore, "users", uid, "conversations", conversationId));
}

export async function createMatter(
  uid: string,
  matter: Omit<LegalMatter, "id" | "userId" | "createdAt" | "updatedAt">
) {
  await addDoc(collection(requireDb(), "users", uid, "matters"), {
    userId: uid,
    title: matter.title.slice(0, 200),
    category: matter.category.slice(0, 80) || "General",
    jurisdiction: matter.jurisdiction.slice(0, 100) || "Tamil Nadu",
    status: matter.status || "OPEN",
    description: matter.description.slice(0, 8000),
    ...(matter.parties ? { parties: matter.parties.slice(0, 1000) } : {}),
    ...(matter.applicableLaws ? { applicableLaws: matter.applicableLaws.slice(0, 4000) } : {}),
    ...(matter.strengths ? { strengths: matter.strengths.slice(0, 4000) } : {}),
    ...(matter.weaknesses ? { weaknesses: matter.weaknesses.slice(0, 4000) } : {}),
    ...(matter.nextSteps ? { nextSteps: matter.nextSteps.slice(0, 4000) } : {}),
    ...(matter.personalNotes ? { personalNotes: matter.personalNotes.slice(0, 8000) } : {}),
    timelineEntries: (matter.timelineEntries || []).slice(0, 30),
    evidenceChecklist: (matter.evidenceChecklist || []).slice(0, 40),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  });
}

export async function updateMatter(
  uid: string,
  matterId: string,
  updates: Partial<Omit<LegalMatter, "id" | "userId" | "createdAt" | "updatedAt">>
) {
  await updateDoc(doc(requireDb(), "users", uid, "matters", matterId), {
    ...updates,
    updatedAt: serverTimestamp()
  });
}

export async function deleteMatter(uid: string, matterId: string) {
  await deleteDoc(doc(requireDb(), "users", uid, "matters", matterId));
}

export async function createTrackedCase(
  uid: string,
  c: Omit<TrackedCase, "id" | "userId" | "createdAt" | "updatedAt">
) {
  await addDoc(collection(requireDb(), "users", uid, "trackedCases"), {
    userId: uid,
    ...(c.cnrNumber ? { cnrNumber: c.cnrNumber.slice(0, 32) } : {}),
    caseNumber: c.caseNumber.slice(0, 64),
    caseTitle: c.caseTitle.slice(0, 250),
    courtName: c.courtName.slice(0, 200),
    courtLevel: c.courtLevel,
    ...(c.caseType ? { caseType: c.caseType.slice(0, 80) } : {}),
    ...(c.petitioner ? { petitioner: c.petitioner.slice(0, 200) } : {}),
    ...(c.respondent ? { respondent: c.respondent.slice(0, 200) } : {}),
    ...(c.advocateName ? { advocateName: c.advocateName.slice(0, 200) } : {}),
    ...(c.filingDate ? { filingDate: c.filingDate.slice(0, 40) } : {}),
    ...(c.nextHearingDate ? { nextHearingDate: c.nextHearingDate.slice(0, 40) } : {}),
    currentStatus: c.currentStatus.slice(0, 150) || "Pending",
    ...(c.currentStage ? { currentStage: c.currentStage.slice(0, 150) } : {}),
    officialSourceUrl: c.officialSourceUrl.slice(0, 500) || "https://services.ecourts.gov.in/",
    verificationNote: (
      c.verificationNote ||
      "Manually entered record. Verify live hearing dates and orders on the official eCourts / Court portal."
    ).slice(0, 1000),
    ...(c.lastVerifiedAtText ? { lastVerifiedAtText: c.lastVerifiedAtText.slice(0, 80) } : {}),
    ...(c.availableOrdersSummary ? { availableOrdersSummary: c.availableOrdersSummary.slice(0, 1000) } : {}),
    timelineLogs: (c.timelineLogs || []).slice(0, 50),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  });
}

export async function updateTrackedCase(
  uid: string,
  caseId: string,
  updates: Partial<Omit<TrackedCase, "id" | "userId" | "createdAt" | "updatedAt">>
) {
  await updateDoc(doc(requireDb(), "users", uid, "trackedCases", caseId), {
    ...updates,
    updatedAt: serverTimestamp()
  });
}

export async function deleteTrackedCase(uid: string, caseId: string) {
  await deleteDoc(doc(requireDb(), "users", uid, "trackedCases", caseId));
}

export async function saveLegalDocument(
  uid: string,
  record: Omit<LegalDocumentRecord, "id" | "userId" | "createdAt" | "updatedAt">
) {
  await addDoc(collection(requireDb(), "users", uid, "documents"), {
    userId: uid,
    title: record.title.slice(0, 200),
    kind: record.kind,
    documentType: record.documentType.slice(0, 100),
    ...(record.sourceFileName ? { sourceFileName: record.sourceFileName.slice(0, 255) } : {}),
    extractedOrDraftText: record.extractedOrDraftText.slice(0, 30000) || "(empty)",
    ...(record.summary ? { summary: record.summary.slice(0, 8000) } : {}),
    ...(record.identifiedSections ? { identifiedSections: record.identifiedSections.slice(0, 4000) } : {}),
    ...(record.risksAndDeadlines ? { risksAndDeadlines: record.risksAndDeadlines.slice(0, 4000) } : {}),
    ...(record.questionsForAdvocate ? { questionsForAdvocate: record.questionsForAdvocate.slice(0, 4000) } : {}),
    draftVerifiedDisclaimer: Boolean(record.draftVerifiedDisclaimer),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  });
}

export async function deleteLegalDocument(uid: string, docId: string) {
  await deleteDoc(doc(requireDb(), "users", uid, "documents", docId));
}

export async function uploadUserStorageFile(uid: string, file: File): Promise<string | null> {
  if (!storage) return null;
  const safeName = file.name.replace(/[^a-zA-Z0-9._\-]/g, "_").slice(0, 100);
  const path = `users/${uid}/documents/${Date.now()}_${safeName}`;
  const storageRef = ref(storage, path);
  await uploadBytes(storageRef, file, { contentType: file.type });
  return getDownloadURL(storageRef);
}

export async function deleteUserStoragePath(storagePath: string) {
  if (!storage) return;
  await deleteObject(ref(storage, storagePath));
}

export async function addReminder(
  uid: string,
  r: Omit<LegalReminder, "id" | "userId" | "createdAt" | "updatedAt">
) {
  await addDoc(collection(requireDb(), "users", uid, "reminders"), {
    userId: uid,
    title: r.title.slice(0, 200),
    ...(r.notes ? { notes: r.notes.slice(0, 1000) } : {}),
    dueDateText: r.dueDateText.slice(0, 40),
    sourceType: r.sourceType,
    ...(r.linkedCaseId ? { linkedCaseId: r.linkedCaseId.slice(0, 128) } : {}),
    completed: Boolean(r.completed),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  });
}

export async function toggleReminder(uid: string, reminderId: string, completed: boolean) {
  await updateDoc(doc(requireDb(), "users", uid, "reminders", reminderId), {
    completed,
    updatedAt: serverTimestamp()
  });
}

export async function deleteReminder(uid: string, reminderId: string) {
  await deleteDoc(doc(requireDb(), "users", uid, "reminders", reminderId));
}

export async function addBookmark(
  uid: string,
  b: Omit<LegalBookmark, "id" | "userId" | "createdAt" | "updatedAt">
) {
  await addDoc(collection(requireDb(), "users", uid, "bookmarks"), {
    userId: uid,
    bookmarkType: b.bookmarkType,
    title: b.title.slice(0, 250),
    ...(b.subtitle ? { subtitle: b.subtitle.slice(0, 250) } : {}),
    citationOrAct: b.citationOrAct.slice(0, 200),
    summary: b.summary.slice(0, 4000),
    officialUrl: b.officialUrl.slice(0, 500) || "https://www.indiacode.nic.in/",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  });
}

export async function deleteBookmark(uid: string, bookmarkId: string) {
  await deleteDoc(doc(requireDb(), "users", uid, "bookmarks", bookmarkId));
}

export async function exportAllUserData(uid: string): Promise<string> {
  const firestore = requireDb();
  const names = ["conversations", "matters", "trackedCases", "documents", "reminders", "bookmarks"] as const;
  const output: Record<string, unknown> = { exportedAt: new Date().toISOString(), userId: uid };
  for (const name of names) {
    const snap = await getDocs(collection(firestore, "users", uid, name));
    output[name] = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  }
  return JSON.stringify(output, null, 2);
}

export async function deleteAllUserData(uid: string) {
  const firestore = requireDb();
  const convSnap = await getDocs(collection(firestore, "users", uid, "conversations"));
  for (const convDoc of convSnap.docs) {
    const msgsSnap = await getDocs(collection(firestore, "users", uid, "conversations", convDoc.id, "messages"));
    await Promise.all(msgsSnap.docs.map((m) => deleteDoc(m.ref)));
    await deleteDoc(convDoc.ref);
  }
  for (const name of ["matters", "trackedCases", "documents", "reminders", "bookmarks"] as const) {
    const snap = await getDocs(collection(firestore, "users", uid, name));
    await Promise.all(snap.docs.map((d) => deleteDoc(d.ref)));
  }
  await deleteDoc(doc(firestore, "users", uid));
}
