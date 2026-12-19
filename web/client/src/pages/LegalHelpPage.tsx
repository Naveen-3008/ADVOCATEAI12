import {
  ArrowLeft,
  BookmarkPlus,
  BookOpen,
  Brain,
  Copy,
  Download,
  ExternalLink,
  FileSearch,
  FileText,
  Gavel,
  Scale,
  Search,
  Shield,
  Upload
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useApp } from "../contexts/AppContext";
import { CORE_ACTS, IPC_BNS_PAIRS, OFFICIAL_PORTALS, RIGHTS_SCENARIOS } from "../data/catalog";
import { aiApi, extractUploadedFile } from "../lib/api";
import { addBookmark, createMatter, saveLegalDocument } from "../lib/firestoreRepo";
import type { ImageAttachment } from "../lib/types";

type ToolId =
  | "hub"
  | "sections"
  | "ipc-bns"
  | "judgments"
  | "doc-analyzer"
  | "doc-generator"
  | "understand-case"
  | "rights"
  | "knowledge";

const TOOLS: Array<{ id: ToolId; title: string; desc: string; icon: typeof Search }> = [
  { id: "sections", title: "Find Legal Sections", desc: "Describe an incident to identify BNS, BNSS, BSA, IPC, civil or special law provisions.", icon: Search },
  { id: "ipc-bns", title: "IPC ↔ BNS Comparison", desc: "Compare repealed IPC 1860 sections with BNS 2023 & transitional rules.", icon: Scale },
  { id: "judgments", title: "Court Judgment Research", desc: "Search SC, High Court & District precedents with official portal verification links.", icon: Gavel },
  { id: "doc-analyzer", title: "FIR, Notice & Document Analyzer", desc: "Upload PDF, DOCX, TXT, or images to extract clauses, sections, risks & deadlines.", icon: FileSearch },
  { id: "doc-generator", title: "Legal Document Generator", desc: "Draft complaints, legal notices, RTI applications, salary demands & agreements.", icon: FileText },
  { id: "understand-case", title: "Understand My Case", desc: "Balanced strengths, weaknesses, missing evidence, remedies & procedural steps.", icon: Brain },
  { id: "rights", title: "Know Your Rights Checker", desc: "10 everyday citizen guides covering police, cyber fraud, salary, tenancy & safety.", icon: Shield },
  { id: "knowledge", title: "Indian Laws & Tamil Nadu", desc: "Core Indian Acts, TN statutes & 12 verified official government portals.", icon: BookOpen }
];

function ListBlock({ title, items }: { title: string; items?: unknown }) {
  const arr = Array.isArray(items) ? items.map(String).filter(Boolean) : [];
  if (arr.length === 0) return null;
  return (
    <div className="stack-sm" style={{ gap: 4 }}>
      <strong style={{ fontSize: "0.86rem" }}>{title}</strong>
      <ul style={{ margin: 0, paddingLeft: 20 }}>
        {arr.map((it, i) => (
          <li key={i} className="muted" style={{ fontSize: "0.9rem" }}>
            {it}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function LegalHelpPage() {
  const { user, firebaseReady, language, jurisdiction, showToast, setAuthModalOpen } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const activeTool = (searchParams.get("tool") as ToolId) || "hub";

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  // Section Finder
  const [incident, setIncident] = useState("");
  const [incidentDate, setIncidentDate] = useState("");
  const [sectionResult, setSectionResult] = useState<Record<string, unknown> | null>(null);

  // IPC-BNS
  const [ipcQuery, setIpcQuery] = useState("");
  const [ipcResult, setIpcResult] = useState<Record<string, unknown> | null>(null);

  // Judgments
  const [judgmentQuery, setJudgmentQuery] = useState("");
  const [courtFilter, setCourtFilter] = useState("Supreme Court & High Courts");
  const [judgmentResult, setJudgmentResult] = useState<Record<string, unknown> | null>(null);

  // Doc Analyzer
  const [docHint, setDocHint] = useState("FIR / Police Complaint");
  const [pastedDoc, setPastedDoc] = useState("");
  const [uploadedDocText, setUploadedDocText] = useState("");
  const [uploadedDocName, setUploadedDocName] = useState("");
  const [docImages, setDocImages] = useState<ImageAttachment[]>([]);
  const [docResult, setDocResult] = useState<Record<string, unknown> | null>(null);

  // Doc Generator
  const [draftType, setDraftType] = useState("Legal Notice");
  const [draftFacts, setDraftFacts] = useState("");
  const [draftResult, setDraftResult] = useState<Record<string, unknown> | null>(null);

  // Understand Case
  const [caseFacts, setCaseFacts] = useState("");
  const [caseResult, setCaseResult] = useState<Record<string, unknown> | null>(null);

  const openTool = (id: ToolId) => {
    setError("");
    if (id === "hub") setSearchParams({});
    else setSearchParams({ tool: id });
  };

  const runAction = async (fn: () => Promise<void>) => {
    setError("");
    setBusy(true);
    try {
      await fn();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Operation failed.";
      setError(msg);
      if (msg.toLowerCase().includes("sign in") || msg.toLowerCase().includes("authentication")) {
        setAuthModalOpen(true);
      }
    } finally {
      setBusy(false);
    }
  };

  const downloadTextFile = (filename: string, content: string) => {
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const saveBookmarkSafe = async (b: Parameters<typeof addBookmark>[1]) => {
    if (!user || !firebaseReady) {
      setAuthModalOpen(true);
      return;
    }
    try {
      await addBookmark(user.uid, b);
      showToast("Saved to Bookmarks.", "success");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not bookmark.", "danger");
    }
  };

  if (activeTool === "hub") {
    return (
      <div className="stack">
        <div className="stack-sm" style={{ gap: 4 }}>
          <h1 className="h1">Legal Help &amp; Research Engines</h1>
          <p className="muted" style={{ margin: 0 }}>
            Specialized Indian law tools grounded in statutory law and official government portals.
          </p>
        </div>

        <div className="grid-2">
          {TOOLS.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                className="card stack-sm"
                style={{ cursor: "pointer", textAlign: "left" }}
                onClick={() => openTool(t.id)}
              >
                <div className="row">
                  <span className="badge badge-primary" style={{ width: 40, height: 40, borderRadius: 12, justifyContent: "center" }}>
                    <Icon size={19} />
                  </span>
                  <span className="h3">{t.title}</span>
                </div>
                <span className="muted" style={{ fontSize: "0.9rem" }}>
                  {t.desc}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  let body: ReactNode = null;

  if (activeTool === "sections") {
    const sections = Array.isArray(sectionResult?.sections) ? (sectionResult.sections as Array<Record<string, unknown>>) : [];
    body = (
      <div className="stack">
        <div className="card stack-sm">
          <label className="field-label" htmlFor="sec-incident">Describe the incident in plain words</label>
          <textarea
            id="sec-incident"
            className="textarea"
            value={incident}
            onChange={(e) => setIncident(e.target.value)}
            placeholder="Example: A vendor took ₹45,000 advance promising goods and stopped answering calls..."
          />
          <label className="field-label" htmlFor="sec-date">When did it happen? (For BNS vs IPC transition)</label>
          <input
            id="sec-date"
            className="input"
            value={incidentDate}
            onChange={(e) => setIncidentDate(e.target.value)}
            placeholder="e.g., September 2026 or Before July 2024"
          />
          <button
            type="button"
            className="btn btn-primary"
            disabled={busy || incident.trim().length < 5}
            onClick={() =>
              runAction(async () => {
                const res = await aiApi.findSections({
                  incidentDescription: incident,
                  incidentDateNote: incidentDate || "Date not specified",
                  jurisdiction,
                  language
                });
                setSectionResult(res);
              })
            }
          >
            {busy ? <span className="spinner" /> : <Search size={16} />}
            Identify Applicable Sections
          </button>
        </div>

        {sectionResult && (
          <div className="stack">
            <div className="card stack-sm">
              <div className="badge badge-gold">Summary &amp; Civil vs Criminal</div>
              <p style={{ margin: 0 }}>{String(sectionResult.incidentSummary || "")}</p>
              <div className="banner banner-info">{String(sectionResult.civilVsCriminalNote || "")}</div>
              <ListBlock title="Clarifying Questions" items={sectionResult.clarifyingQuestions} />
              <div className="subtle"><strong>Procedure:</strong> {String(sectionResult.complaintProcedure || "")}</div>
            </div>

            {sections.map((s, idx) => (
              <div key={idx} className="card stack-sm">
                <div className="row-between">
                  <div className="row">
                    <span className="badge badge-primary">{String(s.category || "PRIMARY")}</span>
                    <span className="h3">{String(s.actName)} — {String(s.sectionNumber)}</span>
                  </div>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() =>
                      saveBookmarkSafe({
                        bookmarkType: "SECTION",
                        title: `${String(s.actName)} ${String(s.sectionNumber)}`,
                        subtitle: String(s.officialHeading || ""),
                        citationOrAct: String(s.actName || "Indian Statute"),
                        summary: String(s.simpleExplanation || s.verifiedSummary || ""),
                        officialUrl: String(s.officialSourceUrl || "https://www.indiacode.nic.in/")
                      })
                    }
                  >
                    <BookmarkPlus size={14} />
                    Bookmark
                  </button>
                </div>
                <div style={{ fontWeight: 600 }}>{String(s.officialHeading || "")}</div>
                <p className="muted" style={{ margin: 0 }}>{String(s.simpleExplanation || "")}</p>
                <div className="row">
                  <span className="badge">{String(s.cognizableStatus || "Verify")}</span>
                  <span className="badge">{String(s.bailableStatus || "Verify")}</span>
                  <span className="badge">{String(s.trialCourt || "Court")}</span>
                </div>
                <div className="subtle"><strong>Penalty / Remedy:</strong> {String(s.punishment || "")}</div>
                <ListBlock title="Relevant Evidence" items={s.relevantEvidence} />
                <a href={String(s.officialSourceUrl || "https://www.indiacode.nic.in/")} target="_blank" rel="noopener noreferrer" className="row" style={{ gap: 5, fontSize: "0.85rem" }}>
                  Verify on official portal <ExternalLink size={13} />
                </a>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  } else if (activeTool === "ipc-bns") {
    body = (
      <div className="stack">
        <div className="card stack-sm">
          <div className="row">
            <input
              className="input"
              style={{ flex: 1 }}
              value={ipcQuery}
              onChange={(e) => setIpcQuery(e.target.value)}
              placeholder="Enter IPC or BNS section (e.g., IPC 420, BNS 318, stalking, cheque)..."
            />
            <button
              type="button"
              className="btn btn-primary"
              disabled={busy || ipcQuery.trim().length < 2}
              onClick={() => runAction(async () => setIpcResult(await aiApi.compareIpcBns({ query: ipcQuery, language })))}
            >
              {busy ? <span className="spinner" /> : "Compare"}
            </button>
          </div>
        </div>

        {ipcResult && (
          <div className="card stack">
            <div className="grid-2">
              <div className="card" style={{ background: "var(--surface-soft)" }}>
                <span className="badge">Legacy IPC 1860</span>
                <h3 className="h3" style={{ marginTop: 6 }}>{String(ipcResult.ipcSection)} — {String(ipcResult.ipcHeading)}</h3>
                <p className="muted">{String(ipcResult.ipcWordingSummary)}</p>
              </div>
              <div className="card" style={{ background: "var(--primary-soft)" }}>
                <span className="badge badge-primary">Current BNS 2023</span>
                <h3 className="h3" style={{ marginTop: 6 }}>{String(ipcResult.bnsSection)} — {String(ipcResult.bnsHeading)}</h3>
                <p className="muted">{String(ipcResult.bnsWordingSummary)}</p>
              </div>
            </div>
            <ListBlock title="Key Differences" items={ipcResult.keyDifferences} />
            <div className="subtle"><strong>Punishment Comparison:</strong> {String(ipcResult.punishmentComparison)}</div>
            <div className="banner banner-info">{String(ipcResult.commencementAndTransitionNote)}</div>
          </div>
        )}

        <div className="card stack-sm">
          <h3 className="h3">Verified Quick Reference Pairs</h3>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>IPC (Pre-July 2024)</th>
                  <th>BNS (Current)</th>
                  <th>Offence</th>
                  <th>Change Summary</th>
                </tr>
              </thead>
              <tbody>
                {IPC_BNS_PAIRS.map((p) => (
                  <tr key={p.ipc}>
                    <td><strong>{p.ipc}</strong></td>
                    <td><strong>{p.bns}</strong></td>
                    <td>{p.topic}</td>
                    <td className="muted">{p.changeSummary}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  } else if (activeTool === "judgments") {
    const items = Array.isArray(judgmentResult?.judgments) ? (judgmentResult.judgments as Array<Record<string, unknown>>) : [];
    body = (
      <div className="stack">
        <div className="card stack-sm">
          <input
            className="input"
            value={judgmentQuery}
            onChange={(e) => setJudgmentQuery(e.target.value)}
            placeholder="e.g., mandatory FIR registration, arrest safeguards, unpaid salary..."
          />
          <div className="row">
            <select className="select" style={{ maxWidth: 280 }} value={courtFilter} onChange={(e) => setCourtFilter(e.target.value)}>
              <option>Supreme Court &amp; High Courts</option>
              <option>Supreme Court of India</option>
              <option>Madras High Court</option>
              <option>High Courts</option>
            </select>
            <button
              type="button"
              className="btn btn-primary"
              disabled={busy || judgmentQuery.trim().length < 3}
              onClick={() =>
                runAction(async () => setJudgmentResult(await aiApi.researchJudgments({ query: judgmentQuery, courtFilter, language })))
              }
            >
              {busy ? <span className="spinner" /> : "Search Judgments"}
            </button>
          </div>
        </div>

        {judgmentResult && (
          <div className="stack">
            <div className="banner banner-warning">{String(judgmentResult.verificationNote || "")}</div>
            {items.map((j, idx) => (
              <div key={idx} className="card stack-sm">
                <div className="row-between">
                  <div>
                    <h3 className="h3">{String(j.caseName)}</h3>
                    <div className="subtle">{String(j.court)} &bull; {String(j.decisionDate)} &bull; {String(j.citation)}</div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() =>
                      saveBookmarkSafe({
                        bookmarkType: "JUDGMENT",
                        title: String(j.caseName),
                        subtitle: String(j.court),
                        citationOrAct: String(j.citation),
                        summary: String(j.summary),
                        officialUrl: String(j.officialUrl || "https://judgments.ecourts.gov.in/")
                      })
                    }
                  >
                    <BookmarkPlus size={14} />
                    Bookmark
                  </button>
                </div>
                <p className="muted" style={{ margin: 0 }}>{String(j.summary)}</p>
                <ListBlock title="Legal Principles" items={j.legalPrinciples} />
                <a href={String(j.officialUrl || "https://judgments.ecourts.gov.in/")} target="_blank" rel="noopener noreferrer" className="row" style={{ gap: 5, fontSize: "0.85rem" }}>
                  Verify full text on official portal <ExternalLink size={13} />
                </a>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  } else if (activeTool === "doc-analyzer") {
    const handleFileUpload = async (files: FileList | null) => {
      if (!files || !files[0]) return;
      await runAction(async () => {
        const parsed = await extractUploadedFile(files[0]);
        if (parsed.kind === "image" && parsed.base64Data) {
          const mime = parsed.mimeType as "image/jpeg" | "image/png" | "image/webp";
          setDocImages((prev) => [...prev.slice(0, 3), { name: parsed.fileName, mimeType: mime, base64Data: parsed.base64Data!, previewUrl: "", sizeBytes: parsed.sizeBytes }]);
        } else if (parsed.extractedText) {
          setUploadedDocText(parsed.extractedText);
          setUploadedDocName(parsed.fileName);
        }
        showToast("File loaded for analysis.", "success");
      });
    };

    body = (
      <div className="stack">
        <div className="card stack-sm">
          <div className="row">
            {["FIR / Police Complaint", "Charge Sheet", "Legal Notice", "Rental / Contract Agreement", "Court Order / Summons"].map((h) => (
              <button key={h} type="button" className={`chip ${docHint === h ? "active" : ""}`} onClick={() => setDocHint(h)}>
                {h}
              </button>
            ))}
          </div>
          <label className="btn btn-secondary" style={{ width: "fit-content" }}>
            <Upload size={16} />
            Upload PDF / DOCX / TXT / Image
            <input type="file" hidden accept=".pdf,.docx,.txt,image/jpeg,image/png,image/webp" onChange={(e) => handleFileUpload(e.target.files)} />
          </label>
          {uploadedDocName && <span className="badge badge-gold">Loaded: {uploadedDocName}</span>}
          {docImages.length > 0 && <span className="badge badge-primary">{docImages.length} image(s) attached</span>}
          <textarea
            className="textarea"
            value={pastedDoc}
            onChange={(e) => setPastedDoc(e.target.value)}
            placeholder="Or paste text from your FIR, legal notice, contract, or court order..."
          />
          <button
            type="button"
            className="btn btn-primary"
            disabled={busy || (!pastedDoc.trim() && !uploadedDocText.trim() && docImages.length === 0)}
            onClick={() =>
              runAction(async () => {
                const res = await aiApi.analyzeDocument({
                  documentText: [uploadedDocText, pastedDoc].filter(Boolean).join("\n\n"),
                  images: docImages.map((i) => ({ mimeType: i.mimeType, base64Data: i.base64Data })),
                  documentHint: docHint,
                  language,
                  jurisdiction
                });
                setDocResult(res);
              })
            }
          >
            {busy ? <span className="spinner" /> : <FileSearch size={16} />}
            Analyze Document
          </button>
        </div>

        {docResult && (
          <div className="card stack">
            <div className="row-between">
              <h3 className="h2">{String(docResult.documentType)}</h3>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={async () => {
                  if (!user || !firebaseReady) {
                    setAuthModalOpen(true);
                    return;
                  }
                  await saveLegalDocument(user.uid, {
                    title: `${String(docResult.documentType)} Analysis`,
                    kind: "ANALYSIS",
                    documentType: String(docResult.documentType),
                    sourceFileName: uploadedDocName || undefined,
                    extractedOrDraftText: String(docResult.simpleSummary || ""),
                    summary: String(docResult.simpleSummary || ""),
                    identifiedSections: Array.isArray(docResult.recordedSections) ? docResult.recordedSections.join(", ") : "",
                    risksAndDeadlines: Array.isArray(docResult.risksAndMissingInfo) ? docResult.risksAndMissingInfo.join("\n") : "",
                    questionsForAdvocate: Array.isArray(docResult.questionsForAdvocate) ? docResult.questionsForAdvocate.join("\n") : "",
                    draftVerifiedDisclaimer: true
                  });
                  showToast("Saved analysis to Docs & Drafts.", "success");
                }}
              >
                Save to My Docs
              </button>
            </div>
            <div className="banner banner-info">{String(docResult.allegationsVsFindingsNote || "")}</div>
            <p style={{ margin: 0 }}>{String(docResult.simpleSummary || "")}</p>
            <ListBlock title="Recorded Sections" items={docResult.recordedSections} />
            <ListBlock title="Key Dates & Deadlines" items={docResult.keyDatesAndDeadlines} />
            <ListBlock title="Clauses & Obligations" items={docResult.importantClausesAndObligations} />
            <ListBlock title="Risks & Missing Info" items={docResult.risksAndMissingInfo} />
            <ListBlock title="Questions to Ask Your Advocate" items={docResult.questionsForAdvocate} />
          </div>
        )}
      </div>
    );
  } else if (activeTool === "doc-generator") {
    body = (
      <div className="stack">
        <div className="card stack-sm">
          <label className="field-label" htmlFor="draft-type">Document Type</label>
          <select id="draft-type" className="select" value={draftType} onChange={(e) => setDraftType(e.target.value)}>
            <option>Legal Notice</option>
            <option>Police Complaint / FIR Application</option>
            <option>RTI Application (Sec. 6)</option>
            <option>Salary Recovery Demand Notice</option>
            <option>Tenant Security Deposit Refund Notice</option>
            <option>Consumer Grievance Letter</option>
            <option>Rental Agreement Draft</option>
          </select>
          <label className="field-label" htmlFor="draft-facts">Key Facts, Dates &amp; Relief Requested</label>
          <textarea
            id="draft-facts"
            className="textarea"
            value={draftFacts}
            onChange={(e) => setDraftFacts(e.target.value)}
            placeholder="Describe parties, amounts, dates, and what you are requesting..."
          />
          <button
            type="button"
            className="btn btn-primary"
            disabled={busy || draftFacts.trim().length < 10}
            onClick={() =>
              runAction(async () =>
                setDraftResult(
                  await aiApi.generateDraft({
                    documentType: draftType,
                    purposeAndFacts: draftFacts,
                    jurisdiction,
                    language
                  })
                )
              )
            }
          >
            {busy ? <span className="spinner" /> : <FileText size={16} />}
            Generate Draft
          </button>
        </div>

        {draftResult && (
          <div className="card stack">
            <div className="row-between">
              <h3 className="h2">{String(draftResult.title)}</h3>
              <div className="row">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    navigator.clipboard.writeText(String(draftResult.draftContent || ""));
                    showToast("Draft copied to clipboard.", "success");
                  }}
                >
                  <Copy size={14} />
                  Copy
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => downloadTextFile(`${draftType.replace(/\s+/g, "_")}.txt`, String(draftResult.draftContent || ""))}
                >
                  <Download size={14} />
                  Download
                </button>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={async () => {
                    if (!user || !firebaseReady) {
                      setAuthModalOpen(true);
                      return;
                    }
                    await saveLegalDocument(user.uid, {
                      title: String(draftResult.title || draftType),
                      kind: "DRAFT",
                      documentType: draftType,
                      extractedOrDraftText: String(draftResult.draftContent || ""),
                      draftVerifiedDisclaimer: true
                    });
                    showToast("Draft saved to Docs & Drafts.", "success");
                  }}
                >
                  Save Draft
                </button>
              </div>
            </div>
            <div className="banner banner-warning">{String(draftResult.advocateReviewNotice || "")}</div>
            <div className="draft-box">{String(draftResult.draftContent || "")}</div>
            <div className="subtle"><strong>Sending / Filing Guidance:</strong> {String(draftResult.filingOrSendingGuidance || "")}</div>
          </div>
        )}
      </div>
    );
  } else if (activeTool === "understand-case") {
    body = (
      <div className="stack">
        <div className="card stack-sm">
          <label className="field-label" htmlFor="case-facts">Describe your dispute completely</label>
          <textarea
            id="case-facts"
            className="textarea"
            value={caseFacts}
            onChange={(e) => setCaseFacts(e.target.value)}
            placeholder="Include timeline, parties, amounts, documents available, and notices sent/received..."
          />
          <button
            type="button"
            className="btn btn-primary"
            disabled={busy || caseFacts.trim().length < 10}
            onClick={() =>
              runAction(async () => setCaseResult(await aiApi.analyzeCase({ disputeFacts: caseFacts, jurisdiction, language })))
            }
          >
            {busy ? <span className="spinner" /> : <Brain size={16} />}
            Analyze My Case
          </button>
        </div>

        {caseResult && (
          <div className="card stack">
            <div className="row-between">
              <div>
                <h3 className="h2">{String(caseResult.matterTitle)}</h3>
                <span className="badge badge-primary">{String(caseResult.category)}</span>
              </div>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={async () => {
                  if (!user || !firebaseReady) {
                    setAuthModalOpen(true);
                    return;
                  }
                  await createMatter(user.uid, {
                    title: String(caseResult.matterTitle || "Analyzed Matter"),
                    category: String(caseResult.category || "General"),
                    jurisdiction,
                    status: "IN_REVIEW",
                    description: String(caseResult.natureOfDispute || caseFacts),
                    parties: String(caseResult.partiesInvolved || ""),
                    applicableLaws: String(caseResult.applicableFramework || ""),
                    strengths: Array.isArray(caseResult.strengths) ? caseResult.strengths.join("\n") : "",
                    weaknesses: Array.isArray(caseResult.weaknesses) ? caseResult.weaknesses.join("\n") : "",
                    nextSteps: Array.isArray(caseResult.nextSteps) ? caseResult.nextSteps.join("\n") : "",
                    timelineEntries: Array.isArray(caseResult.timelineSummary) ? caseResult.timelineSummary.map(String) : [],
                    evidenceChecklist: Array.isArray(caseResult.missingEvidence) ? caseResult.missingEvidence.map(String) : []
                  });
                  showToast("Saved dossier to My Matters.", "success");
                }}
              >
                Save as Matter
              </button>
            </div>
            <p className="muted" style={{ margin: 0 }}>{String(caseResult.natureOfDispute)}</p>
            <div className="grid-2">
              <ListBlock title="Strengths" items={caseResult.strengths} />
              <ListBlock title="Weaknesses / Risks" items={caseResult.weaknesses} />
              <ListBlock title="Missing Evidence" items={caseResult.missingEvidence} />
              <ListBlock title="Possible Counterarguments" items={caseResult.potentialCounterarguments} />
            </div>
            <ListBlock title="Possible Remedies" items={caseResult.possibleRemedies} />
            <ListBlock title="Recommended Next Steps" items={caseResult.nextSteps} />
          </div>
        )}
      </div>
    );
  } else if (activeTool === "rights") {
    body = (
      <div className="stack">
        {RIGHTS_SCENARIOS.map((s) => (
          <div key={s.id} className="card stack-sm">
            <div className="row-between">
              <div>
                <h3 className="h3">{s.title}</h3>
                <div className="subtle">{s.tamilTitle}</div>
              </div>
              {s.urgent && <span className="badge badge-danger">Urgent</span>}
            </div>
            <p className="muted" style={{ margin: 0 }}>{s.summary}</p>
            <div className="row">
              {s.laws.map((l) => (
                <span key={l} className="badge badge-primary">{l}</span>
              ))}
            </div>
            <ListBlock title="Immediate Steps" items={s.steps} />
            <div className="row-between">
              <span className="subtle"><strong>Helpline:</strong> {s.helpline}</span>
              <div className="row">
                <a href={s.url} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm">
                  Official Portal <ExternalLink size={13} />
                </a>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => navigate("/ask", { state: { initialPrompt: `Explain my rights and exact next steps for: ${s.title}` } })}
                >
                  Ask NYAYA
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  } else if (activeTool === "knowledge") {
    body = (
      <div className="stack">
        <h2 className="h2">Core Indian &amp; Tamil Nadu Statutes</h2>
        <div className="grid-2">
          {CORE_ACTS.map((act) => (
            <div key={act.title} className="card stack-sm">
              <span className="badge badge-gold">{act.domain}</span>
              <h3 className="h3">{act.title}</h3>
              <p className="muted" style={{ margin: 0, fontSize: "0.9rem" }}>{act.summary}</p>
              <a href={act.url} target="_blank" rel="noopener noreferrer" className="row" style={{ gap: 5, fontSize: "0.84rem" }}>
                Open official source <ExternalLink size={13} />
              </a>
            </div>
          ))}
        </div>

        <h2 className="h2" style={{ marginTop: 10 }}>Verified Official Government Portals</h2>
        <div className="grid-3">
          {OFFICIAL_PORTALS.map((p) => (
            <a key={p.name} href={p.url} target="_blank" rel="noopener noreferrer" className="card stack-sm" style={{ textDecoration: "none", color: "inherit" }}>
              <span className="badge badge-primary">{p.category}</span>
              <h3 className="h3">{p.name}</h3>
              <p className="subtle" style={{ margin: 0 }}>{p.description}</p>
              <span className="row" style={{ color: "var(--primary)", fontSize: "0.82rem", fontWeight: 700, gap: 4 }}>
                Visit Portal <ExternalLink size={13} />
              </span>
            </a>
          ))}
        </div>
      </div>
    );
  }

  const activeMeta = TOOLS.find((t) => t.id === activeTool);

  return (
    <div className="stack">
      <div className="row">
        <button type="button" className="icon-btn" onClick={() => openTool("hub")} aria-label="Back to Legal Help hub">
          <ArrowLeft size={18} />
        </button>
        <div>
          <h1 className="h2">{activeMeta?.title || "Legal Help"}</h1>
          <div className="subtle">{activeMeta?.desc}</div>
        </div>
      </div>

      {error && <div className="banner banner-danger">{error}</div>}
      {body}
    </div>
  );
}
