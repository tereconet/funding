/**
 * TRGARS v3.1 — Evergreen Multi-Year Configuration + Publication & Educational Impact Reporting
 * NOTE: Keep your deployed GAS_WEB_APP_URL pasted on line 8 below!
 */
window.TRGARS_CONFIG = {
  // 1. Paste your deployed Google Apps Script Web App URL (/exec) below:
  GAS_WEB_APP_URL: 'https://script.google.com/macros/s/AKfycby4CDa0TelPIZALm3ukk1KubMIEh8ohyFQlG04p9xbKoeHpbhJGwjIDSmFTjytgBFMl/exec',

  // 2. Optional fallback Google Client ID (auto-loaded from Sheet 'Settings' tab if blank)
  FALLBACK_GOOGLE_CLIENT_ID: '335551357467-1eqlfle3ql6cmo3j1sa515hlri8490hs.apps.googleusercontent.com',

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

  PUBLICATION_OUTPUT_TYPES: [
    'Peer-Reviewed Journal Article',
    'Book Chapter in Edited Academic Volume',
    'Edited Academic Volume / Monograph',
    'Conference Proceedings Paper',
    'Open-Access Teaching Materials / Policy Brief',
    'TERECONET Webinar / Seminar Output & Slide Pack'
  ],

  COMMON_VN_BANKS: [
    'Vietcombank (VCB)', 'Techcombank (TCB)', 'BIDV', 'VietinBank', 'Agribank',
    'MB Bank (MBB)', 'ACB', 'VPBank', 'TPBank', 'Sacombank', 'VIB', 'HDBank', 'SHB', 'HSBC Vietnam', 'Other Bank'
  ],

  MERGE_TAGS_HELP: [
    '{{RecipientName}}', '{{ReviewerAffiliation}}', '{{AppID}}', '{{Version}}',
    '{{BatchTitle}}', '{{ProjectTitle}}', '{{FocusArea}}', '{{RequestedVND}}',
    '{{ApprovedVND}}', '{{ClaimedVND}}', '{{ReimbursedVND}}', '{{TransferRef}}',
    '{{AdminClaimNote}}', '{{FundingNote}}', '{{AcceptDeadline}}', '{{ReviewDeadline}}',
    '{{ReviewerFeedbackBlock}}', '{{PubID}}', '{{GrantReference}}', '{{OutputType}}',
    '{{PublicationTitle}}', '{{VenuePublisher}}', '{{PubStatus}}', '{{AdminPubNote}}',
    '{{FanpagePostURL}}', '{{ActionLink}}', '{{SenderName}}'
  ],

  // Evergreen Multi-Year Default Call Template (Zero fixed-year hardcoding)
  DEFAULT_PUBLIC_BATCH: {
    batchId: 'BATCH_001',
    batchCode: 'TESS',
    title: 'TESS Research Grant',
    subtitle: 'An ongoing initiative established by the TESOL Research Collaboration Network (TERECONET) to support teacher-researchers in advancing practice-oriented educational research across Vietnam.',
    maxGrantVND: 2000000,
    projectEndCap: '',
    intakeMode: 'OPEN_ROLLING',
    callDetails: {
      overview: 'Open to all TERECONET Affiliates—including core members, affiliates, TESS alumni, and members of TERECONET research groups—the TESS Research Grant aims to bridge the gap between educational theory and classroom practice. This grant provides seed funding and developmental peer-review support to help teacher-researchers transform research proposals into impactful, practice-oriented educational studies.',
      grantTerms: [
        'Grant Value: Up to 2,000,000 VND per project (reimbursed via one combined receipt claim after grant approval).',
        'Grant Duration: Valid for up to one (1) year (12 months) from the date of award approval.',
        'Application Mode: Accepted and reviewed continuously on a rolling basis across funding rounds.'
      ],
      focusAreas: [
        'Innovative pedagogical practices and classroom-based action research.',
        'Critical policy analysis and implementation in local contexts.',
        'Teacher professional development and reflective practice.',
        'Student engagement, assessment, and materials development in TESOL/Applied Linguistics.'
      ],
      eligibility: [
        'TERECONET Affiliation: Principal Investigator (PI) must be a TERECONET Affiliate (Core Member, Affiliate, TESS Alumni, or TERECONET Research Group Member) with verifiable proof of status. Co-investigators do not need to be affiliates.',
        'Scope of Work: Educational research in language teaching and learning relevant to Vietnam that connects theory to practice.',
        'Timeline: Proposed project schedule must be achievable within 6–12 months from award approval (or within the batch timeframe if specified).',
        'Eligible Budget Items: Participant incentives, printing/photocopying of instruments, and directly relevant academic books/references (excludes salaries, hardware, and unjustified personal travel).'
      ],
      reviewCriteria: [
        '1. Justification of Significance (5 pts): Clear grounding in the Vietnamese educational context and compelling rationale addressing a meaningful gap.',
        '2. Methodological Rigour (5 pts): Clear research questions, sound research design, appropriate instruments, BERA ethical safeguards, and realistic timeline.',
        '3. Impact & Expected Research Outputs (5 pts): Practical contribution to teacher development / TESOL community and concrete expected research outputs.',
        '4. Budget Justification (5 pts): Clear, proportional, and eligible allocation of requested funds (up to 2,000,000 VND).'
      ],
      obligations: [
        'Knowledge Sharing: Present completed research findings at a TERECONET webinar or seminar.',
        'Funding Acknowledgement: Formally acknowledge TERECONET support in all resulting publications, presentations, and reports: "This research was supported by the TESS Research Grant awarded by the TESOL Research Collaboration Network (TERECONET)."'
      ],
      contactLead: 'Dr Tran Thanh Vu',
      contactEmail: 'vutranthanh.ed@gmail.com',
      organization: 'TESOL Research Collaboration Network (TERECONET)'
    }
  }
};
