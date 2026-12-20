/**
 * TRGARS v3.1.3 — Alpine.js Application Store & State Machine (+ Publication Reporting & AI Markdown/PDF Export)
 * Includes:
 * - Official TERECONET Sign-In Modal + Google Identity Services
 * - Evergreen Multi-Year Call Editor & Vietnam Timezone Date Formatting
 * - Full Email Templates Editor, Outgoing Email Customizer & Reminder Modal
 */
window.trgarsApp = function () {
  var CFG = window.TRGARS_CONFIG;
  var API = window.TRGARS_API;

  function cleanDateStr(val) {
    if (!val) return '';
    var s = String(val).trim();
    if (!s) return '';
    if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
    var d = new Date(s);
    if (!isNaN(d.getTime())) {
      try {
        return new Intl.DateTimeFormat('en-CA', {
          timeZone: 'Asia/Ho_Chi_Minh',
          year: 'numeric',
          month: '2-digit',
          day: '2-digit'
        }).format(d);
      } catch (e) {
        return d.toISOString().slice(0, 10);
      }
    }
    return s;
  }


  function formatDDMMYYYY(val) {
    var clean = cleanDateStr(val);
    if (!clean) return '';
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(clean);
    if (m) return m[3] + '/' + m[2] + '/' + m[1];
    return clean;
  }

  function emptyPubReportForm(user, defaultApp) {
    var hasApp = Boolean(defaultApp && defaultApp.appId);
    return {
      pubId: '',
      status: 'SUBMITTED',
      grantOrigin: hasApp ? 'PORTAL_GRANT' : 'PRE_PORTAL_GRANT',
      appId: hasApp ? defaultApp.appId : '',
      legacyGrantInfo: {
        grantProgram: 'TESS Research Grant (Pre-Portal)',
        awardPeriod: '',
        projectTitle: '',
        grantCodeOrNote: ''
      },
      submitterName: (user && user.fullName) || '',
      submitterAffiliation: (user && user.affiliation) || '',
      outputType: (CFG.PUBLICATION_OUTPUT_TYPES && CFG.PUBLICATION_OUTPUT_TYPES[0]) || 'Peer-Reviewed Journal Article',
      publicationTitle: '',
      authorsText: (user && user.fullName) || '',
      venuePublisher: '',
      publicationDate: '',
      doiOrUrl: '',
      fullCitation: '',
      hasAcknowledgement: true,
      acknowledgementText: 'This research was supported by the TESS Research Grant awarded by the TESOL Research Collaboration Network (TERECONET).',
      educationalImpact: {
        classroomLearnerImpact: '',
        teacherPracticeImpact: '',
        broaderEducationalTakeaway: '',
        fanpageQuote: ''
      },
      authorBio: '',
      portraitUrl: '',
      hasPortraitFile: false,
      portraitFilename: '',
      hasPdfProof: false,
      pdfProofFilename: '',
      fanpageConsent: true,
      adminNote: '',
      fanpagePostUrl: ''
    };
  }

  function callDetailsToTextObj(cd) {
    var src = cd || CFG.DEFAULT_PUBLIC_BATCH.callDetails || {};
    return {
      overview: src.overview || '',
      grantTerms: (src.grantTerms || []).join('\n'),
      focusAreas: (src.focusAreas || []).join('\n'),
      eligibility: (src.eligibility || []).join('\n'),
      reviewCriteria: (src.reviewCriteria || []).join('\n'),
      obligations: (src.obligations || []).join('\n'),
      contactLead: src.contactLead || 'Dr Tran Thanh Vu',
      contactEmail: src.contactEmail || 'vutranthanh.ed@gmail.com',
      organization: src.organization || 'TESOL Research Collaboration Network (TERECONET)'
    };
  }

  function textObjToCallDetails(txt) {
    function splitLines(s) {
      return String(s || '')
        .split('\n')
        .map(function (line) { return line.trim(); })
        .filter(Boolean);
    }
    return {
      overview: String(txt.overview || '').trim(),
      grantTerms: splitLines(txt.grantTerms),
      focusAreas: splitLines(txt.focusAreas),
      eligibility: splitLines(txt.eligibility),
      reviewCriteria: splitLines(txt.reviewCriteria),
      obligations: splitLines(txt.obligations),
      contactLead: String(txt.contactLead || 'Dr Tran Thanh Vu').trim(),
      contactEmail: String(txt.contactEmail || 'vutranthanh.ed@gmail.com').trim(),
      organization: String(txt.organization || 'TESOL Research Collaboration Network (TERECONET)').trim()
    };
  }

  function emptyApplicationForm(batch) {
    var b = batch || CFG.DEFAULT_PUBLIC_BATCH;
    return {
      appId: '',
      batchId: b.batchId,
      batchTitle: b.title,
      maxGrantVND: Number(b.maxGrantVND) || 2000000,
      appStatus: 'DRAFT',
      fundingStatus: 'NONE',
      approvedAmountVND: 0,
      fundingNote: '',
      currentVersion: 1,
      revisionNote: '',
      projectTitle: '',
      focusArea: '',
      coInvestigators: [],
      proposal: {
        rationale: '',
        researchQuestions: '',
        participants: '',
        instruments: '',
        procedure: '',
        implications: '',
        expectedOutputs: ['TERECONET Webinar / Seminar Presentation (Mandatory)'],
        outputsDetail: ''
      },
      timeline: [
        { phase: 'Phase 1', activity: 'Instrument design & BERA participant consent preparation', estimatedDates: 'Months 1–2' },
        { phase: 'Phase 2', activity: 'Data collection & classroom implementation', estimatedDates: 'Months 3–6' },
        { phase: 'Phase 3', activity: 'Data analysis & manuscript/report writing', estimatedDates: 'Months 7–10' },
        { phase: 'Final Milestone', activity: 'Final Report Submission & TERECONET Webinar Presentation', estimatedDates: 'Within 12 months of award' }
      ],
      budgetItems: [
        {
          category: CFG.BUDGET_CATEGORIES[0],
          item: '',
          qty: 1,
          unitCostVND: 0,
          justification: ''
        }
      ],
      ethics: {
        informedConsent: '',
        anonymityStorage: '',
        riskManagement: '',
        recordingPlanned: 'NO'
      },
      bankDetails: {
        bankName: '',
        branch: '',
        accountHolder: '',
        accountNumber: ''
      },
      declarations: {
        isAffiliate: false,
        isBlinded: false,
        agreeWebinar: false,
        agreeAcknowledgement: false
      },
      anonymizedReviews: [],
      postAward: {}
    };
  }

  function emptyBatchForm() {
    var def = CFG.DEFAULT_PUBLIC_BATCH;
    return {
      batchId: '',
      batchCode: '',
      title: 'TESS Research Grant',
      subtitle: def.subtitle,
      maxGrantVND: 2000000,
      totalPoolVND: 20000000,
      projectEndCap: '',
      intakeMode: 'OPEN_ROLLING',
      visibility: 'PUBLIC',
      senderName: 'TESS Research Grant (TERECONET)',
      callDetails: JSON.parse(JSON.stringify(def.callDetails || {}))
    };
  }


  function emptyClaimForm() {
    return {
      items: [
        {
          date: '',
          category: CFG.BUDGET_CATEGORIES[0],
          description: '',
          receiptNo: '',
          amountVND: 0
        }
      ],
      receiptFolderUrl: '',
      claimantNote: ''
    };
  }

  return {
    config: CFG,
    backendConfigured: API.isBackendConfigured(),
    busy: false,
    banner: { message: '', type: 'info' },

    activeTab: 'PUBLIC_CALL',
    managerSubTab: 'APPLICATIONS',

    googleClientId: CFG.FALLBACK_GOOGLE_CLIENT_ID || '',
    publicBatches: [CFG.DEFAULT_PUBLIC_BATCH],
    selectedPublicBatchId: CFG.DEFAULT_PUBLIC_BATCH.batchId,
    featuredPublications: [],
    postLoginTab: '',

    user: null,
    showSignInModal: false,
    showProfileModal: false,
    showConsentModal: false,
    showPubBriefModal: false,
    activePubBrief: null,
    showReminderModal: false,
    showThankModal: false,
    pendingProofFileObj: null,
    pendingReceiptFileObj: null,
    pendingPubPdfObj: null,
    pendingPortraitFileObj: null,

    profileForm: {
      fullName: '',
      affiliation: '',
      contactEmail: '',
      phone: '',
      affiliateCategory: '',
      affiliateNote: ''
    },

    myApplications: [],
    editingApp: null,
    appForm: emptyApplicationForm(CFG.DEFAULT_PUBLIC_BATCH),
    claimForm: emptyClaimForm(),
    reportForm: {
      finalReportUrl: '',
      webinarDate: '',
      finalSummary: '',
      outputsCitation: ''
    },

    myPublicationReports: [],
    editingPubReport: false,
    pubForm: emptyPubReportForm(null, null),

    activeReviewToken: '',
    myReviews: [],
    activeReview: null,
    reviewForm: {
      reviewerName: '',
      reviewerAffiliation: '',
      declineReason: '',
      compliance: {
        scopeMet: 'YES',
        timelineMet: 'YES',
        budgetEligible: 'YES',
        beraEthicsMet: 'YES',
        complianceNotes: ''
      },
      scores: {
        significance: 4,
        significanceNote: '',
        rigour: 4,
        rigourNote: '',
        impactOutputs: 4,
        impactOutputsNote: '',
        budget: 4,
        budgetNote: ''
      },
      recommendation: '',
      commentsToApplicant: '',
      commentsToCommittee: ''
    },

    managedBatches: [],
    managedApplications: [],
    selectedManagedApp: null,
    managedPublicationReports: [],
    selectedManagedPub: null,
    pubReviewForm: {
      status: 'VERIFIED',
      adminNote: '',
      fanpagePostUrl: '',
      sendEmail: true
    },
    adminConsole: null,

    inviteForm: {
      reviewerName: '',
      reviewerEmail: '',
      reviewerAffiliation: '',
      acceptDueDate: '',
      reviewDueDate: '',
      isReinvite: false,
      customizeEmail: false,
      customSubject: '',
      customBody: ''
    },
    coordRecForm: {
      recommendation: 'APPROVE',
      note: ''
    },
    decisionForm: {
      decision: 'APPROVED',
      approvedAmountVND: 0,
      fundingNote: '',
      editorialNote: '',
      customizeEmail: false,
      customSubject: '',
      customBody: ''
    },
    claimReviewForm: {
      decision: 'REIMBURSED',
      reimbursedAmountVND: 0,
      transferRef: '',
      adminNote: '',
      sendEmail: true,
      customizeEmail: false,
      customSubject: '',
      customBody: ''
    },
    fundingUpdateForm: {
      fundingStatus: 'AWAITING_RECEIPTS',
      approvedAmountVND: 0,
      fundingNote: '',
      notifyGrantee: false
    },
    thankForm: {
      reviewId: '',
      reviewerName: '',
      reviewerEmail: '',
      subject: '',
      body: ''
    },

    batchForm: emptyBatchForm(),
    batchCallText: callDetailsToTextObj(CFG.DEFAULT_PUBLIC_BATCH.callDetails),

    templateForm: {
      triggerKey: '',
      subjectTemplate: '',
      bodyTemplate: ''
    },

    reminderForm: {
      to: '',
      subject: '',
      body: '',
      targetId: ''
    },

    roleForm: {
      email: '',
      fullName: '',
      accessLevel: 'COORDINATOR_ALL'
    },
    settingsForm: {
      portalBaseUrl: '',
      googleClientId: '',
      adminNotifyEmail: 'vutranthanh.ed@gmail.com',
      systemSenderName: 'TERECONET Research Grant Secretariat'
    },

    get currentPublicBatch() {
      var found = this.publicBatches.find(b => b.batchId === this.selectedPublicBatchId);
      return found || this.publicBatches[0] || CFG.DEFAULT_PUBLIC_BATCH;
    },

    formatVND(amount) {
      var n = Math.round(Number(amount) || 0);
      return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    },

    get approvedMyGrants() {
      return (this.myApplications || []).filter(function (a) {
        return a.appStatus === 'APPROVED';
      });
    },

    formatCleanDate(val) {
      return cleanDateStr(val);
    },

    formatDisplayDate(val) {
      return formatDDMMYYYY(val);
    },

    formatShortDate(iso) {
      if (!iso) return '-';
      var d = new Date(iso);
      if (isNaN(d.getTime())) return String(iso);
      return d.toISOString().replace('T', ' ').slice(0, 16);
    },

    wordCount(text) {
      var s = String(text || '').trim();
      return s ? s.split(/\s+/).length : 0;
    },

    computedBudgetTotal() {
      return (this.appForm.budgetItems || []).reduce(function (sum, item) {
        var q = Math.max(0, Number(item.qty) || 0);
        var u = Math.max(0, Number(item.unitCostVND) || 0);
        return sum + Math.round(q * u);
      }, 0);
    },

    computedReviewScore() {
      var sc = this.reviewForm.scores || {};
      return (Number(sc.significance) || 0) +
             (Number(sc.rigour) || 0) +
             (Number(sc.impactOutputs) || 0) +
             (Number(sc.budget) || 0);
    },

    isAppEditable() {
      return ['DRAFT', 'REVISION_REQUESTED'].indexOf(this.appForm.appStatus) !== -1;
    },

    isBankLocked(appObj) {
      var target = appObj || this.appForm || {};
      var fs = target.fundingStatus || 'NONE';
      var clm = target.postAward && target.postAward.reimbursementClaim;
      return ['REIMBURSED', 'FUNDED_ACTIVE', 'GRANT_COMPLETED'].indexOf(fs) !== -1 ||
             Boolean(clm && clm.status === 'REIMBURSED');
    },

    isClaimEditable() {
      if (this.appForm.appStatus !== 'APPROVED') return false;
      if (this.isBankLocked(this.appForm)) return false;
      var clm = this.appForm.postAward && this.appForm.postAward.reimbursementClaim;
      if (!clm) return true;
      return clm.status === 'NEEDS_CLARIFICATION';
    },

    computedClaimTotal() {
      return (this.claimForm.items || []).reduce(function (sum, it) {
        return sum + Math.max(0, Math.round(Number(it.amountVND) || 0));
      }, 0);
    },

    computedReimbursablePayout() {
      var total = this.computedClaimTotal();
      var cap = Math.max(0, Math.round(Number(this.appForm.approvedAmountVND) || 0));
      return cap > 0 ? Math.min(total, cap) : total;
    },

    getPriorRoundReviewersForReinvite(ma) {
      if (!ma || Number(ma.currentVersion) <= 1 || !Array.isArray(ma.reviews)) return [];
      var curVer = Number(ma.currentVersion);
      var invitedCurrent = {};
      ma.reviews.forEach(function (r) {
        if (Number(r.version) === curVer && ['INVITED', 'ACCEPTED', 'SUBMITTED'].indexOf(r.status) !== -1) {
          invitedCurrent[String(r.reviewerEmail || '').toLowerCase()] = true;
        }
      });
      var seen = {};
      var list = [];
      ma.reviews.forEach(function (r) {
        var em = String(r.reviewerEmail || '').toLowerCase();
        if (Number(r.version) < curVer && em && !invitedCurrent[em] && !seen[em]) {
          seen[em] = true;
          list.push(r);
        }
      });
      return list;
    },

    canReinviteReviewerRow(ma, rv) {
      if (!ma || !rv) return false;
      if (['SUBMITTED', 'UNDER_REVIEW'].indexOf(ma.appStatus) === -1) return false;
      var curVer = Number(ma.currentVersion) || 1;
      if (Number(rv.version) >= curVer) return false;
      var em = String(rv.reviewerEmail || '').toLowerCase();
      return !(ma.reviews || []).some(function (r) {
        return Number(r.version) === curVer &&
               String(r.reviewerEmail || '').toLowerCase() === em &&
               ['INVITED', 'ACCEPTED', 'SUBMITTED'].indexOf(r.status) !== -1;
      });
    },

    notify(msg, type) {
      this.banner = { message: msg, type: type || 'info' };
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },

    switchTab(tab) {
      this.activeTab = tab;
      if (tab !== 'MY_GRANTS') this.editingApp = null;
      if (tab !== 'MY_PUBLICATIONS') this.editingPubReport = false;
      if (tab === 'PUBLIC_CALL') {
        this.$nextTick(() => this.renderGoogleButtons());
      }
    },

    promptSignInForPublications() {
      this.postLoginTab = 'MY_PUBLICATIONS';
      this.openSignInModal();
    },

    openSignInModal() {
      this.showSignInModal = true;
      this.$nextTick(() => this.renderGoogleButtons());
    },

    async init() {
      this.backendConfigured = API.isBackendConfigured();

      var params = new URLSearchParams(window.location.search);
      var urlRevToken = (params.get('reviewToken') || '').trim();
      var urlBatchCode = (params.get('batch') || '').trim();

      if (urlRevToken) {
        this.activeReviewToken = urlRevToken;
        localStorage.setItem(CFG.STORAGE_KEYS.PENDING_REVIEW_TOKEN, urlRevToken);
      }

      if (!this.backendConfigured) return;

      try {
        var pub = await API.call('getPublicPortal', { batchCode: urlBatchCode }, '');
        if (pub.googleClientId) this.googleClientId = pub.googleClientId;
        if (pub.batches && pub.batches.length > 0) {
          this.publicBatches = pub.batches;
          this.selectedPublicBatchId = pub.batches[0].batchId;
        }
        if (Array.isArray(pub.featuredPublications)) {
          this.featuredPublications = pub.featuredPublications;
        }
      } catch (err) {
        this.notify('Could not load portal configuration: ' + err.message, 'error');
      }

      var savedSession = localStorage.getItem(CFG.STORAGE_KEYS.SESSION_TOKEN) || '';
      if (savedSession) {
        try {
          await this.loadWorkspace();
        } catch (ignore) {
          localStorage.removeItem(CFG.STORAGE_KEYS.SESSION_TOKEN);
          this.user = null;
        }
      }

      if (this.activeReviewToken) {
        await this.loadTokenReview(this.activeReviewToken);
      }

      this.initGoogleIdentity();
    },

    initGoogleIdentity() {
      var self = this;
      if (!self.googleClientId) return;

      var attempts = 0;
      var timer = setInterval(function () {
        attempts++;
        if (window.google && window.google.accounts && window.google.accounts.id) {
          clearInterval(timer);
          window.google.accounts.id.initialize({
            client_id: self.googleClientId,
            callback: function (resp) {
              self.handleGoogleCredentialResponse(resp);
            }
          });
          self.renderGoogleButtons();
        } else if (attempts > 25) {
          clearInterval(timer);
        }
      }, 250);
    },

    renderGoogleButtons() {
      if (!this.googleClientId || !window.google || !window.google.accounts) return;

      var heroEl = document.getElementById('google-signin-btn-hero');
      if (heroEl) {
        heroEl.innerHTML = '';
        window.google.accounts.id.renderButton(heroEl, {
          theme: 'filled_blue',
          size: 'large',
          text: 'signin_with',
          shape: 'rectangular'
        });
      }

      var modalEl = document.getElementById('google-signin-btn-modal');
      if (modalEl) {
        modalEl.innerHTML = '';
        window.google.accounts.id.renderButton(modalEl, {
          theme: 'filled_blue',
          size: 'large',
          text: 'signin_with',
          shape: 'rectangular',
          width: 280
        });
      }
    },

    async handleGoogleCredentialResponse(response) {
      if (!response || !response.credential) return;
      this.busy = true;
      try {
        var pendingRev = this.activeReviewToken || localStorage.getItem(CFG.STORAGE_KEYS.PENDING_REVIEW_TOKEN) || '';
        var auth = await API.call('googleLogin', {
          credential: response.credential,
          reviewToken: pendingRev
        }, '');

        localStorage.setItem(CFG.STORAGE_KEYS.SESSION_TOKEN, auth.sessionToken);
        localStorage.removeItem(CFG.STORAGE_KEYS.PENDING_REVIEW_TOKEN);
        this.user = auth.user;
        this.showSignInModal = false;

        await this.loadWorkspace();

        var targetAfterLogin = this.postLoginTab;
        this.postLoginTab = '';

        if (targetAfterLogin === 'MY_PUBLICATIONS') {
          this.switchTab('MY_PUBLICATIONS');
          this.startNewPubReport(null);
        } else if (!this.user.profileComplete) {
          this.openProfileModal();
          this.notify('Welcome! Please confirm your official TERECONET credentials and Affiliate status.', 'info');
        } else if (auth.boundReviewId || this.activeReviewToken) {
          this.switchTab('MY_REVIEWS');
        } else if (this.user.isGlobalAdmin) {
          this.switchTab('MANAGER_HUB');
        } else {
          this.switchTab('MY_GRANTS');
        }
      } catch (err) {
        this.notify('Google Sign-In failed: ' + err.message, 'error');
      } finally {
        this.busy = false;
      }
    },

    async logout() {
      try {
        if (this.backendConfigured) await API.call('logout', {});
      } catch (ignore) {}
      localStorage.removeItem(CFG.STORAGE_KEYS.SESSION_TOKEN);
      this.user = null;
      this.myApplications = [];
      this.myReviews = [];
      this.myPublicationReports = [];
      this.managedApplications = [];
      this.managedPublicationReports = [];
      this.selectedManagedPub = null;
      this.adminConsole = null;
      this.editingApp = null;
      this.editingPubReport = false;
      this.switchTab('PUBLIC_CALL');
    },

    async loadWorkspace() {
      var ws = await API.call('getWorkspaceData', {});
      this.user = ws.user;
      if (ws.applicantBatches && ws.applicantBatches.length > 0) {
        this.publicBatches = ws.applicantBatches;
      }
      this.myApplications = ws.myApplications || [];
      this.myReviews = ws.myReviews || [];
      this.myPublicationReports = ws.myPublicationReports || [];
      this.managedBatches = ws.managedBatches || [];
      this.managedApplications = ws.managedApplications || [];
      this.managedPublicationReports = ws.managedPublicationReports || [];
      this.adminConsole = ws.adminConsole || null;

      if (this.adminConsole) {
        if (this.adminConsole.settings) {
          var s = this.adminConsole.settings;
          this.settingsForm = {
            portalBaseUrl: s.PORTAL_BASE_URL || '',
            googleClientId: s.GOOGLE_CLIENT_ID || '',
            adminNotifyEmail: s.ADMIN_NOTIFY_EMAIL || 'vutranthanh.ed@gmail.com',
            systemSenderName: s.SYSTEM_SENDER_NAME || 'TERECONET Research Grant Secretariat'
          };
        }
        if (!this.templateForm.triggerKey && this.adminConsole.emailTemplates && this.adminConsole.emailTemplates.length > 0) {
          this.selectEmailTemplate(this.adminConsole.emailTemplates[0]);
        }
      }

      if (this.managedBatches.length > 0 && !this.batchForm.batchId) {
        this.loadBatchIntoEditor(this.managedBatches[0]);
      }

      if (this.selectedManagedApp) {
        var updated = this.managedApplications.find(a => a.appId === this.selectedManagedApp.appId);
        if (updated) this.openManagedAppDetail(updated);
      }
      if (this.selectedManagedPub) {
        var updatedPub = this.managedPublicationReports.find(p => p.pubId === this.selectedManagedPub.pubId);
        if (updatedPub) this.openManagedPubDetail(updatedPub);
      }
    },

    // ========================================================================
    // PROFILE & AFFILIATE PROOF
    // ========================================================================

    openProfileModal() {
      if (!this.user) return;
      this.pendingProofFileObj = null;
      this.profileForm = {
        fullName: this.user.fullName || '',
        affiliation: this.user.affiliation || '',
        contactEmail: this.user.contactEmail || this.user.email || '',
        phone: this.user.phone || '',
        affiliateCategory: this.user.affiliateCategory || 'CORE_MEMBER',
        affiliateNote: this.user.affiliateNote || ''
      };
      this.showProfileModal = true;
    },

    async handleProofFileSelect(event) {
      var file = event.target.files && event.target.files[0];
      if (!file) return;
      try {
        this.pendingProofFileObj = await API.encodeProofFile(file);
      } catch (err) {
        event.target.value = '';
        this.pendingProofFileObj = null;
        this.notify(err.message, 'error');
      }
    },

    async saveProfile() {
      this.busy = true;
      try {
        var payload = Object.assign({}, this.profileForm);
        if (this.pendingProofFileObj) {
          payload.proofFile = this.pendingProofFileObj;
        }
        var res = await API.call('updateProfile', payload);
        this.user = res.user;
        this.showProfileModal = false;
        this.pendingProofFileObj = null;
        this.notify('System credentials and TERECONET status saved.', 'info');
      } catch (err) {
        this.notify(err.message, 'error');
      } finally {
        this.busy = false;
      }
    },

    // ========================================================================
    // APPLICANT FLOW
    // ========================================================================

    startOrContinueApplication(batch) {
      if (!this.user) {
        this.openSignInModal();
        return;
      }
      this.switchTab('MY_GRANTS');
      var existingDraft = this.myApplications.find(
        a => a.batchId === batch.batchId && ['DRAFT', 'REVISION_REQUESTED'].includes(a.appStatus)
      );
      if (existingDraft) {
        this.openApplicationEditor(existingDraft);
      } else {
        this.appForm = emptyApplicationForm(batch);
        this.editingApp = true;
        if (!this.user.applicantReady) {
          this.openProfileModal();
        }
      }
    },

    startNewApplicationModal() {
      this.startOrContinueApplication(this.currentPublicBatch);
    },

    openApplicationEditor(app) {
      var base = emptyApplicationForm({
        batchId: app.batchId,
        title: app.batchTitle,
        maxGrantVND: app.maxGrantVND
      });
      this.appForm = Object.assign(base, JSON.parse(JSON.stringify(app)));
      if (!this.appForm.proposal) this.appForm.proposal = base.proposal;
      if (!Array.isArray(this.appForm.proposal.expectedOutputs)) {
        this.appForm.proposal.expectedOutputs = [];
      }
      if (!Array.isArray(this.appForm.timeline) || this.appForm.timeline.length === 0) {
        this.appForm.timeline = base.timeline;
      }
      if (!Array.isArray(this.appForm.budgetItems) || this.appForm.budgetItems.length === 0) {
        this.appForm.budgetItems = base.budgetItems;
      }
      if (!this.appForm.ethics) this.appForm.ethics = base.ethics;
      if (!this.appForm.bankDetails) this.appForm.bankDetails = base.bankDetails;
      if (!this.appForm.declarations) this.appForm.declarations = base.declarations;

      this.pendingReceiptFileObj = null;
      var existingClaim = app.postAward && app.postAward.reimbursementClaim;
      if (existingClaim && Array.isArray(existingClaim.items) && existingClaim.items.length > 0) {
        this.claimForm = {
          items: JSON.parse(JSON.stringify(existingClaim.items)),
          receiptFolderUrl: existingClaim.receiptFolderUrl || '',
          claimantNote: existingClaim.claimantNote || ''
        };
      } else {
        this.claimForm = emptyClaimForm();
      }

      this.reportForm = {
        finalReportUrl: (app.postAward && app.postAward.finalReportUrl) || '',
        webinarDate: (app.postAward && app.postAward.webinarDate) || '',
        finalSummary: (app.postAward && app.postAward.finalSummary) || '',
        outputsCitation: (app.postAward && app.postAward.outputsCitation) || ''
      };
      this.editingApp = true;
    },

    addCoInvestigator() {
      this.appForm.coInvestigators.push({
        name: '', affiliation: '', email: '', phone: '', role: 'Co-Investigator'
      });
    },

    addTimelineRow() {
      this.appForm.timeline.push({ phase: '', activity: '', estimatedDates: '' });
    },

    addBudgetRow() {
      this.appForm.budgetItems.push({
        category: CFG.BUDGET_CATEGORIES[0],
        item: '',
        qty: 1,
        unitCostVND: 0,
        justification: ''
      });
    },

    async saveDraft() {
      this.busy = true;
      try {
        var res = await API.call('saveApplicationDraft', this.appForm);
        await this.loadWorkspace();
        this.openApplicationEditor(res.app);
        this.notify('Draft saved (' + res.app.appId + ').', 'info');
      } catch (err) {
        this.notify(err.message, 'error');
      } finally {
        this.busy = false;
      }
    },

    async submitProposal() {
      if (!this.user || !this.user.applicantReady) {
        this.openProfileModal();
        this.notify('Please complete your System Credentials and upload Proof of Affiliate Status before submitting.', 'error');
        return;
      }
      if (!confirm('Submit this grant proposal for double-blind peer review? You will receive an email confirmation upon submission.')) {
        return;
      }
      this.busy = true;
      try {
        var res = await API.call('submitApplication', this.appForm);
        await this.loadWorkspace();
        this.editingApp = null;
        this.notify('Application ' + res.app.appId + ' submitted! A confirmation receipt has been sent to your email.', 'info');
      } catch (err) {
        this.notify(err.message, 'error');
      } finally {
        this.busy = false;
      }
    },

    async saveUpdatedBankOnly() {
      this.busy = true;
      try {
        await API.call('updateApplicantBankDetails', {
          appId: this.appForm.appId,
          bankDetails: this.appForm.bankDetails
        });
        await this.loadWorkspace();
        this.notify('Disbursement bank account details updated.', 'info');
      } catch (err) {
        this.notify(err.message, 'error');
      } finally {
        this.busy = false;
      }
    },

    async withdrawMyApp(appId) {
      if (!confirm('Are you sure you want to withdraw application ' + appId + '?')) return;
      this.busy = true;
      try {
        await API.call('withdrawApplication', { appId: appId });
        await this.loadWorkspace();
        this.notify('Application ' + appId + ' has been withdrawn.', 'info');
      } catch (err) {
        this.notify(err.message, 'error');
      } finally {
        this.busy = false;
      }
    },

    addClaimItemRow() {
      this.claimForm.items.push({
        date: '',
        category: CFG.BUDGET_CATEGORIES[0],
        description: '',
        receiptNo: '',
        amountVND: 0
      });
    },

    prefillClaimFromBudget() {
      var bItems = this.appForm.budgetItems || [];
      if (bItems.length === 0) return;
      this.claimForm.items = bItems.map(function (b) {
        var lineAmt = Math.round((Number(b.qty) || 0) * (Number(b.unitCostVND) || 0));
        return {
          date: '',
          category: b.category || CFG.BUDGET_CATEGORIES[0],
          description: b.item || '',
          receiptNo: '',
          amountVND: lineAmt
        };
      });
      this.notify('Expense lines pre-filled from your proposed budget. Update actual dates, receipt numbers, and exact amounts spent.', 'info');
    },

    async handleReceiptFileSelect(event) {
      var file = event.target.files && event.target.files[0];
      if (!file) return;
      try {
        this.pendingReceiptFileObj = await API.encodeReceiptFile(file);
      } catch (err) {
        event.target.value = '';
        this.pendingReceiptFileObj = null;
        this.notify(err.message, 'error');
      }
    },

    async submitCombinedClaim() {
      if (!confirm('Submit your combined reimbursement claim and receipts now? (One combined receipt claim is processed per grant.)')) {
        return;
      }
      this.busy = true;
      try {
        var payload = {
          appId: this.appForm.appId,
          items: this.claimForm.items,
          receiptFolderUrl: this.claimForm.receiptFolderUrl,
          claimantNote: this.claimForm.claimantNote,
          bankDetails: this.appForm.bankDetails
        };
        if (this.pendingReceiptFileObj) {
          payload.receiptFile = this.pendingReceiptFileObj;
        }
        await API.call('submitReimbursementClaim', payload);
        this.pendingReceiptFileObj = null;
        await this.loadWorkspace();
        var refreshed = this.myApplications.find(a => a.appId === this.appForm.appId);
        if (refreshed) this.openApplicationEditor(refreshed);
        this.notify('Combined reimbursement claim submitted! The Grant Lead has been notified to verify your receipts.', 'info');
      } catch (err) {
        this.notify(err.message, 'error');
      } finally {
        this.busy = false;
      }
    },

    async downloadReceiptBundle(appObj) {
      var clm = appObj && appObj.postAward && appObj.postAward.reimbursementClaim;
      if (!clm || !clm.receiptFileId) return;
      this.busy = true;
      try {
        var fileData = await API.call('downloadReceiptFile', {
          appId: appObj.appId,
          fileId: clm.receiptFileId
        });
        API.triggerBase64Download(fileData.base64, fileData.mimeType, fileData.filename);
      } catch (err) {
        this.notify(err.message, 'error');
      } finally {
        this.busy = false;
      }
    },

    async submitFinalReport() {
      this.busy = true;
      try {
        await API.call('submitFinalGrantReport', Object.assign({ appId: this.appForm.appId }, this.reportForm));
        await this.loadWorkspace();
        this.editingApp = null;
        this.notify('Final report and TERECONET webinar details recorded. Thank you!', 'info');
      } catch (err) {
        this.notify(err.message, 'error');
      } finally {
        this.busy = false;
      }
    },

    // ========================================================================
    // PUBLICATION & EDUCATIONAL IMPACT REPORTING (PORTAL + PRE-PORTAL GRANTS)
    // ========================================================================

    openReportPublicationFromGrant(appObj) {
      if (!this.user) {
        this.promptSignInForPublications();
        return;
      }
      this.switchTab('MY_PUBLICATIONS');
      this.startNewPubReport(appObj || null);
    },

    startNewPubReport(preselectedApp) {
      if (!this.user) {
        this.promptSignInForPublications();
        return;
      }
      var defaultApp = preselectedApp || (this.approvedMyGrants.length > 0 ? this.approvedMyGrants[0] : null);
      this.pubForm = emptyPubReportForm(this.user, defaultApp);
      this.pendingPubPdfObj = null;
      this.pendingPortraitFileObj = null;
      this.editingPubReport = true;
    },

    openPubReportEditor(rep) {
      var base = emptyPubReportForm(this.user, null);
      var cloned = JSON.parse(JSON.stringify(rep));
      this.pubForm = Object.assign(base, cloned);
      this.pubForm.submitterName = (rep.submitterSnapshot && rep.submitterSnapshot.fullName) || (this.user && this.user.fullName) || '';
      this.pubForm.submitterAffiliation = (rep.submitterSnapshot && rep.submitterSnapshot.affiliation) || (this.user && this.user.affiliation) || '';
      this.pubForm.legacyGrantInfo = Object.assign(base.legacyGrantInfo, cloned.legacyGrantInfo || {});
      this.pubForm.educationalImpact = Object.assign(base.educationalImpact, cloned.educationalImpact || {});
      this.pendingPubPdfObj = null;
      this.pendingPortraitFileObj = null;
      this.editingPubReport = true;
    },

    isPubReportEditable() {
      if (!this.pubForm.pubId) return true;
      if (this.user && this.user.isGlobalAdmin) return true;
      return ['SUBMITTED', 'NEEDS_UPDATE'].indexOf(this.pubForm.status) !== -1;
    },

    async handlePubPdfSelect(event) {
      var file = event.target.files && event.target.files[0];
      if (!file) return;
      try {
        this.pendingPubPdfObj = await API.encodePublicationPdf(file);
      } catch (err) {
        event.target.value = '';
        this.pendingPubPdfObj = null;
        this.notify(err.message, 'error');
      }
    },

    async handlePortraitFileSelect(event) {
      var file = event.target.files && event.target.files[0];
      if (!file) return;
      try {
        this.pendingPortraitFileObj = await API.encodePortraitImage(file);
      } catch (err) {
        event.target.value = '';
        this.pendingPortraitFileObj = null;
        this.notify(err.message, 'error');
      }
    },

    async submitPubReport() {
      if (!this.user) {
        this.promptSignInForPublications();
        return;
      }
      if (!confirm('Submit this Publication & Educational Impact Report to TERECONET?')) {
        return;
      }
      this.busy = true;
      try {
        var payload = JSON.parse(JSON.stringify(this.pubForm));
        if (payload.publicationDate) {
          payload.publicationDate = formatDDMMYYYY(payload.publicationDate) || payload.publicationDate;
        }
        if (this.pendingPubPdfObj) {
          payload.pdfProofFile = this.pendingPubPdfObj;
        }
        if (this.pendingPortraitFileObj) {
          payload.portraitFile = this.pendingPortraitFileObj;
        }
        var res = await API.call('submitPublicationReport', payload);
        this.pendingPubPdfObj = null;
        this.pendingPortraitFileObj = null;
        await this.loadWorkspace();
        this.editingPubReport = false;
        this.notify('Publication Report ' + res.report.pubId + ' recorded! Thank you for sharing your educational impact with TERECONET.', 'info');
      } catch (err) {
        this.notify(err.message, 'error');
      } finally {
        this.busy = false;
      }
    },

    async downloadPubFile(pubObj, fileKind) {
      if (!pubObj || !pubObj.pubId) return;
      this.busy = true;
      try {
        var fileData = await API.call('downloadPublicationFile', {
          pubId: pubObj.pubId,
          fileKind: fileKind || 'PDF_PROOF'
        });
        API.triggerBase64Download(fileData.base64, fileData.mimeType, fileData.filename);
      } catch (err) {
        this.notify(err.message, 'error');
      } finally {
        this.busy = false;
      }
    },

    async deleteMyPubReport(pubId) {
      if (!confirm('Delete publication report ' + pubId + '? This cannot be undone.')) return;
      this.busy = true;
      try {
        await API.call('deletePublicationReport', { pubId: pubId });
        await this.loadWorkspace();
        if (this.selectedManagedPub && this.selectedManagedPub.pubId === pubId) {
          this.selectedManagedPub = null;
        }
        this.editingPubReport = false;
        this.notify('Publication report ' + pubId + ' deleted.', 'info');
      } catch (err) {
        this.notify(err.message, 'error');
      } finally {
        this.busy = false;
      }
    },

    openManagedPubDetail(mp) {
      this.selectedManagedPub = mp;
      this.pubReviewForm = {
        status: mp.status || 'VERIFIED',
        adminNote: mp.adminNote || '',
        fanpagePostUrl: mp.fanpagePostUrl || '',
        sendEmail: false
      };
    },

    async submitPubReviewDecision() {
      if (!this.selectedManagedPub) return;
      this.busy = true;
      try {
        var payload = {
          pubId: this.selectedManagedPub.pubId,
          status: this.pubReviewForm.status,
          adminNote: this.pubReviewForm.adminNote,
          fanpagePostUrl: this.pubReviewForm.fanpagePostUrl,
          sendEmail: Boolean(this.pubReviewForm.sendEmail)
        };
        await API.call('reviewPublicationReport', payload);
        await this.loadWorkspace();
        var pub = await API.call('getPublicPortal', {}, '');
        if (pub && Array.isArray(pub.featuredPublications)) {
          this.featuredPublications = pub.featuredPublications;
        }
        this.notify('Publication report ' + payload.pubId + ' updated to ' + payload.status + '.', 'info');
      } catch (err) {
        this.notify(err.message, 'error');
      } finally {
        this.busy = false;
      }
    },

    buildFanpagePostDraft(mp) {
      if (!mp) return '';
      var imp = mp.educationalImpact || {};
      var grantLine = mp.grantOrigin === 'PORTAL_GRANT'
        ? ('Supported by TESS Research Grant (' + mp.appId + (mp.linkedBatchTitle ? ' — ' + mp.linkedBatchTitle : '') + ')')
        : ('Supported by ' + ((mp.legacyGrantInfo && mp.legacyGrantInfo.grantProgram) || 'TESS Research Grant') +
           (mp.legacyGrantInfo && mp.legacyGrantInfo.awardPeriod ? ' (' + mp.legacyGrantInfo.awardPeriod + ')' : ''));

      var lines = [
        '[TERECONET RESEARCH SPOTLIGHT | EDUCATIONAL IMPACT]',
        '',
        'Congratulations to ' + mp.authorsText + ' on their new ' + (mp.outputType || 'publication').toLowerCase() + '!',
        '',
        'Title: "' + mp.publicationTitle + '"',
        'Published in: ' + mp.venuePublisher + (mp.publicationDate ? ' (' + formatDDMMYYYY(mp.publicationDate) + ')' : ''),
        grantLine
      ];
      if (mp.fullCitation) {
        lines.push('Citation: ' + mp.fullCitation);
      }
      if (mp.doiOrUrl) {
        lines.push('Read / DOI: ' + mp.doiOrUrl);
      }
      lines.push('');
      lines.push('--- KEY IMPACTS FOR EDUCATION ---');
      if (imp.classroomLearnerImpact) {
        lines.push('• Impact on Learners & Classroom Learning: ' + imp.classroomLearnerImpact);
      }
      if (imp.teacherPracticeImpact) {
        lines.push('• Takeaways for Teachers & Pedagogy: ' + imp.teacherPracticeImpact);
      }
      if (imp.broaderEducationalTakeaway) {
        lines.push('• Broader Educational Implications: ' + imp.broaderEducationalTakeaway);
      }
      if (imp.fanpageQuote) {
        lines.push('');
        lines.push('Author Reflection: "' + imp.fanpageQuote + '"');
      }
      if (mp.authorBio) {
        lines.push('');
        lines.push('About the Author(s): ' + mp.authorBio);
      }
      lines.push('');
      lines.push('#TERECONET #TESSResearchGrant #EducationalResearch #TESOLVietnam #ResearchToPractice');
      return lines.join('\n');
    },

    async copyFanpagePostDraft(mp) {
      var text = this.buildFanpagePostDraft(mp);
      try {
        await navigator.clipboard.writeText(text);
        this.notify('TERECONET Fanpage post draft copied to clipboard!', 'info');
      } catch (e) {
        this.notify('Could not auto-copy—select and copy the draft from the preview box below.', 'error');
      }
    },

    buildPubAiMarkdown(mp) {
      if (!mp) return '';
      var imp = mp.educationalImpact || {};
      var snap = mp.submitterSnapshot || {};
      var leg = mp.legacyGrantInfo || {};
      var pubDateFormatted = mp.publicationDate ? formatDDMMYYYY(mp.publicationDate) : 'Not specified';
      var isPortal = mp.grantOrigin === 'PORTAL_GRANT';
      var grantSummary = isPortal
        ? ('TESS Research Grant (Portal Grant ID: ' + (mp.appId || '-') + (mp.linkedBatchTitle ? ' | Batch: ' + mp.linkedBatchTitle : '') + ')')
        : ((leg.grantProgram || 'TESS Research Grant (Pre-Portal)') + (leg.awardPeriod ? ' — ' + leg.awardPeriod : ''));
      var fundedProjectTitle = isPortal
        ? (mp.linkedProjectTitle || 'See portal grant record ' + (mp.appId || ''))
        : (leg.projectTitle || 'Not specified');

      var lines = [
        '---',
        'document_type: TERECONET_AI_Facebook_Content_Brief',
        'report_id: "' + String(mp.pubId || '').replace(/"/g, '\\"') + '"',
        'status: "' + String(mp.status || 'SUBMITTED') + '"',
        'fanpage_consent: ' + (mp.fanpageConsent ? 'true' : 'false'),
        'output_category: "' + String(mp.outputType || '').replace(/"/g, '\\"') + '"',
        'publication_date: "' + String(pubDateFormatted).replace(/"/g, '\\"') + '"',
        'grant_origin: "' + String(mp.grantOrigin || '') + '"',
        '---',
        '',
        '# TERECONET Publication Report & AI Facebook Content Brief (' + (mp.pubId || 'DRAFT') + ')',
        '',
        '> **AI Content Generation Instructions (For TERECONET Facebook Fanpage):**',
        '> Use ONLY the verified facts in this brief to draft engaging Facebook fanpage content for the **TESOL Research Collaboration Network (TERECONET)**.',
        '> 1. **Lead with Educational Impact:** Open with a compelling, accessible hook highlighting what this study means for learners, classroom practice, and educators in Vietnam.',
        '> 2. **Tone & Audience:** Warm, scholarly yet accessible, collegial, and celebratory of teacher-researchers—avoiding clickbait or ungrounded claims.',
        '> 3. **Key Deliverables to Generate:** Provide (a) a primary English Facebook spotlight post (200–300 words) with scannable impact bullets, full citation/DOI link, TERECONET grant credit, and short author bio; (b) a concise Vietnamese-English bilingual alternative; and (c) a short image/portrait caption.',
        '> 4. **Consent Check:** Fanpage consent on record is **' + (mp.fanpageConsent ? 'GRANTED' : 'NOT GRANTED — DO NOT PUBLISH PUBLICLY WITHOUT AUTHOR APPROVAL') + '**.',
        '',
        '## 1. Publication & Bibliographic Metadata',
        '- **Report ID:** ' + (mp.pubId || '-'),
        '- **Output Category:** ' + (mp.outputType || '-'),
        '- **Title of Published Work:** ' + (mp.publicationTitle || '-'),
        '- **Author(s) (Published Order):** ' + (mp.authorsText || '-'),
        '- **Journal / Volume / Publisher:** ' + (mp.venuePublisher || '-'),
        '- **Publication Date:** ' + pubDateFormatted,
        '- **Official DOI / URL:** ' + (mp.doiOrUrl || 'Not provided'),
        '- **Full Bibliographic Citation:** ' + (mp.fullCitation || 'Not provided'),
        '',
        '## 2. TERECONET Grant Linkage & Funding Acknowledgement',
        '- **Grant Programme / Cohort:** ' + grantSummary,
        '- **Original Funded Research Project Title:** ' + fundedProjectTitle
      ];

      if (!isPortal && leg.grantCodeOrNote) {
        lines.push('- **Grant Reference / Research Group Note:** ' + leg.grantCodeOrNote);
      }
      lines.push('- **TERECONET Funding Acknowledged in Text:** ' + (mp.hasAcknowledgement ? 'Yes' : 'No'));
      if (mp.acknowledgementText) {
        lines.push('- **Verbatim Acknowledgement Text:** "' + mp.acknowledgementText + '"');
      }

      lines.push('');
      lines.push('## 3. Key Highlights: Impacts of the Research for Education');
      lines.push('');
      lines.push('### A. Impact on Learners & Classroom Learning');
      lines.push(imp.classroomLearnerImpact || '_Not provided._');
      lines.push('');
      lines.push('### B. Practical Takeaways for Teachers & Pedagogical Practice');
      lines.push(imp.teacherPracticeImpact || '_Not provided._');
      lines.push('');
      lines.push('### C. Broader Implications for Curriculum, Teacher Education, or Policy');
      lines.push(imp.broaderEducationalTakeaway || '_Not provided._');
      lines.push('');
      lines.push('### D. Author Reflection / Direct Quote for Fanpage');
      lines.push(imp.fanpageQuote ? ('> "' + imp.fanpageQuote + '"') : '_Not provided._');

      lines.push('');
      lines.push('## 4. Author Profile & Fanpage Media Kit');
      lines.push('- **Reporting Author:** ' + (snap.fullName || mp.submitterEmail || '-'));
      lines.push('- **Current Affiliation:** ' + (snap.affiliation || '-'));
      lines.push('- **TERECONET Category:** ' + (snap.affiliateCategory || '-'));
      lines.push('- **Author Bio for Fanpage:** ' + (mp.authorBio || 'Not provided'));
      lines.push('- **External High-Res Portrait Link:** ' + (mp.portraitUrl || 'None provided'));
      lines.push('- **Portal-Uploaded Portrait File:** ' + (mp.hasPortraitFile ? (mp.portraitFilename || 'Available in Admin Hub') : 'None uploaded'));
      lines.push('- **Internal PDF Proof Verified File:** ' + (mp.hasPdfProof ? (mp.pdfProofFilename || 'Uploaded (Internal Only)') : 'None'));
      if (mp.fanpagePostUrl) {
        lines.push('- **Published Fanpage Post URL:** ' + mp.fanpagePostUrl);
      }
      lines.push('');
      lines.push('## 5. Suggested Hashtags');
      lines.push('`#TERECONET` `#TESSResearchGrant` `#EducationalResearch` `#TESOLVietnam` `#ResearchToPractice` `#TeacherResearch`');
      lines.push('');

      return lines.join('\n');
    },

    exportPubReportMarkdown(mp) {
      if (!mp) return;
      var mdContent = this.buildPubAiMarkdown(mp);
      var safeId = String(mp.pubId || 'PUB_REPORT').replace(/[^A-Za-z0-9\-_]/g, '_');
      var slug = String(mp.publicationTitle || '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_+|_+$/g, '')
        .slice(0, 36);
      var filename = 'TERECONET_FB_AI_Brief_' + safeId + (slug ? '_' + slug : '') + '.md';

      var blob = new Blob([mdContent], { type: 'text/markdown;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      setTimeout(function () {
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }, 500);
      this.notify('Downloaded AI content brief: ' + filename, 'info');
    },

    async copyPubAiMarkdown(mp) {
      if (!mp) return;
      var mdContent = this.buildPubAiMarkdown(mp);
      try {
        await navigator.clipboard.writeText(mdContent);
        this.notify('Full AI Markdown Brief copied to clipboard! Paste directly into your AI assistant.', 'info');
      } catch (e) {
        this.notify('Could not auto-copy—use Export .md or select from the preview.', 'error');
      }
    },

    openPubBriefPreview(mp, autoPrint) {
      if (!mp) return;
      this.showConsentModal = false;
      this.activePubBrief = mp;
      this.showPubBriefModal = true;
      if (autoPrint) {
        var self = this;
        this.$nextTick(function () {
          setTimeout(function () {
            self.printActivePubBrief();
          }, 180);
        });
      }
    },

    printActivePubBrief() {
      if (!this.activePubBrief) return;
      var prevTitle = document.title;
      var safeId = String(this.activePubBrief.pubId || 'PUB_REPORT').replace(/[^A-Za-z0-9\-_]/g, '_');
      document.title = 'TERECONET_FB_AI_Brief_' + safeId;
      window.print();
      setTimeout(function () {
        document.title = prevTitle;
      }, 600);
    },

    // ========================================================================
    // DOUBLE-BLIND REVIEWER WORKSPACE
    // ========================================================================

    async loadTokenReview(rawToken) {
      this.busy = true;
      try {
        var res = await API.call('getReviewByToken', { reviewToken: rawToken });
        this.switchTab('MY_REVIEWS');
        this.openReviewWorkspace(res.review);
      } catch (err) {
        this.notify(err.message, 'error');
      } finally {
        this.busy = false;
      }
    },

    openReviewWorkspace(rev) {
      this.activeReview = rev;
      var comp = rev.compliance || {};
      var sc = rev.scores || {};
      this.reviewForm = {
        reviewerName: rev.reviewerName || (this.user && this.user.fullName) || '',
        reviewerAffiliation: rev.reviewerAffiliation || (this.user && this.user.affiliation) || '',
        declineReason: '',
        compliance: {
          scopeMet: comp.scopeMet || 'YES',
          timelineMet: comp.timelineMet || 'YES',
          budgetEligible: comp.budgetEligible || 'YES',
          beraEthicsMet: comp.beraEthicsMet || 'YES',
          complianceNotes: comp.complianceNotes || ''
        },
        scores: {
          significance: Number(sc.significance) || 4,
          significanceNote: sc.significanceNote || '',
          rigour: Number(sc.rigour) || 4,
          rigourNote: sc.rigourNote || '',
          impactOutputs: Number(sc.impactOutputs) || 4,
          impactOutputsNote: sc.impactOutputsNote || '',
          budget: Number(sc.budget) || 4,
          budgetNote: sc.budgetNote || ''
        },
        recommendation: rev.recommendation || '',
        commentsToApplicant: rev.commentsToApplicant || '',
        commentsToCommittee: rev.commentsToCommittee || ''
      };
    },

    async respondInvite(decision) {
      this.busy = true;
      try {
        var res = await API.call('respondReviewerInvite', {
          reviewToken: this.activeReviewToken,
          reviewId: this.activeReview.reviewId,
          decision: decision,
          reviewerName: this.reviewForm.reviewerName,
          reviewerAffiliation: this.reviewForm.reviewerAffiliation,
          declineReason: this.reviewForm.declineReason
        });
        this.activeReview.status = res.status;
        if (this.user) await this.loadWorkspace();
        if (decision === 'DECLINE') {
          this.activeReview = null;
          this.activeReviewToken = '';
          this.notify('Thank you for letting us know. Your decline response has been recorded.', 'info');
        } else {
          this.notify('Thank you for accepting! You can now complete the 20-point evaluation rubric below.', 'info');
        }
      } catch (err) {
        this.notify(err.message, 'error');
      } finally {
        this.busy = false;
      }
    },

    async submitCompletedReview() {
      if (!confirm('Submit your final scored review to the TERECONET Grant Committee?')) return;
      this.busy = true;
      try {
        var payload = Object.assign({
          reviewToken: this.activeReviewToken,
          reviewId: this.activeReview.reviewId
        }, this.reviewForm);

        var res = await API.call('submitReview', payload);
        this.activeReview.status = 'SUBMITTED';
        if (this.user) await this.loadWorkspace();
        this.notify('Review submitted (' + res.totalScore + '/20 — ' + res.recommendation + '). Thank you for supporting TERECONET researchers!', 'info');
      } catch (err) {
        this.notify(err.message, 'error');
      } finally {
        this.busy = false;
      }
    },

    // ========================================================================
    // ADMIN, COORDINATOR, EMAIL TEMPLATES & BATCH CALL EDITOR
    // ========================================================================

    findTemplateByTrigger(triggerKey) {
      var list = (this.adminConsole && this.adminConsole.emailTemplates) || [];
      return list.find(t => t.Trigger_Key === triggerKey) || null;
    },

    renderClientMergeVars(text, vars) {
      var out = String(text || '');
      Object.keys(vars || {}).forEach(function (k) {
        var v = vars[k] !== undefined && vars[k] !== null ? String(vars[k]) : '';
        out = out.replace(new RegExp('\\{\\{' + k + '\\}\\}', 'g'), v);
      });
      return out;
    },

    openManagedAppDetail(ma) {
      this.selectedManagedApp = ma;
      var plus7 = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);
      var plus21 = new Date(Date.now() + 21 * 86400000).toISOString().slice(0, 10);
      var invTpl = this.findTemplateByTrigger('REVIEWER_INVITE');

      this.inviteForm = {
        reviewerName: '',
        reviewerEmail: '',
        reviewerAffiliation: '',
        acceptDueDate: plus7,
        reviewDueDate: plus21,
        isReinvite: false,
        customizeEmail: false,
        customSubject: invTpl ? invTpl.Subject_Template : '',
        customBody: invTpl ? invTpl.Body_Template : ''
      };
      this.coordRecForm = {
        recommendation: (ma.coordRecommendation && ma.coordRecommendation.recommendation) || 'APPROVE',
        note: (ma.coordRecommendation && ma.coordRecommendation.note) || ''
      };
      this.decisionForm = {
        decision: 'APPROVED',
        approvedAmountVND: ma.approvedAmountVND > 0 ? ma.approvedAmountVND : ma.requestedAmountVND,
        fundingNote: ma.fundingNote || '',
        editorialNote: '',
        customizeEmail: false,
        customSubject: '',
        customBody: ''
      };
      this.refreshDecisionEmailDraft();

      var clm = ma.postAward && ma.postAward.reimbursementClaim;
      var defaultPayout = clm
        ? (Number(clm.reimbursedAmountVND) > 0
            ? Number(clm.reimbursedAmountVND)
            : (Number(clm.requestedReimbursementVND) || Math.min(Number(clm.totalReceiptsVND) || 0, Number(ma.approvedAmountVND) || 0)))
        : (Number(ma.approvedAmountVND) || 0);

      this.claimReviewForm = {
        decision: 'REIMBURSED',
        reimbursedAmountVND: defaultPayout,
        transferRef: (clm && clm.transferRef) || '',
        adminNote: (clm && clm.adminNote) || '',
        sendEmail: true,
        customizeEmail: false,
        customSubject: '',
        customBody: ''
      };
      this.refreshClaimEmailDraft();

      this.fundingUpdateForm = {
        fundingStatus: ma.fundingStatus && ma.fundingStatus !== 'NONE' ? ma.fundingStatus : 'AWAITING_RECEIPTS',
        approvedAmountVND: ma.approvedAmountVND > 0 ? ma.approvedAmountVND : ma.requestedAmountVND,
        fundingNote: ma.fundingNote || '',
        notifyGrantee: false
      };
    },

    prepareReinviteReviewer(rv) {
      if (!this.selectedManagedApp || !rv) return;
      var plus5 = new Date(Date.now() + 5 * 86400000).toISOString().slice(0, 10);
      var plus14 = new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10);
      var reinvTpl = this.findTemplateByTrigger('REVIEWER_REINVITE') || this.findTemplateByTrigger('REVIEWER_INVITE');

      this.inviteForm = {
        reviewerName: rv.reviewerName || '',
        reviewerEmail: rv.reviewerEmail || '',
        reviewerAffiliation: rv.reviewerAffiliation || '',
        acceptDueDate: plus5,
        reviewDueDate: plus14,
        isReinvite: true,
        customizeEmail: true,
        customSubject: reinvTpl ? reinvTpl.Subject_Template : '[Round {{Version}} Review Invitation] Revised Proposal {{AppID}} — {{BatchTitle}}',
        customBody: reinvTpl ? reinvTpl.Body_Template : ''
      };

      var box = document.getElementById('invite-reviewer-box');
      if (box) box.scrollIntoView({ behavior: 'smooth', block: 'center' });
    },

    openThankReviewerModal(ma, rv) {
      if (!ma || !rv) return;
      var tpl = this.findTemplateByTrigger('REVIEWER_THANK_YOU');
      var batchObj = this.managedBatches.find(b => b.batchId === ma.batchId);
      var senderName = (batchObj && batchObj.senderName) || this.settingsForm.systemSenderName || 'TERECONET Research Grant Secretariat';

      var vars = {
        RecipientName: rv.reviewerName || rv.reviewerEmail,
        ReviewerAffiliation: rv.reviewerAffiliation || 'Peer Reviewer',
        AppID: ma.appId,
        Version: rv.version,
        BatchTitle: ma.batchTitle || 'TESS Research Grant',
        ProjectTitle: ma.projectTitle || '',
        FocusArea: ma.focusArea || '',
        SenderName: senderName
      };

      var defaultSubj = tpl
        ? this.renderClientMergeVars(tpl.Subject_Template, vars)
        : ('[Thank You] Peer Review Completed for ' + ma.appId + ' (v' + rv.version + ') — ' + vars.BatchTitle);
      var defaultBody = tpl
        ? this.renderClientMergeVars(tpl.Body_Template, vars)
        : ('Dear ' + vars.RecipientName + ',\n\nThank you sincerely for completing your double-blind peer review of grant proposal ' + ma.appId + ' ("' + vars.ProjectTitle + '", Version v' + rv.version + ') for the ' + vars.BatchTitle + '.\n\nWith warm appreciation,\nDr Tran Thanh Vu\nGrant Lead, ' + senderName);

      this.thankForm = {
        reviewId: rv.reviewId,
        reviewerName: rv.reviewerName || rv.reviewerEmail,
        reviewerEmail: rv.reviewerEmail,
        subject: defaultSubj,
        body: defaultBody
      };
      this.showThankModal = true;
    },

    async sendThankYouNow() {
      this.busy = true;
      try {
        await API.call('thankReviewer', {
          reviewId: this.thankForm.reviewId,
          customSubject: this.thankForm.subject,
          customBody: this.thankForm.body
        });
        this.showThankModal = false;
        await this.loadWorkspace();
        this.notify('Appreciation email sent to ' + this.thankForm.reviewerName + ' (' + this.thankForm.reviewerEmail + ').', 'info');
      } catch (err) {
        this.notify(err.message, 'error');
      } finally {
        this.busy = false;
      }
    },

    toggleClaimEmailCustomize() {
      this.claimReviewForm.customizeEmail = !this.claimReviewForm.customizeEmail;
      if (this.claimReviewForm.customizeEmail) {
        this.refreshClaimEmailDraft();
      }
    },

    refreshClaimEmailDraft() {
      var key = this.claimReviewForm.decision === 'REIMBURSED' ? 'REIMBURSEMENT_PAID' : 'REIMBURSEMENT_REVISION';
      var tpl = this.findTemplateByTrigger(key);
      if (tpl) {
        this.claimReviewForm.customSubject = tpl.Subject_Template;
        this.claimReviewForm.customBody = tpl.Body_Template;
      }
    },

    async submitClaimReviewDecision() {
      var actionLabel = this.claimReviewForm.decision === 'REIMBURSED'
        ? ('Approve receipts & record reimbursement of ' + this.formatVND(this.claimReviewForm.reimbursedAmountVND) + ' VND')
        : 'Request receipt clarification / correction from grantee';
      if (!confirm(actionLabel + '?')) return;

      this.busy = true;
      try {
        await API.call('reviewReimbursementClaim', {
          appId: this.selectedManagedApp.appId,
          decision: this.claimReviewForm.decision,
          reimbursedAmountVND: this.claimReviewForm.reimbursedAmountVND,
          transferRef: this.claimReviewForm.transferRef,
          adminNote: this.claimReviewForm.adminNote,
          sendEmail: this.claimReviewForm.sendEmail,
          customSubject: this.claimReviewForm.customizeEmail ? this.claimReviewForm.customSubject : '',
          customBody: this.claimReviewForm.customizeEmail ? this.claimReviewForm.customBody : ''
        });
        await this.loadWorkspace();
        this.notify(
          this.claimReviewForm.decision === 'REIMBURSED'
            ? 'Reimbursement recorded and confirmation sent to grantee!'
            : 'Clarification request sent; grantee can now update and resubmit their receipt claim.',
          'info'
        );
      } catch (err) {
        this.notify(err.message, 'error');
      } finally {
        this.busy = false;
      }
    },

    toggleInviteEmailCustomize() {
      this.inviteForm.customizeEmail = !this.inviteForm.customizeEmail;
      if (this.inviteForm.customizeEmail && !this.inviteForm.customBody) {
        var tpl = this.findTemplateByTrigger('REVIEWER_INVITE');
        if (tpl) {
          this.inviteForm.customSubject = tpl.Subject_Template;
          this.inviteForm.customBody = tpl.Body_Template;
        }
      }
    },

    toggleDecisionEmailCustomize() {
      this.decisionForm.customizeEmail = !this.decisionForm.customizeEmail;
      if (this.decisionForm.customizeEmail) {
        this.refreshDecisionEmailDraft();
      }
    },

    refreshDecisionEmailDraft() {
      var key = this.decisionForm.decision === 'APPROVED'
        ? 'DECISION_APPROVED'
        : (this.decisionForm.decision === 'REVISION_REQUESTED' ? 'DECISION_REVISION' : 'DECISION_REJECTED');
      var tpl = this.findTemplateByTrigger(key);
      if (tpl) {
        this.decisionForm.customSubject = tpl.Subject_Template;
        this.decisionForm.customBody = tpl.Body_Template;
      }
    },

    async downloadApplicantProof(ma) {
      if (!ma.piSnapshot || !ma.piSnapshot.proofFileId) return;
      this.busy = true;
      try {
        var fileData = await API.call('downloadProofFile', {
          fileId: ma.piSnapshot.proofFileId,
          appId: ma.appId
        });
        API.triggerBase64Download(fileData.base64, fileData.mimeType, fileData.filename);
      } catch (err) {
        this.notify(err.message, 'error');
      } finally {
        this.busy = false;
      }
    },

    async verifyApplicantProof(targetEmail, status) {
      this.busy = true;
      try {
        await API.call('verifyUserProof', { targetEmail: targetEmail, status: status });
        await this.loadWorkspace();
        this.notify('Affiliate proof marked as ' + status + '.', 'info');
      } catch (err) {
        this.notify(err.message, 'error');
      } finally {
        this.busy = false;
      }
    },

    async sendReviewerInvitation() {
      this.busy = true;
      try {
        var payload = {
          appId: this.selectedManagedApp.appId,
          reviewerName: this.inviteForm.reviewerName,
          reviewerEmail: this.inviteForm.reviewerEmail,
          reviewerAffiliation: this.inviteForm.reviewerAffiliation,
          acceptDueDate: this.inviteForm.acceptDueDate,
          reviewDueDate: this.inviteForm.reviewDueDate,
          isReinvite: Boolean(this.inviteForm.isReinvite),
          customSubject: this.inviteForm.customizeEmail ? this.inviteForm.customSubject : '',
          customBody: this.inviteForm.customizeEmail ? this.inviteForm.customBody : ''
        };
        await API.call('inviteReviewer', payload);
        await this.loadWorkspace();
        this.notify('Reviewer invitation email dispatched.', 'info');
      } catch (err) {
        this.notify(err.message, 'error');
      } finally {
        this.busy = false;
      }
    },

    async submitCoordRec() {
      this.busy = true;
      try {
        await API.call('submitCoordinatorRecommendation', {
          appId: this.selectedManagedApp.appId,
          recommendation: this.coordRecForm.recommendation,
          note: this.coordRecForm.note
        });
        await this.loadWorkspace();
        this.notify('Advisory Coordinator recommendation saved.', 'info');
      } catch (err) {
        this.notify(err.message, 'error');
      } finally {
        this.busy = false;
      }
    },

    async submitAdminDecision() {
      if (!confirm('Record final decision (' + this.decisionForm.decision + ') and email the applicant?')) return;
      this.busy = true;
      try {
        await API.call('recordAdminDecision', {
          appId: this.selectedManagedApp.appId,
          decision: this.decisionForm.decision,
          approvedAmountVND: this.decisionForm.approvedAmountVND,
          fundingNote: this.decisionForm.fundingNote,
          editorialNote: this.decisionForm.editorialNote,
          sendEmail: true,
          customSubject: this.decisionForm.customizeEmail ? this.decisionForm.customSubject : '',
          customBody: this.decisionForm.customizeEmail ? this.decisionForm.customBody : ''
        });
        await this.loadWorkspace();
        this.notify('Decision recorded and sent to the applicant.', 'info');
      } catch (err) {
        this.notify(err.message, 'error');
      } finally {
        this.busy = false;
      }
    },

    async saveFundingLifecycleUpdate() {
      this.busy = true;
      try {
        await API.call('updateFundingLifecycle', Object.assign({
          appId: this.selectedManagedApp.appId
        }, this.fundingUpdateForm));
        await this.loadWorkspace();
        this.notify('Grant funding status and note updated.', 'info');
      } catch (err) {
        this.notify(err.message, 'error');
      } finally {
        this.busy = false;
      }
    },

    // --- Batch & Public Call Content Editor ---
    resetBatchEditor() {
      this.batchForm = emptyBatchForm();
      this.batchCallText = callDetailsToTextObj(CFG.DEFAULT_PUBLIC_BATCH.callDetails);
    },

    loadBatchIntoEditor(b) {
      var cloned = JSON.parse(JSON.stringify(b));
      cloned.projectEndCap = cleanDateStr(cloned.projectEndCap);
      this.batchForm = cloned;
      this.batchCallText = callDetailsToTextObj(cloned.callDetails);
    },

    applyEvergreenCallWording() {
      this.batchForm.title = 'TESS Research Grant';
      this.batchForm.subtitle = CFG.DEFAULT_PUBLIC_BATCH.subtitle;
      this.batchForm.projectEndCap = '';
      this.batchCallText = callDetailsToTextObj(CFG.DEFAULT_PUBLIC_BATCH.callDetails);
      this.notify('Evergreen multi-year wording loaded into the form below. Click "Save Funding Batch & Public Call Text" to publish it live!', 'info');
    },

    async saveBatch() {
      this.busy = true;
      try {
        this.batchForm.callDetails = textObjToCallDetails(this.batchCallText);
        await API.call('saveGrantBatch', this.batchForm);
        await this.loadWorkspace();
        this.notify('Funding Batch and Public Front-Page Call Text saved!', 'info');
      } catch (err) {
        this.notify(err.message, 'error');
      } finally {
        this.busy = false;
      }
    },

    // --- Email Templates Tab & Custom Reminder Modal ---
    openEmailTemplatesTab() {
      this.managerSubTab = 'TEMPLATES';
      if (!this.templateForm.triggerKey && this.adminConsole && this.adminConsole.emailTemplates && this.adminConsole.emailTemplates.length > 0) {
        this.selectEmailTemplate(this.adminConsole.emailTemplates[0]);
      }
    },

    selectEmailTemplate(tpl) {
      this.templateForm = {
        triggerKey: tpl.Trigger_Key,
        subjectTemplate: tpl.Subject_Template,
        bodyTemplate: tpl.Body_Template
      };
    },

    insertMergeTag(tag) {
      var el = document.getElementById('tpl-body-editor');
      if (el && typeof el.selectionStart === 'number') {
        var start = el.selectionStart;
        var end = el.selectionEnd;
        var cur = this.templateForm.bodyTemplate || '';
        this.templateForm.bodyTemplate = cur.slice(0, start) + tag + cur.slice(end);
      } else {
        this.templateForm.bodyTemplate = (this.templateForm.bodyTemplate || '') + ' ' + tag;
      }
    },

    async saveSelectedEmailTemplate() {
      this.busy = true;
      try {
        await API.call('saveEmailTemplate', this.templateForm);
        await this.loadWorkspace();
        this.notify('Email template (' + this.templateForm.triggerKey + ') saved!', 'info');
      } catch (err) {
        this.notify(err.message, 'error');
      } finally {
        this.busy = false;
      }
    },

    openReminderModal(toEmail, defaultSubject, targetId) {
      this.reminderForm = {
        to: toEmail || '',
        subject: defaultSubject || '[TERECONET Research Grant] Notification',
        body: 'Dear Colleague,\n\nThis is a friendly follow-up from the TERECONET Research Grant Secretariat.\n\nWarm regards,\nDr Tran Thanh Vu\nTERECONET Research Grant Secretariat',
        targetId: targetId || ''
      };
      this.showReminderModal = true;
    },

    async sendReminderNow() {
      this.busy = true;
      try {
        await API.call('sendCustomReminder', this.reminderForm);
        this.showReminderModal = false;
        await this.loadWorkspace();
        this.notify('Custom email dispatched to ' + this.reminderForm.to + '.', 'info');
      } catch (err) {
        this.notify(err.message, 'error');
      } finally {
        this.busy = false;
      }
    },

    // --- Users & Settings ---
    async saveUserRole() {
      this.busy = true;
      try {
        var lvl = this.roleForm.accessLevel;
        await API.call('manageUserRoles', {
          email: this.roleForm.email,
          fullName: this.roleForm.fullName,
          isGlobalAdmin: lvl === 'GLOBAL_ADMIN',
          coordinatorBatches: (lvl === 'COORDINATOR_ALL' || lvl === 'GLOBAL_ADMIN') ? ['ALL'] : []
        });
        this.roleForm.email = '';
        this.roleForm.fullName = '';
        await this.loadWorkspace();
        this.notify('User permissions updated.', 'info');
      } catch (err) {
        this.notify(err.message, 'error');
      } finally {
        this.busy = false;
      }
    },

    async saveSystemSettings() {
      this.busy = true;
      try {
        await API.call('updateSystemSettings', this.settingsForm);
        if (this.settingsForm.googleClientId) {
          this.googleClientId = this.settingsForm.googleClientId;
        }
        await this.loadWorkspace();
        this.notify('System settings saved.', 'info');
      } catch (err) {
        this.notify(err.message, 'error');
      } finally {
        this.busy = false;
      }
    }
  };
};
