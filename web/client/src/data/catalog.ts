export const SUGGESTED_PROMPTS = [
  "Someone cheated me. What can I do?",
  "My employer hasn't paid my salary.",
  "I received a legal notice.",
  "My landlord is not returning my deposit.",
  "Someone is threatening me.",
  "I am facing a property dispute.",
  "I want to file a police complaint.",
  "Someone committed online fraud.",
  "I want to understand my legal rights.",
  "I want to check my court case."
];

export const OFFICIAL_PORTALS = [
  { name: "India Code (Central & State Acts)", category: "Legislation", description: "Official Government of India repository of updated Central and State statutes.", url: "https://www.indiacode.nic.in/" },
  { name: "NCRB Sankalan (IPC-BNS Portal)", category: "Criminal Law", description: "Official National Crime Records Bureau guide to BNS, BNSS, and BSA, 2023.", url: "https://www.ncrb.mha.gov.in/uploads/SankalanPortal/Index.html" },
  { name: "eCourts Services (District Courts)", category: "Case Tracking", description: "Official CNR, Case Number, FIR, and Party search across Indian District Courts.", url: "https://services.ecourts.gov.in/" },
  { name: "High Court eServices", category: "Case Tracking", description: "Official portal for Madras High Court & all Indian High Courts case status and orders.", url: "https://hcservices.ecourts.gov.in/" },
  { name: "Supreme Court of India", category: "Judgments & Cases", description: "Official Supreme Court case status, cause lists, daily orders, and judgments.", url: "https://www.sci.gov.in/" },
  { name: "eCourts Judgment Search", category: "Judgments", description: "Official free search portal for High Court and District Court judgments.", url: "https://judgments.ecourts.gov.in/" },
  { name: "National Judicial Data Grid (NJDG)", category: "Judiciary Data", description: "Official statistical & pendency dashboard for Indian courts.", url: "https://njdg.ecourts.gov.in/" },
  { name: "NALSA (Free Legal Aid)", category: "Legal Aid", description: "National Legal Services Authority — free advocate support for eligible citizens.", url: "https://nalsa.gov.in/" },
  { name: "Tamil Nadu State Legal Services Authority", category: "Tamil Nadu", description: "TNSLSA & DLSA for Tamil Nadu free legal aid and Lok Adalat.", url: "https://www.tnslsa.tn.gov.in/" },
  { name: "Tamil Nadu Police Citizen Portal", category: "Tamil Nadu", description: "Official TN Police online complaint, FIR view, and CSR status portal.", url: "https://eservices.tnpolice.gov.in/" },
  { name: "Tamil Nadu Government Portal", category: "Tamil Nadu", description: "Official Tamil Nadu Acts, notifications, e-Sevai, and department resources.", url: "https://www.tn.gov.in/" },
  { name: "National Cyber Crime Reporting Portal", category: "Cybercrime", description: "Report online financial fraud or cyber harassment (Helpline 1930).", url: "https://cybercrime.gov.in/" }
];

export const IPC_BNS_PAIRS = [
  { ipc: "IPC 420", bns: "BNS 318(4)", topic: "Cheating & inducing delivery of property", changeSummary: "Consolidated into Sec. 318 BNS; property inducement up to 7 yrs + fine.", url: "https://www.ncrb.mha.gov.in/uploads/SankalanPortal/Index.html" },
  { ipc: "IPC 406", bns: "BNS 316(2)", topic: "Criminal breach of trust", changeSummary: "Maximum imprisonment raised from 3 yrs to 5 yrs, or fine, or both.", url: "https://www.ncrb.mha.gov.in/uploads/SankalanPortal/Index.html" },
  { ipc: "IPC 379", bns: "BNS 303(2)", topic: "Theft", changeSummary: "Enhanced penalty for repeat theft; community service option for first-time small theft (< Rs. 5,000).", url: "https://www.ncrb.mha.gov.in/uploads/SankalanPortal/Index.html" },
  { ipc: "IPC 506", bns: "BNS 351(2) & (3)", topic: "Criminal intimidation", changeSummary: "Sub-sec (2) general threats (up to 2 yrs); (3) death/grievous hurt threats (up to 7 yrs).", url: "https://www.ncrb.mha.gov.in/uploads/SankalanPortal/Index.html" },
  { ipc: "IPC 323", bns: "BNS 115(2)", topic: "Voluntarily causing hurt", changeSummary: "Fine cap raised from Rs. 1,000 to Rs. 10,000 alongside up to 1 yr imprisonment.", url: "https://www.ncrb.mha.gov.in/uploads/SankalanPortal/Index.html" },
  { ipc: "IPC 354D", bns: "BNS 78", topic: "Stalking (physical & electronic)", changeSummary: "Parallel gender-focused safeguards and electronic monitoring coverage.", url: "https://www.ncrb.mha.gov.in/uploads/SankalanPortal/Index.html" },
  { ipc: "IPC 498A", bns: "BNS 85 & 86", topic: "Cruelty by husband or relatives", changeSummary: "Split into Sec. 85 (offence & punishment) and Sec. 86 (definition of cruelty).", url: "https://www.ncrb.mha.gov.in/uploads/SankalanPortal/Index.html" },
  { ipc: "IPC 499 / 500", bns: "BNS 356", topic: "Defamation", changeSummary: "Adds community service as an alternative punishment alongside up to 2 yrs or fine.", url: "https://www.ncrb.mha.gov.in/uploads/SankalanPortal/Index.html" }
];

export const CORE_ACTS = [
  { title: "Constitution of India (1950)", domain: "Constitutional Law", summary: "Fundamental Rights (Art. 14-32) & Writ Remedies before SC (Art. 32) and High Courts (Art. 226).", url: "https://legislative.gov.in/constitution-of-india/" },
  { title: "Bharatiya Nyaya Sanhita (BNS), 2023", domain: "Criminal Law", summary: "Replaces IPC 1860 from 1 July 2024. Sec. 103 Murder, 115 Hurt, 303 Theft, 316 CBT, 318 Cheating, 351 Intimidation.", url: "https://www.indiacode.nic.in/" },
  { title: "Bharatiya Nagarik Suraksha Sanhita (BNSS), 2023", domain: "Criminal Procedure", summary: "Replaces CrPC 1973. Sec. 35 Arrest rules, 173 Zero/e-FIR, 175(3) Magistrate order, 480-483 Bail.", url: "https://www.indiacode.nic.in/" },
  { title: "Bharatiya Sakshya Adhiniyam (BSA), 2023", domain: "Evidence Law", summary: "Replaces IEA 1872. Sec. 57/61/63 electronic records, chats, CCTV & admissibility certificate.", url: "https://www.indiacode.nic.in/" },
  { title: "Information Technology Act, 2000", domain: "Cyber Law", summary: "Sec. 66C Identity theft, 66D Online cheating, 66E Privacy, 67 Obscene content. (Sec. 66A struck down.)", url: "https://www.indiacode.nic.in/" },
  { title: "Consumer Protection Act, 2019", domain: "Consumer Rights", summary: "District Commission claims up to Rs. 50L, 2-year limitation, e-Daakhil filing & Helpline 1915.", url: "https://consumerhelpline.gov.in/" },
  { title: "Right to Information Act, 2005", domain: "Public Accountability", summary: "Sec. 6/7 information within 30 days (48 hrs life/liberty), Sec. 19 appeals.", url: "https://www.indiacode.nic.in/" },
  { title: "TN Landlords & Tenants Act, 2017", domain: "Tamil Nadu State Law", summary: "Mandatory written agreement registration, security deposit refund rules & Rent Court remedies.", url: "https://www.tn.gov.in/" },
  { title: "Negotiable Instruments Act, 1881 (Sec. 138)", domain: "Cheque Bounce", summary: "30-day demand notice, 15-day payment window & 1-month complaint deadline.", url: "https://www.indiacode.nic.in/" },
  { title: "Domestic Violence Act, 2005", domain: "Family Protection", summary: "Protection, residence, monetary & custody orders via Magistrate. Helplines 181 / 112.", url: "https://www.indiacode.nic.in/" },
  { title: "Payment of Wages Act & TN Shops Act", domain: "Labour Law", summary: "Protects against unpaid wages, illegal deductions, and unlawful dismissal.", url: "https://www.tn.gov.in/" },
  { title: "RERA Act, 2016", domain: "Property & Housing", summary: "Builder delay refund & compensation remedies before State RERA Authorities.", url: "https://www.indiacode.nic.in/" }
];

export const RIGHTS_SCENARIOS = [
  { id: "police_refusal", title: "Police Refusing to Register FIR", tamilTitle: "காவல்துறை புகார் / FIR பதிவு செய்ய மறுத்தால்", urgent: false, summary: "Under BNSS Sec. 173 (earlier CrPC 154), police must register FIR for cognizable offences (Zero FIR).", laws: ["BNSS 2023 Sec. 173 & 175(3)", "Lalita Kumari v. Govt. of UP (2014)"], steps: ["Request CSR / acknowledgment receipt for written complaint.", "If refused, send complaint by Registered Post to SP / DCP (Sec. 173(4)).", "Approach Judicial Magistrate under Sec. 175(3) BNSS."], helpline: "112 (Emergency) | eservices.tnpolice.gov.in", url: "https://eservices.tnpolice.gov.in/" },
  { id: "online_fraud", title: "Online Financial Fraud / UPI Scam", tamilTitle: "ஆன்லைன் பண மோசடி / UPI ஏமாற்று", urgent: true, summary: "Report within the Golden Hour so authorities can attempt freezing recipient accounts.", laws: ["IT Act Sec. 66C & 66D", "BNS 2023 Sec. 318"], steps: ["Call 1930 immediately with transaction UTR numbers.", "Notify your bank fraud desk in writing.", "Preserve screenshots, SMS alerts & statements (BSA Sec. 63)."], helpline: "1930 (Cyber Crime) | cybercrime.gov.in", url: "https://cybercrime.gov.in/" },
  { id: "unpaid_salary", title: "Employer Not Paying Salary", tamilTitle: "நிறுவனம் சம்பளம் வழங்காமல் இருந்தால்", urgent: false, summary: "Withheld salary is primarily a civil/labour claim recoverable via demand notice or Labour Authority.", laws: ["Payment of Wages Act 1936", "ID Act Sec. 33C(2)", "TN Shops Act 1947"], steps: ["Keep offer letter, payslips, attendance logs & emails.", "Send a formal written demand notice.", "File before Labour Commissioner / Civil Court."], helpline: "State Labour Department / Samadhan", url: "https://www.tn.gov.in/" },
  { id: "landlord_deposit", title: "Landlord Refusing Security Deposit", tamilTitle: "வீட்டு உரிமையாளர் அட்வான்ஸ் திருப்பித் தர மறுத்தால்", urgent: false, summary: "Deposit withholding without legitimate damages can be pursued before Rent Authority / Court.", laws: ["TN Tenancy Act 2017 Sec. 11", "Indian Contract Act 1872"], steps: ["Capture handover photos/videos and clear utility bills.", "Get signed key handover acknowledgment.", "Send a formal notice seeking refund within 15 days."], helpline: "Rent Authority / DLSA", url: "https://www.tnslsa.tn.gov.in/" },
  { id: "domestic_violence", title: "Domestic Violence / Immediate Threat", tamilTitle: "குடும்ப வன்முறை / உடனடி அச்சுறுத்தல்", urgent: true, summary: "Safety comes first — police protection, shared household residence & free legal aid are available.", laws: ["DV Act 2005 Sec. 12, 17-20", "BNS 2023 Sec. 85/86, 115, 351"], steps: ["Move to a safe place and call 112 or 181.", "Reach a Protection Officer or Sakhi One Stop Centre.", "Request free advocate via NALSA (15100) / TNSLSA."], helpline: "112 | 181 (Women) | 15100 (Legal Aid)", url: "https://nalsa.gov.in/" },
  { id: "loan_harassment", title: "Loan Recovery Agent Harassment", tamilTitle: "கடன் வசூலிப்பவர் தொல்லை / மிரட்டல்", urgent: true, summary: "RBI prohibits odd-hour visits (only 8 AM–7 PM), threats, or contacting friends/family.", laws: ["RBI Fair Practices Code", "BNS Sec. 351 & 356", "IT Act Sec. 66E/67"], steps: ["Preserve call logs and threatening messages.", "Escalate in writing to bank Grievance Officer & RBI CMS.", "Report threats or morphed images to Police / 1930."], helpline: "cms.rbi.org.in | 1930 | 112", url: "https://cms.rbi.org.in/" },
  { id: "consumer_fraud", title: "Consumer Defect / Service Deficiency", tamilTitle: "நுகர்வோர் ஏமாற்று / குறைபாடுள்ள பொருள்", urgent: false, summary: "Seek refund, replacement & compensation via Consumer Commission (e-Daakhil) within 2 years.", laws: ["Consumer Protection Act, 2019", "E-Commerce Rules, 2020"], steps: ["Keep invoice, warranty card & written chats.", "Register grievance on 1915 / consumerhelpline.gov.in.", "File online via e-Daakhil if unresolved."], helpline: "1915 | consumerhelpline.gov.in", url: "https://consumerhelpline.gov.in/" },
  { id: "road_accident", title: "Road Accident & MACT Claim", tamilTitle: "சாலை விபத்து & இழப்பீடு உரிமை", urgent: true, summary: "Good Samaritans are legally protected; victims may claim compensation before MACT.", laws: ["MV Act Sec. 134A & 166", "BNS Sec. 106 & 281"], steps: ["Call 108 (Ambulance) / 112 immediately.", "Collect MLC copy, discharge summary & FIR/GD entry.", "Keep RC, insurance & medical bills for MACT."], helpline: "108 | 112 | 1033 (Highway)", url: "https://www.indiacode.nic.in/" },
  { id: "property_dispute", title: "Property / Boundary Dispute", tamilTitle: "சொத்து / நில எல்லைப் பிரச்சனை", urgent: false, summary: "Verify Patta, Chitta, FMB & Encumbrance Certificate before initiating civil remedies.", laws: ["Transfer of Property Act 1882", "Specific Relief Act 1963"], steps: ["Gather sale deed, parent deeds, Patta/Chitta & EC.", "Apply for official Taluk Surveyor demarcation.", "Consult a civil advocate for injunction if needed."], helpline: "TNREGINET / Taluk Office", url: "https://www.tn.gov.in/" },
  { id: "cyberbullying", title: "Cyberbullying, Stalking or Morphing", tamilTitle: "இணைய மிரட்டல் / போலி கணக்கு", urgent: true, summary: "Online stalking, impersonation & non-consensual images are punishable under IT Act & BNS.", laws: ["IT Act Sec. 66C-67", "BNS Sec. 78, 79, 351"], steps: ["Capture full screenshots with URLs & timestamps before blocking.", "Report on cybercrime.gov.in (anonymous option for women/children).", "Contact Cyber Crime PS or Women Helpline 181."], helpline: "1930 | 181 | cybercrime.gov.in", url: "https://cybercrime.gov.in/" }
];
