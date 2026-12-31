import { SourceRegisterEntry } from '../types';

/**
 * Single source of truth populated verbatim from the ASIP Master Brief documents:
 * - TeamName_T1_ProblemBrief-1.docx.pdf
 * - DOC-20261029-WA0007.docx.pdf (Task 2: Puttenahalli Field Research)
 * - TeamName_T3_StudyExisting-1.docx.pdf
 * - TeamName_T4_SolutionProposals-1.docx.pdf
 * - ts2596.pdf / TS2596_Source_Register.docx
 * - Pitch.pptx
 */

export const PROJECT_META = {
  title: 'CWS Insights',
  subtitle: 'Communications Analytics Dashboard',
  tagline: 'Turning Scattered Communication Data into Actionable Insights',
  partner: 'Centre for Wildlife Studies (CWS)',
  location: 'Bengaluru, Karnataka, India',
  program: 'ATRIA SIP 2026 • ProjeX',
  fieldLocation: 'Puttenahalli Lake / Bird Sanctuary (JP Nagar, Bengaluru)',
  deadline: '30 October 2026',
  contactLabel: 'CWS project team',
  problemStats: [
    { value: '8', label: 'Disconnected Silos', detail: 'GA4, GSC, Instagram, LinkedIn, YouTube, Flodesk, Razorpay, Campaigns' },
    { value: '~15 hrs', label: 'Manual Work / Month', detail: 'Research-based estimate aggregating reports across logins' },
    { value: '3–4 wks', label: 'Reporting Lag', detail: 'Retrospective month-end assembly misses in-flight issues' },
    { value: '₹0', label: 'Recurring Software Cost', detail: 'Designed to run on free tools with zero dedicated servers' },
  ],
  coreDesignPrinciple:
    'The problem is not charting; it is a data engineering, maintenance, and handover problem. The winning solution is not the one with the flashiest visual theme, but the one that continues working 12 months after the student developers leave, operated entirely by non-programmers.',
  definitionOfDone:
    'A dashboard the CWS team opens instead of building the spreadsheet. It refreshes on its own where platforms allow, has a clear documented manual step where it does not, every metric has a written definition, and it comes with a handover document because you leave and CWS keeps it.',
  cwsPrograms: [
    { name: 'Wild Seve', detail: 'Filed over 35,000 compensation claims for 17,000+ rural families facing human-wildlife conflict.' },
    { name: 'Wild Shaale', detail: 'Environmental education program reaching rural schools across India.' },
    { name: 'Wild Surakshe', detail: 'Human-wildlife coexistence and community safety initiative.' },
    { name: 'Doctoral Program', detail: 'Rigorous wildlife conservation research and next-generation scientists.' },
  ],
};

export const TEAM_MEMBERS = [
  {
    name: 'Gowtham A',
    focus: 'GA4 & Looker Studio Ingestion',
    resource: 'developers.google.com/analytics',
    learning: 'GA4 native connectors in Looker Studio require zero backend middleware, but hourly tokens limit high query loads.',
    impact: 'Looker Studio chosen as primary low-maintenance ingestion layer.',
  },
  {
    name: 'Vikas M',
    focus: 'Social API & Token Resilience',
    resource: 'developers.facebook.com/docs/instagram-api',
    learning: 'Instagram metrics require connected Facebook Business Pages and 60-day token rotation unless enterprise-partner verified.',
    impact: 'Identified social media connectors as prime failure point; planned CSV fallback.',
  },
  {
    name: 'Poorvi R',
    focus: 'Razorpay Privacy & PII Guardrails',
    resource: 'razorpay.com/docs/api/payments',
    learning: 'Payment webhooks can pass aggregate revenue and settlement reports while stripping customer PII (phone, email, name).',
    impact: 'Established architectural guardrail: sanitization pipeline at the webhook/import gateway.',
  },
  {
    name: 'Vaishnavi D Urs',
    focus: 'Non-Profit Metric Prioritization',
    resource: 'nonprofithub.org/nonprofit-marketing-benchmarks',
    learning: 'Over 70% of non-profits suffer from vanity metric bloat. High-performing teams focus on donor conversion rates.',
    impact: 'Guided metric prioritization away from raw impressions toward action ratios.',
  },
  {
    name: 'Srushti S Y',
    focus: 'Search Console & SEO Reporting',
    resource: 'developers.google.com/webmaster-tools',
    learning: 'Search Console API offers multi-month organic search indexing and query trends with zero recurring cost in Looker.',
    impact: 'Validated native automated SEO reporting without maintenance overhead.',
  },
  {
    name: 'Sneha T',
    focus: 'Flodesk Export & Manual Workflow',
    resource: 'flodesk.com/university/export-reports',
    learning: 'Flodesk does not maintain public BI data connectors; exports rely on structured CSV subscriber reports.',
    impact: 'Confirmed that email reporting must be designed around an honest manual CSV upload step.',
  },
];

export const STAKEHOLDER_MAP = [
  {
    group: 'Media & Outreach Team',
    role: 'Primary Dashboard Operators',
    needs: 'A unified, automated interface aggregating reach across web, email, and social; actionable signals to optimize weekly content.',
    painPoints: 'Spends multiple days monthly copy-pasting numbers; overwhelmed by raw data noise; unable to rescue active campaigns.',
  },
  {
    group: 'Fundraising & Leadership',
    role: 'Strategic Decision Makers',
    needs: 'Clear conversion metrics connecting communication efforts to Razorpay donation yields; donor growth rate; ROI on campaign drives.',
    painPoints: 'Receives outdated monthly summaries; lacks clarity on which channels drive tangible conservation funding.',
  },
  {
    group: 'Donors & General Public',
    role: 'Supporters & Impact Consumers',
    needs: 'Engages with authentic wildlife conservation narratives; seamless donation pathways.',
    painPoints: 'CRITICAL RISK: Exposure of personal identifiable information (PII) like phone numbers, billing addresses, or personal emails.',
  },
  {
    group: 'System Maintainer (Future Staff)',
    role: 'Ongoing Operations & Handover',
    needs: 'A resilient, zero-code system with clear fallback CSV templates; explicit visual labels indicating manual data vs. live API data.',
    painPoints: 'Is a non-programmer; cannot fix broken code repositories, refresh expired developer tokens, or resolve database schema errors.',
  },
];

export const OPEN_QUESTIONS_CWS = [
  'Current Spreadsheet Template: Can CWS provide an anonymized export of the current monthly Excel/Sheets report so our team can perform metric-audit analysis to separate vital indicators from unused noise?',
  'Platform Permission Grants: Which of the 8 platforms can provide delegated Viewer / Read-Only account access in Week 1, and which will require fallback manual export workflows?',
  'Actionable Refresh Cadence: What update frequency does the Outreach team realistically require to adjust active social/fundraising campaigns—daily, weekly, or bi-weekly?',
  'Historical Backfill Requirement: How many prior months or years of historical data must be backfilled and harmonized into the baseline system?',
  'Razorpay Aggregation Boundaries: What specific campaign-tag conventions are utilized in Razorpay payment links to attribute donations to specific marketing channels?',
];

export const INTERVIEW_QUESTIONS = [
  { code: 'Q1', topic: 'Data Silos', text: 'How many separate social media channels, donor portals, visitor logs, or web pages do you check monthly to monitor outreach and conservation awareness?' },
  { code: 'Q2', topic: 'Extraction Routine', text: 'Walk us through your monthly reporting workflow: how do numbers move from these portals into your summary spreadsheet?' },
  { code: 'Q3', topic: 'Time Burden', text: 'How many hours per week or month does your staff or volunteer team spend manually copying, pasting, and formatting these figures?' },
  { code: 'Q4', topic: 'Cost of Delay', text: 'Has a month-long lag in reporting ever prevented you from noticing an underperforming conservation appeal or volunteer drive in time to fix it?' },
  { code: 'Q5', topic: 'Metric Ambiguity', text: "When different team members or trustees examine your reports, do they ever argue over what metrics like 'visitor reach' or 'engagement' mean?" },
  { code: 'Q6', topic: 'Automation Fragility', text: 'Have you ever attempted automated integrations (like Zapier, APIs, or scripts)? If they failed, what caused the breakdown?' },
  { code: 'Q7', topic: 'Donor/Visitor Privacy', text: 'When collecting donor lists or visitor register details, how do you prevent personal phone numbers and emails from leaking into shared charts?' },
  { code: 'Q8', topic: 'Handover & Sustainability', text: 'If student developers build a reporting dashboard and leave after 90 days, what ensures a non-technical staff member can keep it running without writing code?' },
];

/**
 * Verbatim quotes from DOC-20261029-WA0007.docx.pdf (first column intentionally anonymized in source doc).
 */
export const INTERVIEW_QUOTES = [
  {
    id: 1,
    label: 'Field Interview #1 (Anonymized)',
    theme: 'Manual Effort & Lag',
    quote: "We post bird walk updates on Facebook, Instagram, and send emails. At month-end, I sit for 8 hours pulling numbers manually to present to trustees. If a bird drive fails, we only know after it's over.",
    cost: '8–10 hours/month lost; delayed volunteer campaign adjustments.',
  },
  {
    id: 2,
    label: 'Field Interview #2 (Anonymized)',
    theme: 'Offline vs. Digital Silos',
    quote: 'Visitor counts are recorded on physical clipboards, while donations come via Razorpay QR codes. Reconciling them into one Excel sheet takes an entire weekend.',
    cost: '12 hours/month reconciling paper logs with digital payment portals.',
  },
  {
    id: 3,
    label: 'Field Interview #3 (Anonymized)',
    theme: 'Metric Ambiguity',
    quote: 'Educational outreach metrics are messy. Some volunteers count photo likes, others count event attendees. Without standard definitions, our annual biodiversity reports are completely inconsistent.',
    cost: '6 hours wasted every review cycle arguing over conflicting metric meanings.',
  },
  {
    id: 4,
    label: 'Field Interview #4 (Anonymized)',
    theme: 'Reporting Latency',
    quote: 'By the time our monthly spreadsheet shows Razorpay donation drops, the social awareness push has already ended. Real-time or weekly tracking is essential.',
    cost: '14 hours/month; inability to rescue failing fundraising drives in flight.',
  },
  {
    id: 5,
    label: 'Field Interview #5 (Anonymized)',
    theme: 'API Token Expiry',
    quote: 'Meta and LinkedIn tokens expire every 60 days. If a student builds an automated script tied to personal logins, it will break two months after they graduate.',
    cost: 'Frequent connector crashes; ongoing technical maintenance failure.',
  },
  {
    id: 6,
    label: 'Field Interview #6 (Anonymized)',
    theme: 'Donor PII & DPDP Act',
    quote: 'Razorpay exports contain phone numbers, billing addresses, and emails. Ingesting raw payment sheets into visual dashboards is an immediate privacy violation under DPDP Act.',
    cost: 'Requires upstream data sanitization; 8 hours spent manually scrubbing donor PII.',
  },
  {
    id: 7,
    label: 'Field Interview #7 (Anonymized)',
    theme: 'Over-Engineering Risk',
    quote: 'Never deploy Docker or AWS for non-profits without in-house engineers. A structured Google Sheets staging tab with data validation will last 10 times longer.',
    cost: 'High risk of total system abandonment after student team handover.',
  },
  {
    id: 8,
    label: 'Field Interview #8 (Anonymized)',
    theme: 'Broken Formulas',
    quote: "Flodesk doesn't support free BI connectors. I manually type open rates into a shared sheet on the 2nd of every month. Someone accidentally overwrote last quarter's formulas.",
    cost: '10 hours/month; frequent broken formulas and lost historical baselines.',
  },
  {
    id: 9,
    label: 'Field Interview #9 (Anonymized)',
    theme: 'Manual vs. Live Clarity',
    quote: 'If a dashboard mixes live website data with numbers typed in manually two weeks ago, it must show a clear date stamp. Otherwise trustees assume manual figures are live.',
    cost: 'Misinterpretation of static manual numbers as real-time performance.',
  },
  {
    id: 10,
    label: 'Field Interview #10 (Anonymized)',
    theme: 'Non-Programmer UX',
    quote: 'If maintaining the dashboard requires terminal commands or writing code, volunteers will abandon it in a week. It must be as simple as dragging a CSV into a folder.',
    cost: 'Immediate user abandonment if technical skills are required.',
  },
];

export const WHAT_WE_LEARNT = [
  {
    title: '1. The Cost of Reporting Latency',
    body: 'Compiling numbers 30 days after campaigns start creates operational latency: conservation outreach teams cannot course-correct failing drives in flight.',
  },
  {
    title: '2. The Fragility of Walled-Garden APIs',
    body: "Every digital agency and analyst warned against 'over-automation' on walled-garden platforms like Instagram and LinkedIn, where tokens expire every 60 days. A brittle script that breaks is worse than a documented, structured manual ingestion step.",
  },
  {
    title: '3. Mandatory Upstream PII Filtering',
    body: 'Auditors and developers confirmed that raw donation exports from Razorpay and email subscriber lists from Flodesk contain sensitive PII (names, phone numbers, email addresses). Ingestion layers must sanitize and drop PII columns before storing aggregate figures.',
  },
  {
    title: '4. Honest Labeling of Manual vs. Live Data',
    body: "When automated data (e.g., daily web traffic from GA4) sits alongside manually uploaded figures (e.g., Flodesk newsletter stats), the dashboard must explicitly display a visual stamp ('Manually updated on DD/MM/YYYY') to prevent leadership from misinterpreting stale data as real-time.",
  },
  {
    title: '5. Handover Survival Requires Metric Standardization',
    body: 'Without unambiguous written definitions for every metric, different staff members interpret figures differently. Furthermore, handover documentation must be written for non-programmers to ensure system survival.',
  },
];

export const TOOL_BENCHMARKS = [
  {
    solution: 'Current Status Quo (Manual Excel/Sheets)',
    cost: '₹0 (Free via existing office tools)',
    api: 'Zero (100% manual copy-paste across 8 logins)',
    maintenance: 'High labor burden (15+ hrs/mo); formulas break easily',
    pii: 'Poor (Manual scrub; high risk of copying raw donor PII)',
    handover: 'Low durability (Depends on individual employee habits)',
    rating: 'Current Baseline',
  },
  {
    solution: 'Google Looker Studio (Native + Staging)',
    cost: '₹0 (Completely free in Google Workspace)',
    api: 'Native live connectors for GA4, Search Console, YouTube',
    maintenance: 'Low (Visual drag-and-drop; automated refreshes)',
    pii: 'High (Aggregated staging sheets drop PII upstream)',
    handover: 'Very High (Operable by non-programmers; zero code)',
    rating: 'Recommended',
  },
  {
    solution: 'Microsoft Power BI Desktop / Pro',
    cost: '₹850+/user/month (Pro license required to share)',
    api: 'Extensive connectors; requires scheduled gateways',
    maintenance: 'Medium-High (DAX formulas & Power Query refreshes)',
    pii: 'Moderate (Can transform columns during Power Query ETL)',
    handover: 'Medium (Requires trained staff to debug refresh errors)',
    rating: 'Costly for NGOs',
  },
  {
    solution: 'Custom Python / PostgreSQL Pipeline',
    cost: '₹1,500 – ₹4,000/mo (Cloud VPS & DB hosting)',
    api: 'Full REST API custom ingestion & cron jobs',
    maintenance: 'Extremely High (Requires server maintenance & patching)',
    pii: 'High (Sanitized programmatic database schema)',
    handover: 'Extremely Low (Dies immediately upon student exit)',
    rating: 'High Rot Risk',
  },
  {
    solution: 'Commercial All-in-One (Cyfe / Databox)',
    cost: '₹4,000 – ₹12,000/mo (High recurring subscription)',
    api: 'Pre-built connectors but charges per data source',
    maintenance: 'Very Low (Vendor manages all connector updates)',
    pii: 'Moderate (Relies on third-party cloud data processing)',
    handover: 'Low (High financial barrier for conservation NGOs)',
    rating: 'Unsustainable Cost',
  },
];

export const CASE_STUDIES = [
  {
    id: 'cs1',
    outcome: 'Failure Mode',
    title: 'The Abandoned Cloud Pipeline at an Environmental Trust',
    context: 'Karnataka • 2023 • Wildlife & Afforestation Trust',
    architecture:
      'Student engineering team built a Python web-scraper, Docker containers on AWS EC2, a PostgreSQL database, and an open-source Metabase dashboard.',
    whatHappened:
      'Within 4 months of handover, the Meta Graph API altered endpoint authentication rules, crashing the scraper. Two months later, free AWS credits expired, incurring unbudgeted card charges. Without on-staff software engineers, nobody could SSH in or fix it. The dashboard went blank and staff reverted to manual Excel.',
    lesson:
      'Over-engineering for a non-technical organization is catastrophic. Custom code without dedicated on-payroll developers represents technical debt that guarantees system abandonment.',
  },
  {
    id: 'cs2',
    outcome: 'Success Model',
    title: 'Hybrid Ingestion at an Education Non-Profit',
    context: 'Maharashtra • 2+ Years Uninterrupted • Rural Literacy NGO',
    architecture:
      "Google Looker Studio connected to a structured Google Sheets 'Data Staging Repository' across 5 channels (Website, YouTube, WhatsApp, Mailchimp, Instamojo).",
    whatHappened:
      'Automated Google Analytics and YouTube via native zero-cost connectors. For Mailchimp and Instamojo, used standardized CSV templates with data validation. On the first Monday of each month, a junior coordinator spent 12 minutes downloading, stripping personal columns, and pasting into the staging tab.',
    lesson:
      'Ran uninterrupted for over 2 years with ₹0 software licensing fees and zero code maintenance. Explicit date stamps prevent confusion between live and manual figures.',
  },
];

export const CRITICAL_GAP_NOTES = [
  { title: 'The Non-Profit Cost Chasm', detail: 'Mainstream BI platforms (Databox, Supermetrics, Funnel.io) charge $100–$400/month — financially unjustifiable for conservation NGOs.' },
  { title: 'The 60-Day Token Expiration Cliff', detail: 'Social platforms (Instagram, LinkedIn) enforce strict 60-day token cycles. Background sync crashes without enterprise partner review.' },
  { title: 'Donor PII Ingestion Vulnerability', detail: 'Commercial tools ingest raw database tables indiscriminately, risking Razorpay and Flodesk phone numbers, addresses, and emails leaking into charts.' },
  { title: 'Fragility Against Schema Drift', detail: "If YouTube or Razorpay renames an export header from 'Gross Amount' to 'Amount (INR)', spreadsheet lookups crash without clear error guidance." },
];

export const ARCHITECTURE_MATRIX = [
  {
    vector: 'Monthly Software Cost',
    statusQuo: '₹0',
    approach1: '₹0 (Google Ecosystem)',
    approach2: '₹0 (Google Ecosystem)',
    approach3: '₹1,500 – ₹3,500/mo (Cloud VPS)',
  },
  {
    vector: 'Reporting Latency',
    statusQuo: '3–4 weeks (Retrospective)',
    approach1: 'Live (Web/YT) + Weekly/Mo (Social)',
    approach2: 'Real-time (Donations) + Weekly',
    approach3: 'Automated Daily/Weekly Cron',
  },
  {
    vector: 'Donor PII Leakage Risk',
    statusQuo: 'High (Manual transcription)',
    approach1: 'Zero (Upstream formula scrub)',
    approach2: 'Zero (Serverless regex drop)',
    approach3: 'Zero (Database schema constraint)',
  },
  {
    vector: 'Schema Drift Resilience',
    statusQuo: 'Poor (Broken Excel formulas)',
    approach1: 'High (Validation header checks)',
    approach2: 'Moderate (Webhook payload changes)',
    approach3: 'Low (Breaks SQL ingestion pipeline)',
  },
  {
    vector: 'Post-Handover Viability',
    statusQuo: 'Moderate (Manual habit)',
    approach1: 'Extremely High (Non-programmers)',
    approach2: 'High (Minimal script maintenance)',
    approach3: 'Extremely Low (Dies without dev)',
  },
];

export const ROADMAP_PHASES = [
  {
    days: 'Days 1–15',
    title: 'Planning & Discovery',
    summary: 'KPI definition, data mapping, design.',
    deliverables: [
      'Audit existing monthly CWS reporting spreadsheet to cut vanity metrics.',
      'Finalize written Metric Definitions & Glossary with Media & Outreach team.',
      'Confirm Viewer/Read-Only access vs. manual CSV fallback for all 8 platforms.',
      'Confirm Razorpay campaign-tag naming conventions and PII scrub rules.',
      'Approve dashboard wireframes and source-freshness badge standards.',
    ],
    milestone: 'Signed-off KPI dictionary & data map',
  },
  {
    days: 'Days 16–35',
    title: 'Connectors & Staging',
    summary: 'Connector setup, CSV templates, access controls.',
    deliverables: [
      'Configure native zero-cost connectors for GA4, Search Console, and YouTube.',
      'Build locked Google Sheets staging tabs with header validation checks.',
      'Create downloadable CSV templates for Instagram, LinkedIn, Flodesk, Razorpay, Campaigns.',
      'Implement upstream PII stripping for Razorpay and Flodesk imports.',
      'Set up Google Workspace role-based IAM access (no credentials in code).',
    ],
    milestone: 'Validated staging pipeline accepting clean data',
  },
  {
    days: 'Days 36–55',
    title: 'Dashboard Build',
    summary: 'Build dashboards and KPI cards.',
    deliverables: [
      'Build Overview KPI row with deltas, sparklines, tooltips, and source badges.',
      'Build channel pages (Web, Search, Social, Video, Email, Donations, Campaigns).',
      'Add click-to-donation funnel, reach stacked area, and engagement heatmap.',
      'Integrate TS2596 Annual Report 2025 verified prototype figures & Source Register.',
      'Add global filters (date range, platform, campaign, compare previous period).',
    ],
    milestone: 'Feature-complete working dashboard',
  },
  {
    days: 'Days 56–75',
    title: 'Testing & Privacy Checks',
    summary: 'Validation and privacy checks.',
    deliverables: [
      'Run automated unit tests on PII scrubbing, CSV validation, and derived metrics.',
      'Test schema-drift handling by renaming sample Razorpay/YouTube columns.',
      'Verify zero donor PII reaches local storage, exports, or visualization layers.',
      'Cross-check totals against historical annual report and sample spreadsheets.',
      'Run usability dry-run with a non-programmer using only the monthly guide.',
    ],
    milestone: 'Zero-PII audit pass & non-programmer UAT sign-off',
  },
  {
    days: 'Days 76–90',
    title: 'Deploy & Handover',
    summary: 'Launch, docs, and handover.',
    deliverables: [
      'Deploy static dashboard & Looker Studio workspace with zero recurring fees.',
      'Deliver plain-language HANDOVER.md and interactive Handover Guide.',
      'Conduct hands-on monthly CSV upload training for CWS staff.',
      'Document escalation checklist for expired permissions or renamed CSV headers.',
      'Transfer full ownership of Google accounts, sheets, and templates to CWS.',
    ],
    milestone: 'Live CWS-owned dashboard & signed handover',
  },
];

/**
 * Exact verified TS2596 figures from CWS Annual Report 2025 – Rewild India (Apr 2024 – Mar 2025).
 */
export const TS2596_INITIAL_ENTRIES: SourceRegisterEntry[] = [
  {
    id: 'ts-1',
    measure: 'Wild Science blogs published',
    period: 'Apr 2024 – Mar 2025',
    sourceReference: 'CWS Annual Report 2025, printed page 64',
    value: 24,
    refreshRoute: 'Manual entry/upload of the published historical total',
    evidenceConfirms: 'Confirms 24 blogs for April 2024–March 2025.',
    evidenceDoesNotConfirm: 'Monthly source records are not provided.',
    owner: 'Media & Outreach Team (to confirm)',
    dateEntered: '2026-12-11',
    duplicateNotes: 'Historical annual total from published report; verify monthly log before automating.',
    verifiedFromReport: true,
  },
  {
    id: 'ts-2',
    measure: 'Wildlife Chronicles webinars conducted',
    period: 'Apr 2024 – Mar 2025',
    sourceReference: 'CWS Annual Report 2025, printed page 66',
    value: 9,
    refreshRoute: 'Manual entry/upload of the published historical total',
    evidenceConfirms: 'Confirms 9 webinars for April 2024–March 2025.',
    evidenceDoesNotConfirm: 'Monthly source records are not provided.',
    owner: 'Media & Outreach Team (to confirm)',
    dateEntered: '2026-12-11',
    duplicateNotes: 'Historical annual total from published report; avoid double-counting re-uploads.',
    verifiedFromReport: true,
  },
  {
    id: 'ts-3',
    measure: 'Webinar scientists and field experts',
    period: 'Apr 2024 – Mar 2025',
    sourceReference: 'CWS Annual Report 2025, printed page 66',
    value: 16,
    refreshRoute: 'Manual entry/upload of the published historical total',
    evidenceConfirms: 'Confirms 16 experts for April 2024–March 2025.',
    evidenceDoesNotConfirm: 'Underlying participant data is not provided.',
    owner: 'Media & Outreach Team (to confirm)',
    dateEntered: '2026-12-11',
    duplicateNotes: 'Confirm whether repeat speakers across webinars are deduplicated.',
    verifiedFromReport: true,
  },
  {
    id: 'ts-4',
    measure: 'Media features',
    period: 'Apr 2024 – Mar 2025',
    sourceReference: 'CWS Annual Report 2025, CEO message, printed pages 2–3',
    value: 78,
    refreshRoute: 'Manual entry/upload of the published historical total',
    evidenceConfirms: "Confirms the report's figure of 78 media features.",
    evidenceDoesNotConfirm: 'Detailed media log and counting method are not provided.',
    owner: 'Media & Outreach Team (to confirm)',
    dateEntered: '2026-12-11',
    duplicateNotes: 'Check distinction vs. Media publications (58) before summing or automating.',
    verifiedFromReport: true,
  },
  {
    id: 'ts-5',
    measure: 'Media publications',
    period: 'Apr 2024 – Mar 2025',
    sourceReference: 'CWS Annual Report 2025, printed page 68',
    value: 58,
    refreshRoute: 'Manual entry/upload of the published historical total',
    evidenceConfirms: 'Confirms 58 publications in 2024–25.',
    evidenceDoesNotConfirm: 'Detailed media log and counting method are not provided.',
    owner: 'Media & Outreach Team (to confirm)',
    dateEntered: '2026-12-11',
    duplicateNotes: 'Verify whether syndicated reprints are counted once or separately.',
    verifiedFromReport: true,
  },
  {
    id: 'ts-6',
    measure: 'Talks and panels',
    period: 'Apr 2024 – Mar 2025',
    sourceReference: 'CWS Annual Report 2025, CEO message, printed pages 2–3',
    value: 84,
    refreshRoute: 'Manual entry/upload of the published historical total',
    evidenceConfirms: 'Confirms 84 talks and panels.',
    evidenceDoesNotConfirm: 'Underlying event register and monthly breakdown are not provided.',
    owner: 'Media & Outreach Team (to confirm)',
    dateEntered: '2026-12-11',
    duplicateNotes: 'Confirm whether co-presented panels count once per event or once per speaker.',
    verifiedFromReport: true,
  },
];

export const TS2596_RECOMMENDED_FIELDS = [
  'Activity or measure name',
  'Activity date or reporting period',
  'Source record or URL/reference',
  'Count/value',
  'Person responsible for maintaining the source record',
  'Date the value was entered or updated',
  'Notes on duplicate handling and counting rules',
];

export const TS2596_CONFIRMATION_ITEMS = [
  'Whether CWS maintains detailed monthly registers for blogs, webinars, media coverage and talks/panels.',
  'Where those registers are stored and who owns them.',
  'Whether the report-owner can provide approved exports for recurring updates.',
  'Whether any platform-based analytics sources are in scope for a later dashboard version.',
];
