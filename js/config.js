/**
 * TRGARS v1.0 — Frontend Configuration & Fallback Public Call Data
 * Dual-origin compatible: Works identically on https://<user>.github.io/<repo>/
 * and https://funding.tereconet.com/ with zero path changes.
 */
window.TRGARS_CONFIG = {
  // 1. Paste your deployed Google Apps Script Web App URL (/exec) below:
  GAS_WEB_APP_URL: 'https://script.google.com/macros/s/AKfycby4CDa0TelPIZALm3ukk1KubMIEh8ohyFQlG04p9xbKoeHpbhJGwjIDSmFTjytgBFMl/exec',

  // 2. Optional: Paste your Google Cloud OAuth 2.0 Web Client ID (.apps.googleusercontent.com)
  //    (Can also be stored dynamically in the Google Sheet 'Settings' tab)
  FALLBACK_GOOGLE_CLIENT_ID: '335551357467-1eqlfle3ql6cmo3j1sa515hlri8490hs.apps.googleusercontent.com',

  // Namespace-isolated localStorage keys
  STORAGE_KEYS: {
    SESSION_TOKEN: 'trgars_v1_session_token',
    USER_CACHE: 'trgars_v1_user_cache',
    PENDING_REVIEW_TOKEN: 'trgars_v1_pending_review_token'
  },

  AFFILIATE_CATEGORIES: [
    { value: 'CORE_MEMBER', label: 'TERECONET Core Member' },
    { value: 'AFFILIATE', label: 'TERECONET Affiliate' },
    { value: 'TESS_ALUMNI', label: 'TESS Alumni' },
    { value: 'RESEARCH_GROUP_MEMBER', label: 'TERECONET Research Group Member' },
    { value: 'EXTERNAL_REVIEWER', label: 'Invited External Reviewer (Non-Applicant)' }
  ],

  FOCUS_AREAS: [
    'Innovative pedagogical practices and classroom-based action research',
    'Critical policy analysis and implementation in local contexts',
    'Teacher professional development and reflective practice',
    'Student engagement, assessment, and materials development in TESOL/Applied Linguistics'
  ],

  BUDGET_CATEGORIES: [
    'Participant Incentives (vouchers / small tokens)',
    'Printing & Photocopying of Research Instruments',
    'Academic Books & Reference Materials',
    'Other Justified Research Expense (non-salary, non-hardware)'
  ],

  EXPECTED_OUTPUT_OPTIONS: [
    'TERECONET Webinar / Seminar Presentation (Mandatory)',
    'Peer-Reviewed Journal Article',
    'Book Chapter in Edited Academic Volume',
    'Conference Presentation (National / International)',
    'Open-Access Teaching Materials / Policy Brief'
  ],

  COMMON_VN_BANKS: [
    'Vietcombank (VCB)', 'Techcombank (TCB)', 'BIDV', 'VietinBank', 'Agribank',
    'MB Bank (MBB)', 'ACB', 'VPBank', 'TPBank', 'Sacombank', 'VIB', 'HDBank', 'SHB', 'HSBC Vietnam', 'Other Bank'
  ],

  // Pre-loaded fallback call so the public front page displays full TESS Grant info immediately
  DEFAULT_PUBLIC_BATCH: {
    batchId: 'BATCH_001',
    batchCode: 'TESS27',
    title: 'TESS Research Grant (2026–2027 Cohort)',
    subtitle: 'An initiative established by the TESOL Research Collaboration Network (TERECONET) to support early-career teacher-researchers in advancing educational research across Vietnam.',
    maxGrantVND: 2000000,
    projectEndCap: '2027-06-30',
    intakeMode: 'OPEN_ROLLING',
    callDetails: {
      overview: 'Open to all TERECONET Affiliates—including core members, affiliates, TESS alumni, and members of TERECONET research groups—the TESS Research Grant aims to bridge the gap between educational theory and classroom practice. This grant provides seed funding and developmental peer-review support to help teacher-researchers transform research proposals into impactful, practice-oriented educational studies.',
      grantTerms: [
        'Grant Value: Up to 2,000,000 VND per project (disbursed in a single lump sum upon approval).',
        'Grant Duration: Valid for one (1) year from the date of award approval (all grant activities and funding cycles for the current cohort expire in June 2027).',
        'Application Mode: Applications are accepted and reviewed continuously on a rolling basis via this online portal.'
      ],
      focusAreas: [
        'Innovative pedagogical practices and classroom-based action research.',
        'Critical policy analysis and implementation in local contexts.',
        'Teacher professional development and reflective practice.',
        'Student engagement, assessment, and materials development in TESOL/Applied Linguistics.'
      ],
      eligibility: [
        'TERECONET Affiliation: Principal Investigator (PI) must be a TERECONET Affiliate (Core Member, Affiliate, TESS Alumni, or TERECONET Research Group Member) and upload proof of status upon sign-in. Co-investigators do not need to be affiliates.',
        'Scope of Work: Proposed project must focus on educational research in language teaching and learning that connects theory to practice in Vietnam.',
        'Timeline: Project schedule must fall within the 1-year validity period ending on or before June 2027.',
        'Eligible Expenses: Participant incentives, printing/photocopying of instruments, and directly related academic books/references (excludes salaries, hardware, and unjustified personal travel).'
      ],
      reviewCriteria: [
        '1. Justification of Significance (5 pts): Clear grounding in the Vietnamese context and compelling rationale addressing a meaningful gap.',
        '2. Methodological Rigour (5 pts): Clear research questions, sound research design, appropriate instruments, BERA ethical safeguards, and realistic timeline.',
        '3. Impact & Expected Research Outputs (5 pts): Practical contribution to teacher development / TESOL community and concrete expected research outputs.',
        '4. Budget Justification (5 pts): Clear, proportional, and reasonable allocation of requested funds (up to 2,000,000 VND).'
      ],
      obligations: [
        'Knowledge Sharing: Present completed research findings at a TERECONET webinar or seminar.',
        'Funding Acknowledgement: Formally acknowledge TERECONET support in all publications, presentations, and reports: "This research was supported by the TESS Research Grant awarded by the TESOL Research Collaboration Network (TERECONET)."'
      ],
      contactLead: 'Dr Tran Thanh Vu',
      contactEmail: 'vutranthanh.ed@gmail.com',
      organization: 'TESOL Research Collaboration Network (TERECONET)'
    }
  }
};
