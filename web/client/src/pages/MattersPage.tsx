import { Bookmark, CheckCircle2, Circle, Download, ExternalLink, Plus, Trash2, Upload } from "lucide-react";
import { useEffect, useState } from "react";
import { useApp } from "../contexts/AppContext";
import {
  addReminder,
  createMatter,
  createTrackedCase,
  deleteBookmark,
  deleteLegalDocument,
  deleteMatter,
  deleteReminder,
  deleteTrackedCase,
  subscribeCollection,
  toggleReminder,
  updateMatter,
  uploadUserStorageFile
} from "../lib/firestoreRepo";
import type {
  CourtLevel,
  LegalBookmark,
  LegalDocumentRecord,
  LegalMatter,
  LegalReminder,
  MatterStatus,
  TrackedCase
} from "../lib/types";

type TabKey = "matters" | "cases" | "docs" | "saved";

const COURT_PORTALS: Record<CourtLevel, string> = {
  DISTRICT: "https://services.ecourts.gov.in/",
  HIGH_COURT: "https://hcservices.ecourts.gov.in/",
  SUPREME_COURT: "https://www.sci.gov.in/",
  TRIBUNAL: "https://njdg.ecourts.gov.in/"
};

export function MattersPage() {
  const { user, firebaseReady, jurisdiction, showToast, setAuthModalOpen } = useApp();
  const [tab, setTab] = useState<TabKey>("matters");

  const [matters, setMatters] = useState<LegalMatter[]>([]);
  const [cases, setCases] = useState<TrackedCase[]>([]);
  const [docs, setDocs] = useState<LegalDocumentRecord[]>([]);
  const [reminders, setReminders] = useState<LegalReminder[]>([]);
  const [bookmarks, setBookmarks] = useState<LegalBookmark[]>([]);

  // New matter form
  const [showMatterForm, setShowMatterForm] = useState(false);
  const [mTitle, setMTitle] = useState("");
  const [mCat, setMCat] = useState("Civil / Contract");
  const [mDesc, setMDesc] = useState("");

  // New case form
  const [showCaseForm, setShowCaseForm] = useState(false);
  const [cNumber, setCNumber] = useState("");
  const [cCnr, setCCnr] = useState("");
  const [cTitle, setCTitle] = useState("");
  const [cCourt, setCCourt] = useState("");
  const [cLevel, setCLevel] = useState<CourtLevel>("DISTRICT");
  const [cHearing, setCHearing] = useState("");
  const [cStatus, setCStatus] = useState("Pending");

  // New reminder form
  const [showRemForm, setShowRemForm] = useState(false);
  const [rTitle, setRTitle] = useState("");
  const [rDue, setRDue] = useState("");
  const [rNotes, setRNotes] = useState("");

  // Storage upload
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (!user || !firebaseReady) return;
    const u1 = subscribeCollection<LegalMatter>(user.uid, "matters", setMatters);
    const u2 = subscribeCollection<TrackedCase>(user.uid, "trackedCases", setCases);
    const u3 = subscribeCollection<LegalDocumentRecord>(user.uid, "documents", setDocs);
    const u4 = subscribeCollection<LegalReminder>(user.uid, "reminders", setReminders);
    const u5 = subscribeCollection<LegalBookmark>(user.uid, "bookmarks", setBookmarks);
    return () => {
      u1();
      u2();
      u3();
      u4();
      u5();
    };
  }, [user, firebaseReady]);

  if (!user) {
    return (
      <div className="card empty-state">
        <img src="/icons/empty-matters.jpg" alt="Private legal matters vault" />
        <h1 className="h2">Private Case &amp; Matter Workspace</h1>
        <p className="muted" style={{ maxWidth: 460, margin: 0 }}>
          Sign in to save legal matters, track hearing dates, store analyzed documents, manage reminders,
          and bookmark statutory sections privately under your account.
        </p>
        <button type="button" className="btn btn-primary" onClick={() => setAuthModalOpen(true)}>
          Sign In / Create Account
        </button>
      </div>
    );
  }

  return (
    <div className="stack">
      <div className="row-between">
        <h1 className="h1">My Matters &amp; Cases</h1>
        <span className="badge badge-success">Private Owner-Only Vault</span>
      </div>

      <div className="tabs" role="tablist">
        <button type="button" className={`tab-btn ${tab === "matters" ? "active" : ""}`} onClick={() => setTab("matters")}>
          Matters ({matters.length})
        </button>
        <button type="button" className={`tab-btn ${tab === "cases" ? "active" : ""}`} onClick={() => setTab("cases")}>
          Court Tracker ({cases.length})
        </button>
        <button type="button" className={`tab-btn ${tab === "docs" ? "active" : ""}`} onClick={() => setTab("docs")}>
          Docs &amp; Drafts ({docs.length})
        </button>
        <button type="button" className={`tab-btn ${tab === "saved" ? "active" : ""}`} onClick={() => setTab("saved")}>
          Alerts &amp; Saved ({reminders.length + bookmarks.length})
        </button>
      </div>

      {tab === "matters" && (
        <div className="stack">
          <div className="row-between">
            <span className="subtle">Personal legal records &amp; notes</span>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => setShowMatterForm((v) => !v)}>
              <Plus size={15} /> Add Matter
            </button>
          </div>
          {showMatterForm && (
            <form
              className="card stack-sm"
              onSubmit={async (e) => {
                e.preventDefault();
                await createMatter(user.uid, {
                  title: mTitle,
                  category: mCat,
                  jurisdiction,
                  status: "OPEN",
                  description: mDesc,
                  timelineEntries: [`${new Date().toLocaleDateString("en-IN")}: Created matter record`],
                  evidenceChecklist: []
                });
                setMTitle("");
                setMDesc("");
                setShowMatterForm(false);
                showToast("Matter added.", "success");
              }}
            >
              <input className="input" required placeholder="Matter title" value={mTitle} onChange={(e) => setMTitle(e.target.value)} />
              <select className="select" value={mCat} onChange={(e) => setMCat(e.target.value)}>
                <option>Civil / Contract</option>
                <option>Employment / Salary</option>
                <option>Tenancy / Deposit</option>
                <option>Property / Boundary</option>
                <option>Criminal / FIR</option>
                <option>Consumer</option>
                <option>Family</option>
                <option>Cyber Fraud</option>
              </select>
              <textarea className="textarea" required placeholder="Description & key facts" value={mDesc} onChange={(e) => setMDesc(e.target.value)} />
              <button type="submit" className="btn btn-primary">Save Matter</button>
            </form>
          )}
          {matters.length === 0 ? (
            <div className="card empty-state">
              <img src="/icons/empty-matters.jpg" alt="No matters" />
              <div className="muted">No saved legal matters yet. Add one above or save an AI consultation.</div>
            </div>
          ) : (
            matters.map((m) => (
              <div key={m.id} className="card stack-sm">
                <div className="row-between">
                  <div>
                    <h3 className="h3">{m.title}</h3>
                    <div className="subtle">{m.category} &bull; {m.jurisdiction}</div>
                  </div>
                  <div className="row">
                    <select
                      className="select"
                      style={{ width: "auto", padding: "6px 10px", fontSize: "0.82rem" }}
                      value={m.status}
                      disabled={m.status === "CLOSED"}
                      onChange={async (e) => {
                        await updateMatter(user.uid, m.id, { status: e.target.value as MatterStatus });
                        showToast("Status updated.", "success");
                      }}
                    >
                      <option value="OPEN">Open</option>
                      <option value="IN_REVIEW">In Review</option>
                      <option value="RESOLVED">Resolved</option>
                      <option value="CLOSED">Closed</option>
                    </select>
                    <button type="button" className="icon-btn" aria-label="Delete matter" onClick={() => deleteMatter(user.uid, m.id)}>
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
                <p className="muted" style={{ margin: 0, fontSize: "0.9rem" }}>{m.description}</p>
              </div>
            ))
          )}
        </div>
      )}

      {tab === "cases" && (
        <div className="stack">
          <div className="banner banner-warning">
            Case entries below are <strong>manually maintained records</strong>. Always verify live hearing dates,
            cause lists, and court orders directly on the official eCourts / High Court / Supreme Court portal links.
          </div>
          <div className="row-between">
            <span className="subtle">Track CNR, hearings &amp; orders</span>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => setShowCaseForm((v) => !v)}>
              <Plus size={15} /> Track Case
            </button>
          </div>
          {showCaseForm && (
            <form
              className="card stack-sm"
              onSubmit={async (e) => {
                e.preventDefault();
                await createTrackedCase(user.uid, {
                  cnrNumber: cCnr || undefined,
                  caseNumber: cNumber,
                  caseTitle: cTitle,
                  courtName: cCourt,
                  courtLevel: cLevel,
                  nextHearingDate: cHearing || undefined,
                  currentStatus: cStatus,
                  officialSourceUrl: COURT_PORTALS[cLevel],
                  timelineLogs: [`${new Date().toLocaleDateString("en-IN")}: Added manually`]
                });
                setCNumber("");
                setCCnr("");
                setCTitle("");
                setCCourt("");
                setCHearing("");
                setShowCaseForm(false);
                showToast("Case record saved.", "success");
              }}
            >
              <div className="grid-2">
                <input className="input" required placeholder="Case Number (e.g., OS 123/2026)" value={cNumber} onChange={(e) => setCNumber(e.target.value)} />
                <input className="input" placeholder="CNR Number (optional 16-digit)" value={cCnr} onChange={(e) => setCCnr(e.target.value)} />
                <input className="input" required placeholder="Case Title (Party A vs Party B)" value={cTitle} onChange={(e) => setCTitle(e.target.value)} />
                <input className="input" required placeholder="Court Name" value={cCourt} onChange={(e) => setCCourt(e.target.value)} />
                <select className="select" value={cLevel} onChange={(e) => setCLevel(e.target.value as CourtLevel)}>
                  <option value="DISTRICT">District / Trial Court</option>
                  <option value="HIGH_COURT">High Court</option>
                  <option value="SUPREME_COURT">Supreme Court of India</option>
                  <option value="TRIBUNAL">Consumer / RERA / Tribunal</option>
                </select>
                <input className="input" type="date" value={cHearing} onChange={(e) => setCHearing(e.target.value)} />
              </div>
              <input className="input" placeholder="Current Status" value={cStatus} onChange={(e) => setCStatus(e.target.value)} />
              <button type="submit" className="btn btn-primary">Save Court Record</button>
            </form>
          )}
          {cases.length === 0 ? (
            <div className="card empty-state"><div className="muted">No tracked cases yet.</div></div>
          ) : (
            cases.map((c) => (
              <div key={c.id} className="card stack-sm">
                <div className="row-between">
                  <div>
                    <h3 className="h3">{c.caseTitle}</h3>
                    <div className="subtle">{c.caseNumber} {c.cnrNumber ? `• CNR: ${c.cnrNumber}` : ""} &bull; {c.courtName}</div>
                  </div>
                  <button type="button" className="icon-btn" aria-label="Delete case" onClick={() => deleteTrackedCase(user.uid, c.id)}>
                    <Trash2 size={15} />
                  </button>
                </div>
                <div className="row">
                  <span className="badge badge-primary">{c.currentStatus}</span>
                  <span className="badge badge-gold">Manual Entry</span>
                  {c.nextHearingDate && <span className="badge">Next Hearing: {c.nextHearingDate}</span>}
                </div>
                <a href={c.officialSourceUrl} target="_blank" rel="noopener noreferrer" className="row" style={{ gap: 5, fontSize: "0.84rem" }}>
                  Verify live status on official court portal <ExternalLink size={13} />
                </a>
              </div>
            ))
          )}
        </div>
      )}

      {tab === "docs" && (
        <div className="stack">
          <div className="row-between">
            <span className="subtle">Saved document analyses, drafts &amp; cloud files</span>
            <label className="btn btn-secondary btn-sm">
              {uploading ? <span className="spinner" /> : <Upload size={15} />}
              Upload to Vault
              <input
                type="file"
                hidden
                accept=".pdf,.docx,.txt,image/*"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  if (file.size > 10 * 1024 * 1024) {
                    showToast("Max file size is 10 MB.", "danger");
                    return;
                  }
                  setUploading(true);
                  try {
                    await uploadUserStorageFile(user.uid, file);
                    showToast("File uploaded privately to Firebase Storage.", "success");
                  } catch (err) {
                    showToast(err instanceof Error ? err.message : "Upload failed.", "danger");
                  } finally {
                    setUploading(false);
                    e.target.value = "";
                  }
                }}
              />
            </label>
          </div>
          {docs.length === 0 ? (
            <div className="card empty-state"><div className="muted">No saved analyses or drafts yet.</div></div>
          ) : (
            docs.map((d) => (
              <div key={d.id} className="card stack-sm">
                <div className="row-between">
                  <div>
                    <h3 className="h3">{d.title}</h3>
                    <span className="badge badge-primary">{d.kind}</span> <span className="subtle">{d.documentType}</span>
                  </div>
                  <div className="row">
                    <button
                      type="button"
                      className="icon-btn"
                      aria-label="Download text"
                      onClick={() => {
                        const blob = new Blob([d.extractedOrDraftText], { type: "text/plain" });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement("a");
                        a.href = url;
                        a.download = `${d.title.replace(/\s+/g, "_")}.txt`;
                        a.click();
                        URL.revokeObjectURL(url);
                      }}
                    >
                      <Download size={15} />
                    </button>
                    <button type="button" className="icon-btn" aria-label="Delete document" onClick={() => deleteLegalDocument(user.uid, d.id)}>
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
                <div className="draft-box" style={{ maxHeight: 160, overflowY: "auto" }}>{d.extractedOrDraftText}</div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === "saved" && (
        <div className="stack">
          <div className="row-between">
            <h2 className="h2">Reminders &amp; Deadlines</h2>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => setShowRemForm((v) => !v)}>
              <Plus size={15} /> Add Reminder
            </button>
          </div>
          {showRemForm && (
            <form
              className="card stack-sm"
              onSubmit={async (e) => {
                e.preventDefault();
                await addReminder(user.uid, {
                  title: rTitle,
                  dueDateText: rDue,
                  notes: rNotes || undefined,
                  sourceType: "USER_REMINDER",
                  completed: false
                });
                setRTitle("");
                setRDue("");
                setRNotes("");
                setShowRemForm(false);
                showToast("Reminder added.", "success");
              }}
            >
              <input className="input" required placeholder="Reminder title" value={rTitle} onChange={(e) => setRTitle(e.target.value)} />
              <input className="input" required type="date" value={rDue} onChange={(e) => setRDue(e.target.value)} />
              <input className="input" placeholder="Notes (optional)" value={rNotes} onChange={(e) => setRNotes(e.target.value)} />
              <button type="submit" className="btn btn-primary">Save Reminder</button>
            </form>
          )}
          {reminders.map((r) => (
            <div key={r.id} className="card row-between">
              <button
                type="button"
                className="row"
                style={{ border: 0, background: "transparent", cursor: "pointer", color: "var(--text)", textAlign: "left" }}
                onClick={() => toggleReminder(user.uid, r.id, !r.completed)}
              >
                {r.completed ? <CheckCircle2 size={20} color="var(--success)" /> : <Circle size={20} />}
                <span>
                  <strong style={{ textDecoration: r.completed ? "line-through" : "none" }}>{r.title}</strong>
                  <div className="subtle">Due: {r.dueDateText} {r.notes ? `• ${r.notes}` : ""}</div>
                </span>
              </button>
              <button type="button" className="icon-btn" aria-label="Delete reminder" onClick={() => deleteReminder(user.uid, r.id)}>
                <Trash2 size={15} />
              </button>
            </div>
          ))}

          <h2 className="h2" style={{ marginTop: 10 }}>Bookmarked Sections &amp; Judgments</h2>
          {bookmarks.length === 0 ? (
            <div className="card empty-state"><Bookmark size={22} /><div className="muted">No bookmarks yet.</div></div>
          ) : (
            bookmarks.map((b) => (
              <div key={b.id} className="card stack-sm">
                <div className="row-between">
                  <div>
                    <span className="badge badge-primary">{b.bookmarkType}</span>
                    <h3 className="h3" style={{ marginTop: 4 }}>{b.title}</h3>
                    <div className="subtle">{b.citationOrAct}</div>
                  </div>
                  <button type="button" className="icon-btn" aria-label="Delete bookmark" onClick={() => deleteBookmark(user.uid, b.id)}>
                    <Trash2 size={15} />
                  </button>
                </div>
                <p className="muted" style={{ margin: 0, fontSize: "0.9rem" }}>{b.summary}</p>
                <a href={b.officialUrl} target="_blank" rel="noopener noreferrer" className="row" style={{ gap: 5, fontSize: "0.84rem" }}>
                  Open Official Portal <ExternalLink size={13} />
                </a>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
