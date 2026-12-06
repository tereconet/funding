/**
 * TRGARS v1.0 — Alpine.js Application Store & State Machine
 * File: js/app.js
 */
window.trgarsApp = function () {
  var CFG = window.TRGARS_CONFIG;
  var API = window.TRGARS_API;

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
        { phase: 'Phase 1', activity: 'Instrument design & BERA participant consent preparation', estimatedDates: '' },
        { phase: 'Phase 2', activity: 'Data collection & classroom implementation', estimatedDates: '' },
        { phase: 'Phase 3', activity: 'Data analysis & manuscript/report writing', estimatedDates: '' },
        { phase: 'Final Milestone', activity: 'Final Report Submission & TERECONET Webinar Presentation', estimatedDates: 'By June 2027' }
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
      title: '',
      subtitle: '',
      maxGrantVND: 2000000,
      totalPoolVND: 20000000,
      projectEndCap: '2027-06-30',
      intakeMode: 'OPEN_ROLLING',
      visibility: 'PUBLIC',
      senderName: 'TESS Research Grant (TERECONET)',
      callDetails: JSON.parse(JSON.stringify(def.callDetails || {}))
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

    user: null,
    showProfileModal: false,
    showConsentModal: false,
    pendingProofFileObj: null,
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
    reportForm: {
      finalReportUrl: '',
      webinarDate: '',
      finalSummary: '',
      outputsCitation: ''
    },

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
    adminConsole: null,

    inviteForm: {
      reviewerName: '',
      reviewerEmail: '',
      reviewerAffiliation: '',
      acceptDueDate: '',
      reviewDueDate: ''
    },
    coordRecForm: {
      recommendation: 'APPROVE',
      note: ''
    },
    decisionForm: {
      decision: 'APPROVED',
      approvedAmountVND: 0,
      fundingNote: '',
      editorialNote: ''
    },
    fundingUpdateForm: {
      fundingStatus: 'PENDING_DISBURSEMENT',
      approvedAmountVND: 0,
      fundingNote: '',
      notifyGrantee: true
    },
    batchForm: emptyBatchForm(),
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

    notify(msg, type) {
      this.banner = { message: msg, type: type || 'info' };
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },

    switchTab(tab) {
      this.activeTab = tab;
      if (tab !== 'MY_GRANTS') this.editingApp = null;
      if (tab === 'PUBLIC_CALL') {
        this.$nextTick(() => this.renderGoogleButtons());
      }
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
      var revEl = document.getElementById('google-signin-btn-reviewer');
      if (revEl) {
        revEl.innerHTML = '';
        window.google.accounts.id.renderButton(revEl, {
          theme: 'outline',
          size: 'medium',
          text: 'signin_with',
          shape: 'rectangular'
        });
      }
    },

    promptSetupHelp() {
      this.notify(
        'Setup Needed: Deploy the Google Apps Script backend, paste GAS_WEB_APP_URL into js/config.js, and configure GOOGLE_CLIENT_ID in Settings (see SETUP_GUIDE.md).',
        'info'
      );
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

        await this.loadWorkspace();

        if (!this.user.profileComplete) {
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
      this.managedApplications = [];
      this.adminConsole = null;
      this.editingApp = null;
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
      this.managedBatches = ws.managedBatches || [];
      this.managedApplications = ws.managedApplications || [];
      this.adminConsole = ws.adminConsole || null;

      if (this.adminConsole && this.adminConsole.settings) {
        var s = this.adminConsole.settings;
        this.settingsForm = {
          portalBaseUrl: s.PORTAL_BASE_URL || '',
          googleClientId: s.GOOGLE_CLIENT_ID || '',
          adminNotifyEmail: s.ADMIN_NOTIFY_EMAIL || 'vutranthanh.ed@gmail.com',
          systemSenderName: s.SYSTEM_SENDER_NAME || 'TERECONET Research Grant Secretariat'
        };
      }

      if (this.selectedManagedApp) {
        var updated = this.managedApplications.find(a => a.appId === this.selectedManagedApp.appId);
        if (updated) this.openManagedAppDetail(updated);
      }
    },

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

    startOrContinueApplication(batch) {
      if (!this.user) return;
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

    async loadTokenReview(rawToken) {
      this.busy = true;
      try {
        var res = await API.call('getReviewByToken', { reviewToken: rawToken });
        this.switchTab('MY_REVIEWS');
        this.openReviewWorkspace(res.review);
        this.$nextTick(() => this.renderGoogleButtons());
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

    openManagedAppDetail(ma) {
      this.selectedManagedApp = ma;
      var plus7 = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);
      var plus21 = new Date(Date.now() + 21 * 86400000).toISOString().slice(0, 10);
      this.inviteForm = {
        reviewerName: '',
        reviewerEmail: '',
        reviewerAffiliation: '',
        acceptDueDate: plus7,
        reviewDueDate: plus21
      };
      this.coordRecForm = {
        recommendation: (ma.coordRecommendation && ma.coordRecommendation.recommendation) || 'APPROVE',
        note: (ma.coordRecommendation && ma.coordRecommendation.note) || ''
      };
      this.decisionForm = {
        decision: 'APPROVED',
        approvedAmountVND: ma.approvedAmountVND > 0 ? ma.approvedAmountVND : ma.requestedAmountVND,
        fundingNote: ma.fundingNote || '',
        editorialNote: ''
      };
      this.fundingUpdateForm = {
        fundingStatus: ma.fundingStatus && ma.fundingStatus !== 'NONE' ? ma.fundingStatus : 'PENDING_DISBURSEMENT',
        approvedAmountVND: ma.approvedAmountVND > 0 ? ma.approvedAmountVND : ma.requestedAmountVND,
        fundingNote: ma.fundingNote || '',
        notifyGrantee: true
      };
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
        var payload = Object.assign({ appId: this.selectedManagedApp.appId }, this.inviteForm);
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
        await API.call('recordAdminDecision', Object.assign({
          appId: this.selectedManagedApp.appId,
          sendEmail: true
        }, this.decisionForm));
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

    resetBatchEditor() {
      this.batchForm = emptyBatchForm();
    },

    loadBatchIntoEditor(b) {
      this.batchForm = JSON.parse(JSON.stringify(b));
    },

    async saveBatch() {
      this.busy = true;
      try {
        await API.call('saveGrantBatch', this.batchForm);
        await this.loadWorkspace();
        this.notify('Funding Batch saved.', 'info');
      } catch (err) {
        this.notify(err.message, 'error');
      } finally {
        this.busy = false;
      }
    },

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
