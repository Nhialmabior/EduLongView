/**
 * EduLongView — Navigation & Responsive Shell Controller
 */

const MODULE_BLUEPRINTS = {
  'learners': {
    title: 'Learners Directory',
    badge: 'Working · Browser storage',
    description: 'Register learners by admission number, grade and class stream, then link individual performance records to each learner.',
    pillars: [
      { title: 'Learner Profiles', detail: 'Current and historical performance records, attendance context, teacher observations, support needs and individual progress history.' },
      { title: 'Stream & Cohort Filters', detail: 'Filter across Grades 1–9 streams, gender balance, and support categories without losing context.' },
      { title: 'Persistent Learner Profiles', detail: 'Learner profiles are saved in this browser and remain available after page refresh. Duplicate admission numbers are blocked.' }
    ]
  },
  'classes': {
    title: 'Classes & Streams',
    badge: 'Working · Browser records',
    description: 'Manage Grade 1 through Grade 9 streams, class teachers, enrollment capacity, and comparative stream benchmarks.',
    pillars: [
      { title: 'Stream Performance Comparison', detail: 'Compare East, West, North, and South streams across identical assessment papers.' },
      { title: 'Class Teacher Allocation', detail: 'Assign homeroom teachers responsible for early-warning follow-ups and parent conferences.' },
      { title: 'Promotion & Rollover', detail: 'Transition cohorts smoothly between academic years while preserving historical records.' }
    ]
  },
  'subjects': {
    title: 'AI Learner Reports',
    badge: 'Teacher-reviewed · Parent release controlled',
    description: 'Turn each learner’s recorded performance into an understandable progress report with AI-generated insights and recommendations. Teachers review and approve every report before parents can see it.',
    pillars: [
      { title: 'Individual Performance Summary', detail: 'Bring together a learner’s recorded assessment results, attendance, progress over time, and teacher observations.' },
      { title: 'AI Insights & Recommendations', detail: 'Highlight strengths, areas needing support, changes in performance, and practical next steps using only available learner evidence.' },
      { title: 'Teacher Approval & Parent Release', detail: 'Keep AI reports as drafts until a teacher reviews and approves them. Parents see only reports explicitly released by the school.' }
    ]
  },
  'assessments': {
    title: 'Learner Performance Records',
    badge: 'Working · Individual records',
    description: 'Capture each learner’s assessment results, attendance context, participation and teacher observations by learning area and reporting period.',
    pillars: [
      { title: 'Structured Mark Entry', detail: 'Simple entry of scores, achievement descriptors where the school uses them, attendance, participation and teacher observations.' },
      { title: 'Completion Tracking', detail: 'Track which learner performance records have been entered, checked or are still missing.' },
      { title: 'Automatic Calculations', detail: 'Calculate learner-level summaries and changes over time without making class ranking the default measure.' }
    ]
  },
  'import-marks': {
    title: 'Import Performance Data',
    badge: 'CSV & Excel Import',
    description: 'Import learner performance records in bulk using grade-aware CSV templates, with validation before saving.',
    pillars: [
      { title: 'Downloadable CSV Templates', detail: 'Templates for learner identifiers, assessment results, attendance and performance observations.' },
      { title: 'Validation & Preview', detail: 'Detect missing learner identifiers, invalid scores, unsupported values and duplicate records before saving.' },
      { title: 'Instant Dashboard Sync', detail: 'Uploaded assessments immediately update Overview charts and Early-Warning indicators.' }
    ]
  },
  'analytics': {
    title: 'Learner Performance Analysis',
    badge: 'Powered by Chart.js',
    description: 'Analyse individual learner progress and class patterns across reporting periods using the evidence entered by teachers.',
    pillars: [
      { title: 'Longitudinal Cohort Curves', detail: 'Compare each learner’s performance across terms and years while preserving their history.' },
      { title: 'Subject Gap Analysis', detail: 'Identify learning areas with improving performance or persistent difficulty and show the evidence behind each insight.' },
      { title: 'Distribution Histograms', detail: 'Distinguish individual support needs from patterns shared across a class or grade.' }
    ]
  },
  'early-warnings': {
    title: 'Explainable Early Warnings',
    badge: 'Rule-Based Intervention Engine',
    description: 'Transparent academic risk flags showing exactly why a learner needs support—never an opaque black-box score.',
    pillars: [
      { title: 'Clear Trigger Rules', detail: 'Use explainable indicators such as repeated low results, falling performance, missing records or attendance concerns. A flag prompts teacher review; it is not a diagnosis.' },
      { title: 'Teacher Action Log', detail: 'Record remedial classes, guardian meetings, and follow-up check-ins per flagged learner.' },
      { title: 'Recovery Monitoring', detail: 'Track whether agreed support actions are followed by measurable improvement in later learner records.' }
    ]
  },
  'reports': {
    title: 'AI Reports & Parent Release',
    badge: 'Powered by jsPDF',
    description: 'Prepare individual learner performance reports from recorded evidence, including AI-generated summaries and recommendations for teacher review.',
    pillars: [
      { title: 'Individual Learner Report Cards', detail: 'Individual reports summarising performance, strengths, areas needing support, teacher comments and recommended next steps.' },
      { title: 'Administration Term Briefs', detail: 'School-level summaries that help authorised staff review trends without exposing private learner reports unnecessarily.' },
      { title: 'Offline-First Generation', detail: 'Provide printable reports after teacher approval; parent release must be a separate, explicit action.' }
    ]
  },
  'settings': {
    title: 'School & Threshold Settings',
    badge: 'System Configuration',
    description: 'Customize school identity, early-warning sensitivity thresholds, and local browser data backups.',
    pillars: [
      { title: 'Early-Warning Thresholds', detail: 'Configure school-approved performance thresholds, reporting periods and support-alert sensitivity.' },
      { title: 'JSON Backup & Restore', detail: 'Export the entire LocalStorage database to a portable file for safe offline backup.' },
      { title: 'Demo Dataset Controls', detail: 'Configure grade coverage, school reporting preferences and demo data or start with a clean slate.' }
    ]
  }
};

const EduNavigation = {
  init(onRouteChange) {
    this.onRouteChange = onRouteChange;
    this.appShell = document.getElementById('appShell');
    this.pageTitleEl = document.getElementById('topbarPageTitle');
    this.navItems = document.querySelectorAll('.nav-item[data-route]');

    this.workspaceState = EduDataStore.load();
    this.ensureWorkspaceCollections();
    this.renderFoundationViews();
    this.bindEvents();

    const initialRoute = window.location.hash.replace('#', '') || 'overview';
    this.navigate(initialRoute, false);
  },

  ensureWorkspaceCollections() {
    if (!Array.isArray(this.workspaceState.learners)) this.workspaceState.learners = [];
    if (!Array.isArray(this.workspaceState.performanceRecords)) this.workspaceState.performanceRecords = [];
    if (!Array.isArray(this.workspaceState.learnerReports)) this.workspaceState.learnerReports = [];
    if (!Array.isArray(this.workspaceState.teacherAssignments)) this.workspaceState.teacherAssignments = [];
    EduDataStore.save(this.workspaceState);
    this.syncSchoolIdentity();
    this.syncWarningBadge();
  },

  syncSchoolIdentity() {
    const school = this.workspaceState.school || DEFAULT_DEMO_DATA.school;
    const nameElement = document.querySelector('.school-name');
    const locationElement = document.querySelector('.school-location');
    if (nameElement) nameElement.textContent = school.name;
    if (locationElement) locationElement.textContent = school.location;
  },

  calculateEvidenceFlags() {
    const learners = this.workspaceState.learners || [];
    const records = this.workspaceState.performanceRecords || [];
    const school = this.workspaceState.school || DEFAULT_DEMO_DATA.school;
    const attentionThreshold = Number(school.attentionIndexThreshold ?? 50);
    const dropThreshold = Number(school.dropAlertThreshold ?? 12);
    return learners.map((learner) => {
      const learnerRecords = records.filter((record) => record.learnerId === learner.id);
      const scored = learnerRecords.filter((record) =>
        record.percentage !== null &&
        record.percentage !== undefined &&
        String(record.percentage).trim() !== '' &&
        Number.isFinite(Number(record.percentage))
      );
      const mean = scored.length ? scored.reduce((sum, record) => sum + Number(record.percentage), 0) / scored.length : null;
      const absences = learnerRecords.filter((record) => String(record.attendance).toLowerCase() === 'absent').length;
      const reasons = [];
      if (mean !== null && mean < attentionThreshold) {
        reasons.push(`Mean recorded score is ${mean.toFixed(1)}%, below the ${attentionThreshold}% attention threshold.`);
      }

      const areaGroups = {};
      learnerRecords.forEach((record) => {
        const area = String(record.learningArea || 'Unspecified');
        (areaGroups[area] = areaGroups[area] || []).push(record);
      });
      let largestDrop = null;
      Object.keys(areaGroups).forEach((area) => {
        const ordered = areaGroups[area].slice()
          .sort((a, b) => String(a.date || a.createdAt).localeCompare(String(b.date || b.createdAt)))
          .filter((record) => record.percentage !== null && record.percentage !== undefined && String(record.percentage).trim() !== '' && Number.isFinite(Number(record.percentage)));
        if (ordered.length < 2) return;
        const first = Number(ordered[0].percentage);
        const latest = Number(ordered[ordered.length - 1].percentage);
        const drop = first - latest;
        if (drop >= dropThreshold && (largestDrop === null || drop > largestDrop.drop)) {
          largestDrop = { area, drop };
        }
      });
      if (largestDrop) {
        reasons.push(`${largestDrop.area}: the latest result is ${largestDrop.drop.toFixed(1)} percentage points below the first repeated result, exceeding the ${dropThreshold}-point alert threshold.`);
      }
      if (absences > 2) reasons.push(`${absences} absence entries were recorded. Check in with the learner and guardian to understand attendance barriers and agree on follow-up support.`);
      if (!learnerRecords.length || !reasons.length) return null;
      return { learner, mean, absences, reasons, level: mean !== null && mean < attentionThreshold ? 'High' : 'Moderate' };
    }).filter(Boolean);
  },

  syncWarningBadge() {
    const badge = document.getElementById('sidebarWarningBadge');
    if (badge) badge.textContent = this.calculateEvidenceFlags().length;
  },

  escapeHTML(value) {
    return String(value ?? '').replace(/[&<>\"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '\"': '&quot;', "'": '&#39;' }[char]));
  },

  renderFoundationViews() {
    Object.entries(MODULE_BLUEPRINTS).forEach(([route, info]) => {
      const section = document.getElementById(`view-${route}`);
      if (!section) return;

      if (route === 'classes') {
        this.renderClasses(section);
        return;
      }
      if (route === 'curriculum') {
        this.renderCurriculum(section);
        return;
      }
      if (route === 'teacher-assignments') {
        this.renderTeacherAssignments(section);
        return;
      }
      if (route === 'analytics') {
        this.renderAnalytics(section);
        return;
      }
      if (route === 'early-warnings') {
        this.renderEarlyWarnings(section);
        return;
      }
      if (route === 'reports') {
        this.renderReportsWorkspace(section);
        return;
      }
      if (route === 'parent-release') {
        this.renderParentReleaseWorkspace(section);
        return;
      }
      if (route === 'settings') {
        this.renderSettings(section);
        return;
      }
      if (route === 'subjects') {
        this.renderLearnerReports(section);
        return;
      }
      if (route === 'learners') {
        this.renderLearnerDirectory(section);
        return;
      }
      if (route === 'assessments') {
        this.renderPerformanceEntry(section);
        return;
      }
      if (route === 'import-marks') {
        this.renderImportWorkspace(section);
        return;
      }

      section.innerHTML = `
        <div class="module-shell">
          <div class="module-header">
            <div>
              <span class="module-badge">${info.badge}</span>
              <h2>${info.title}</h2>
              <p>${info.description}</p>
            </div>
            <a href="#overview" class="btn btn-primary" data-route="overview">
              <i data-lucide="arrow-left"></i>
              <span>Back to Overview Dashboard</span>
            </a>
          </div>
          <div class="roadmap-grid">
            ${info.pillars.map(p => `
              <div class="roadmap-card">
                <h4>${p.title}</h4>
                <p>${p.detail}</p>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    });
  },


  getAssignmentLearningAreas(grade) {
    const band = (CBC_CURRICULUM || []).find((item) => item.grades.includes(Number(grade)));
    if (!band) return [];
    return band.learningAreas.flatMap((area) => {
      if (area.name.includes('Kiswahili or Kenya Sign Language')) return ['Kiswahili', 'Kenya Sign Language (KSL)'];
      if (area.name.includes('Religious Education')) return ['Christian Religious Education (CRE)', 'Islamic Religious Education (IRE)', 'Hindu Religious Education (HRE)'];
      return [area.name.replace(/ \(.*$/, '')];
    });
  },

  updateTeacherAssignmentAreaOptions(grade, selectedArea = '') {
    const field = document.querySelector('#teacherAssignmentForm [name="learningArea"]');
    if (!field) return;
    const areas = this.getAssignmentLearningAreas(grade);
    field.innerHTML = '<option value="">Select learning area</option>' + areas.map((area) =>
      '<option value="' + this.escapeHTML(area) + '"' + (area === selectedArea ? ' selected' : '') + '>' + this.escapeHTML(area) + '</option>'
    ).join('');
    field.disabled = !areas.length;
  },

  renderTeacherAssignments(section) {
    const assignments = this.workspaceState.teacherAssignments || [];
    const teachers = Array.from(new Set(assignments.map((item) => String(item.teacherName || '').trim()).filter(Boolean)));
    const totalLessons = assignments.reduce((sum, item) => sum + Number(item.weeklyLessons || 0), 0);
    const grouped = teachers.map((name) => {
      const items = assignments.filter((item) => item.teacherName === name);
      return { name, items, lessons: items.reduce((sum, item) => sum + Number(item.weeklyLessons || 0), 0) };
    }).sort((a, b) => b.lessons - a.lessons);
    const rows = assignments.slice().sort((a, b) => a.teacherName.localeCompare(b.teacherName)).map((item) => `
      <tr><td><strong>${this.escapeHTML(item.teacherName)}</strong></td><td>Grade ${this.escapeHTML(item.grade)}</td><td>${this.escapeHTML(item.stream || 'All streams / not specified')}</td><td>${this.escapeHTML(item.learningArea)}</td><td><strong>${Number(item.weeklyLessons)}</strong></td><td><button type="button" class="btn btn-secondary btn-sm" data-delete-teacher-assignment="${this.escapeHTML(item.id)}">Remove</button></td></tr>
    `).join('');
    section.innerHTML = `<div class="module-shell">
      <div class="module-header"><div><span class="module-badge">CBC · Grades 1–9</span><h2>Teacher Learning Area Assignments</h2><p>Allocate learning areas to teachers by grade and stream, then review each teacher's weekly lesson load.</p></div><a href="#curriculum" class="btn btn-secondary" data-route="curriculum"><i data-lucide="book-open"></i><span>View CBC Curriculum</span></a></div>
      <div class="curriculum-note"><i data-lucide="info"></i><p><strong>Demo workspace:</strong> Assignments are saved only in this browser. Weekly lesson figures are entered by the school and should be checked against the approved timetable. One assignment represents a teacher's responsibility for a learning area in a grade / stream.</p></div>
      <div class="module-stat-grid">
        <article class="panel-card module-stat-card"><span class="kpi-label">Teachers assigned</span><h3>${teachers.length}</h3><p>Distinct teacher names</p></article>
        <article class="panel-card module-stat-card"><span class="kpi-label">Learning area assignments</span><h3>${assignments.length}</h3><p>Saved grade / stream responsibilities</p></article>
        <article class="panel-card module-stat-card"><span class="kpi-label">Weekly lessons allocated</span><h3>${totalLessons}</h3><p>Across all saved assignments</p></article>
      </div>
      <div class="panel-card workspace-panel">
        <div class="panel-header"><div><h3 class="panel-title">Add a teacher assignment</h3><p class="panel-subtitle">Choose the grade first to load the correct CBC learning areas.</p></div></div>
        <form id="teacherAssignmentForm" class="workspace-form">
          <div class="workspace-form-grid">
            <label>Teacher's full name<input name="teacherName" required maxlength="120" placeholder="Enter teacher's name"></label>
            <label>Grade<select name="grade" required><option value="">Select grade</option>${Array.from({length:9},(_,i)=>`<option value="${i+1}">Grade ${i+1}</option>`).join('')}</select></label>
            <label>Learning area<select name="learningArea" required disabled><option value="">Select grade first</option></select></label>
            <label>Class / stream<input name="stream" maxlength="60" placeholder="e.g. Grade 4 East"></label>
            <label>Weekly lessons<input name="weeklyLessons" type="number" required min="1" max="41" step="1" placeholder="e.g. 5"></label>
          </div>
          <div class="workspace-form-actions"><button class="btn btn-primary" type="submit"><i data-lucide="user-check"></i><span>Save Assignment</span></button></div>
        </form>
      </div>
      <div class="panel-card workspace-panel"><div class="panel-header"><div><h3 class="panel-title">Teacher workload summary</h3><p class="panel-subtitle">Weekly lessons summed from the assignments below.</p></div></div>
        <div class="table-responsive"><table class="data-table"><thead><tr><th>Teacher</th><th>Assignments</th><th>Weekly lessons</th></tr></thead><tbody>
          ${grouped.length ? grouped.map((teacher)=>`<tr><td><strong>${this.escapeHTML(teacher.name)}</strong></td><td>${teacher.items.length}</td><td><strong>${teacher.lessons}</strong></td></tr>`).join('') : '<tr><td colspan="3" class="empty-state-cell">No teacher assignments saved yet.</td></tr>'}
        </tbody></table></div>
      </div>
      <div class="panel-card workspace-panel"><div class="panel-header"><div><h3 class="panel-title">Assignment register</h3><p class="panel-subtitle">${assignments.length} assignment(s) saved in this browser.</p></div></div>
        <div class="table-responsive"><table class="data-table"><thead><tr><th>Teacher</th><th>Grade</th><th>Class / stream</th><th>Learning area</th><th>Lessons / week</th><th>Action</th></tr></thead><tbody>
          ${rows || '<tr><td colspan="6" class="empty-state-cell">Add the first teacher assignment using the form above.</td></tr>'}
        </tbody></table></div>
      </div>
      <p class="import-storage-note">Planning note: workload totals are descriptive only. They do not yet account for preparation time, co-teaching, class size, non-teaching duties or timetable clashes.</p>
    </div>`;
    if (window.lucide) window.lucide.createIcons();
  },

  renderCurriculum(section) {
    const bands = Array.isArray(CBC_CURRICULUM) ? CBC_CURRICULUM : [];
    const cards = bands.map((band) => {
      const rows = band.learningAreas.map((area) => `
        <tr>
          <td><span class="cell-primary">${this.escapeHTML(area.name)}</span>${area.detail ? `<span class="cell-sub">${this.escapeHTML(area.detail)}</span>` : ''}</td>
          <td class="curriculum-lessons">${area.lessons}</td>
          <td><span class="curriculum-frequency">Lessons / week</span></td>
        </tr>`).join('');
      return `
        <article class="panel-card curriculum-band-card">
          <div class="curriculum-band-heading">
            <div><span class="module-badge">${band.grades.map((grade) => `Grade ${grade}`).join(' · ')}</span><h3>${this.escapeHTML(band.name)}</h3><p>${band.learningAreas.length} listed learning areas, including PPI</p></div>
            <div class="curriculum-total"><strong>${band.weeklyLessons}</strong><span>weekly lessons</span></div>
          </div>
          <div class="table-responsive"><table class="data-table curriculum-table">
            <thead><tr><th>Learning area</th><th>Allocation</th><th>Unit</th></tr></thead>
            <tbody>${rows}</tbody>
            <tfoot><tr><th>Total weekly lessons</th><th>${band.weeklyLessons}</th><th>Per learner</th></tr></tfoot>
          </table></div>
        </article>`;
    }).join('');
    section.innerHTML = `<div class="module-shell curriculum-shell">
      <div class="module-header"><div><span class="module-badge">Kenya · Grades 1–9</span><h2>Rationalised CBC learning areas</h2><p>Learning areas and weekly lesson allocations across Lower Primary, Upper Primary and Junior School.</p></div><a href="#assessments" class="btn btn-primary" data-route="assessments"><i data-lucide="clipboard-list"></i><span>Record Learning Evidence</span></a></div>
      <div class="curriculum-note"><i data-lucide="info"></i><p><strong>Curriculum setup:</strong> Use the learning areas for the learner's grade band when recording performance. Kiswahili and KSL are alternatives, not two separate compulsory areas. Religious Education should reflect the option offered by the school.</p></div>
      <div class="curriculum-band-grid">${cards}</div>
      <p class="curriculum-footnote">Weekly totals are calculated from the lesson allocations displayed above. Confirm the applicable timetable and approved curriculum guidance with the school before using these figures for official scheduling.</p>
    </div>`;
  },

  renderClasses(section) {
    const learners = this.workspaceState.learners || [];
    const bands = [
      { name: 'Lower Primary', grades: [1, 2, 3] },
      { name: 'Upper Primary', grades: [4, 5, 6] },
      { name: 'Junior School', grades: [7, 8, 9] }
    ];
    const cards = bands.map((band) => {
      const bandLearners = learners.filter((learner) => band.grades.includes(Number(learner.grade)));
      const streams = Array.from(new Set(bandLearners.map((learner) => learner.stream || 'Unassigned')));
      return `<article class="panel-card module-stat-card">
        <span class="module-badge">${band.name}</span>
        <h3>${bandLearners.length} registered learners</h3>
        <p>${streams.length ? streams.join(', ') : 'No class streams registered yet'}</p>
        <div class="module-stat-row"><span>Grades</span><strong>${band.grades.map((grade) => `G${grade}`).join(' · ')}</strong></div>
      </article>`;
    }).join('');
    section.innerHTML = `<div class="module-shell">
      <div class="module-header"><div><span class="module-badge">Grades 1–9</span><h2>Classes & Streams</h2><p>Review registered learners by grade band and class stream.</p></div><a href="#learners" class="btn btn-primary" data-route="learners"><i data-lucide="user-plus"></i><span>Manage Learners</span></a></div>
      <div class="module-stat-grid">${cards}</div>
      <div class="panel-card workspace-panel"><div class="panel-header"><div><h3 class="panel-title">Registered class summary</h3><p class="panel-subtitle">${learners.length} learner profile(s) in this browser</p></div></div>
      <div class="table-responsive"><table class="data-table"><thead><tr><th>Grade</th><th>Class / Stream</th><th>Learners</th></tr></thead><tbody>
      ${Array.from({length: 9}, (_, index) => index + 1).map((grade) => {
        const gradeLearners = learners.filter((learner) => Number(learner.grade) === grade);
        const streams = Array.from(new Set(gradeLearners.map((learner) => learner.stream || 'Unassigned')));
        return `<tr><td><strong>Grade ${grade}</strong></td><td>${streams.length ? streams.map((stream) => this.escapeHTML(stream)).join(', ') : '—'}</td><td>${gradeLearners.length}</td></tr>`;
      }).join('')}
      </tbody></table></div></div>
    </div>`;
    if (window.lucide) window.lucide.createIcons();
  },

  renderAnalytics(section) {
    const records = this.workspaceState.performanceRecords || [];
    const learnerCount = new Set(records.map((record) => record.learnerId)).size;
    const scoredRecords = records.filter((record) =>
      record.percentage !== null &&
      record.percentage !== undefined &&
      String(record.percentage).trim() !== '' &&
      Number.isFinite(Number(record.percentage))
    );
    const mean = scoredRecords.length
      ? scoredRecords.reduce((sum, record) => sum + Number(record.percentage), 0) / scoredRecords.length
      : null;
    section.innerHTML = `<div class="module-shell">
      <div class="module-header"><div><span class="module-badge">Evidence-based analysis</span><h2>Learning Performance Analysis</h2><p>Explore the saved assessment evidence. All figures come from this browser’s learner records.</p></div><a href="#assessments" class="btn btn-secondary" data-route="assessments"><i data-lucide="clipboard-plus"></i><span>Add Evidence</span></a></div>
      <div class="module-stat-grid">
        <article class="panel-card module-stat-card"><span class="kpi-label">Saved records</span><h3>${records.length}</h3><p>Across ${learnerCount} learner(s)</p></article>
        <article class="panel-card module-stat-card"><span class="kpi-label">Mean score</span><h3>${mean === null ? '—' : mean.toFixed(1) + '%'}</h3><p>Numeric scores only; observations excluded</p></article>
        <article class="panel-card module-stat-card"><span class="kpi-label">Learning areas</span><h3>${new Set(records.map((record) => record.learningArea)).size}</h3><p>Areas represented</p></article>
      </div>
      <div class="charts-grid"><article class="panel-card"><div class="panel-header"><div><h3 class="panel-title">Performance by learning area</h3><p class="panel-subtitle">Mean numeric score · observation-only records excluded</p></div></div><div class="chart-canvas-wrap">${scoredRecords.length ? '<canvas id="analyticsSubjectChart"></canvas>' : '<div class="dashboard-chart-empty">Learning-area averages will appear when numeric scores are saved. Observation-only records are not treated as zero.</div>'}</div></article>
      <article class="panel-card"><div class="panel-header"><div><h3 class="panel-title">Evidence distribution</h3><p class="panel-subtitle">Saved records by reporting term</p></div></div><div class="chart-canvas-wrap"><canvas id="analyticsTermChart"></canvas></div></article></div>
    </div>`;
    requestAnimationFrame(() => this.renderAnalyticsCharts());
    if (window.lucide) window.lucide.createIcons();
  },

  renderAnalyticsCharts() {
    if (typeof Chart === 'undefined') return;
    const records = this.workspaceState.performanceRecords || [];
    const scoredRecords = records.filter((record) =>
      record.percentage !== null &&
      record.percentage !== undefined &&
      String(record.percentage).trim() !== '' &&
      Number.isFinite(Number(record.percentage))
    );
    const groups = {};
    scoredRecords.forEach((record) => {
      const key = record.learningArea || 'Unspecified';
      (groups[key] = groups[key] || []).push(Number(record.percentage));
    });
    const areaLabels = Object.keys(groups);
    const areaMeans = areaLabels.map((key) => groups[key].reduce((sum, value) => sum + value, 0) / groups[key].length);
    const termLabels = ['Term 1', 'Term 2', 'Term 3'];
    const termCounts = termLabels.map((term) => records.filter((record) => record.term === term).length);
    const subjectCanvas = document.getElementById('analyticsSubjectChart');
    const termCanvas = document.getElementById('analyticsTermChart');
    if (subjectCanvas) {
      new Chart(subjectCanvas, { type: 'bar', data: { labels: areaLabels, datasets: [{ label: 'Mean %', data: areaMeans, backgroundColor: '#0F766E', borderRadius: 5 }] }, options: { responsive: true, maintainAspectRatio: false, scales: { y: { beginAtZero: true, max: 100 }, x: { ticks: { font: { size: 11 } } } }, plugins: { legend: { display: false } } } });
    }
    if (termCanvas) {
      new Chart(termCanvas, { type: 'doughnut', data: { labels: termLabels, datasets: [{ data: termCounts, backgroundColor: ['#0F766E', '#99F6E4', '#D97706'], borderColor: '#FFFFFF', borderWidth: 2 }] }, options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } } } });
    }
  },

  renderEarlyWarnings(section) {
    const flags = this.calculateEvidenceFlags();
    section.innerHTML = `<div class="module-shell">
      <div class="module-header"><div><span class="module-badge">Explainable intervention</span><h2>Early-Warning Triage</h2><p>Flags are calculated only from saved evidence and do not represent diagnoses.</p></div><a href="#assessments" class="btn btn-primary" data-route="assessments"><i data-lucide="clipboard-plus"></i><span>Add Learner Evidence</span></a></div>
      ${flags.length ? `<div class="warning-list">${flags.map((flag) => `<div class="warning-item ${flag.level === 'High' ? 'critical' : ''}"><div class="warning-item-top"><div><span class="learner-ident">${this.escapeHTML(flag.learner.fullName)}</span><span class="learner-stream">${this.escapeHTML(flag.learner.stream || `Grade ${flag.learner.grade}`)} · ${this.escapeHTML(flag.learner.admissionNo)}</span></div><span class="risk-tag ${flag.level.toLowerCase() === 'high' ? 'high' : 'moderate'}">${flag.level} Priority</span></div><p class="warning-reason">${flag.reasons.map((reason) => this.escapeHTML(reason)).join(' ')}</p><div class="warning-metrics"><span>Recorded mean: <strong>${flag.mean === null ? '—' : flag.mean.toFixed(1) + '%'}</strong></span><span>Absence entries: <strong>${flag.absences}</strong></span></div></div>`).join('')}</div>` : `<div class="panel-card workspace-panel empty-guidance"><h3>No evidence-based flags</h3><p>No saved learner currently meets the configured low-score, term-drop or repeated-absence rules. Continue reviewing the underlying records.</p></div>`}
    </div>`;
    if (window.lucide) window.lucide.createIcons();
  },

  renderReportsWorkspace(section) {
    const reports = this.workspaceState.learnerReports || [];
    const learners = this.workspaceState.learners || [];
    section.innerHTML = `<div class="module-shell">
      <div class="module-header"><div><span class="module-badge">Teacher-reviewed reports</span><h2>Reports & Print</h2><p>Review, print and manage individual learner reports. A local release record is separate from actual parent delivery.</p></div><a href="#subjects" class="btn btn-primary" data-route="subjects"><i data-lucide="file-plus-2"></i><span>Prepare New Draft</span></a></div>
      <div class="panel-card workspace-panel"><div class="panel-header"><div><h3 class="panel-title">Individual learner reports</h3><p class="panel-subtitle">${reports.length} report(s) · private drafts and locally released versions</p></div></div>
      <div class="table-responsive"><table class="data-table"><thead><tr><th>Learner</th><th>Evidence</th><th>Updated</th><th>Status</th><th>Action</th></tr></thead><tbody>${reports.length ? reports.map((report) => {
        const learner = learners.find((item) => item.id === report.learnerId);
        return `<tr><td><strong>${this.escapeHTML(learner?.fullName || 'Learner not found')}</strong></td><td>${report.evidenceCount || 0} records</td><td>${this.escapeHTML(new Date(report.updatedAt).toLocaleString())}</td><td><span class="status-pill ${report.status === 'released' ? 'verified' : 'pending'}">${report.status === 'released' ? 'Released · local record' : 'Private draft'}</span></td><td><button type="button" class="btn btn-secondary btn-sm" data-edit-report="${this.escapeHTML(report.id)}">${report.status === 'released' ? 'View report' : 'Open draft'}</button><button type="button" class="btn btn-secondary btn-sm" data-print-report="${this.escapeHTML(report.id)}">Print</button>${report.status === 'released' ? '' : '<button type="button" class="btn btn-secondary btn-sm" data-delete-report="' + this.escapeHTML(report.id) + '">Delete</button>'}</td></tr>`;
      }).join('') : '<tr><td colspan="5" class="empty-state-cell">No report drafts have been generated yet.</td></tr>'}</tbody></table></div></div>
    </div>`;
    if (window.lucide) window.lucide.createIcons();
  },

  printReport(reportId) {
    const report = this.workspaceState.learnerReports.find((item) => item.id === reportId);
    if (!report) return;
    const learner = this.workspaceState.learners.find((item) => item.id === report.learnerId);
    const popup = window.open('', '_blank', 'width=900,height=700');
    if (!popup) { this.showWorkspaceToast('Allow pop-ups to print a report.'); return; }
    const isReleased = report.status === 'released';
    const releaseLabel = isReleased ? 'RELEASE RECORDED — ' + this.escapeHTML(report.releasedBy || 'Authorised teacher') + ' · ' + this.escapeHTML(report.releasedAt ? new Date(report.releasedAt).toLocaleString() : 'Date not recorded') : 'PRIVATE TEACHER DRAFT — NOT RELEASED';
    popup.document.write(`<!doctype html><html><head><title>EduLongView Report</title><style>body{font-family:Arial,sans-serif;color:#0f172a;max-width:800px;margin:40px auto;line-height:1.5}h1{font-size:24px}h2{font-size:16px;border-bottom:1px solid #ccc;padding-bottom:6px}.meta{color:#475569}.draft{color:#92400e}pre{white-space:pre-wrap;font-family:Arial,sans-serif}button{padding:8px 14px}@media print{button{display:none}}</style></head><body><button onclick="window.print()">Print report</button><h1>EduLongView Learner Progress Report</h1><p class="draft"><strong>${releaseLabel}</strong></p><p class="meta"><strong>Learner:</strong> ${this.escapeHTML(learner?.fullName || 'Unknown')} · ${this.escapeHTML(learner?.admissionNo || '')} · Grade ${this.escapeHTML(learner?.grade || '—')}</p><h2>Performance summary</h2><pre>${this.escapeHTML(report.summary)}</pre><h2>Identified strengths</h2><pre>${this.escapeHTML(report.strengths)}</pre><h2>Areas needing attention</h2><pre>${this.escapeHTML(report.support)}</pre><h2>Recommended next steps</h2><pre>${this.escapeHTML(report.recommendations)}</pre><h2>Teacher comment</h2><pre>${this.escapeHTML(report.teacherComment || 'No comment recorded.')}</pre><p class="meta">A release label in this prototype records a local browser action only. It does not verify parent delivery.</p></body></html>`);
    popup.document.close();
  },

  renderParentReleaseWorkspace(section) {
    const reports = this.workspaceState.learnerReports || [];
    const learners = this.workspaceState.learners || [];
    const releasedCount = reports.filter((report) => report.status === 'released').length;
    const pendingCount = reports.filter((report) => report.status !== 'released').length;
    section.innerHTML = `<div class="module-shell">
      <div class="module-header"><div><span class="module-badge">Teacher-controlled release</span><h2>Parent Report Release</h2><p>Review saved learner reports and record an authorised teacher’s decision before a report is made available to a parent.</p></div><a href="#reports" class="btn btn-secondary" data-route="reports"><i data-lucide="files"></i><span>Report Management</span></a></div>
      <div class="module-stat-grid">
        <article class="panel-card module-stat-card"><span class="kpi-label">Awaiting release</span><h3>${pendingCount}</h3><p>Saved reports not yet released</p></article>
        <article class="panel-card module-stat-card"><span class="kpi-label">Release recorded</span><h3>${releasedCount}</h3><p>Marked as released in this browser</p></article>
      </div>
      <div class="panel-card workspace-panel">
        <div class="panel-header"><div><h3 class="panel-title">Review and release reports</h3><p class="panel-subtitle">Only saved teacher drafts appear here. Open a draft to check its contents before release.</p></div></div>
        <div class="table-responsive"><table class="data-table"><thead><tr><th>Learner</th><th>Grade / Class</th><th>Evidence</th><th>Report status</th><th>Release record</th><th>Action</th></tr></thead><tbody>
        ${reports.length ? reports.slice().sort((a,b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || ''))).map((report) => {
          const learner = learners.find((item) => item.id === report.learnerId);
          const isReleased = report.status === 'released';
          const releasedAt = report.releasedAt ? new Date(report.releasedAt).toLocaleString() : '';
          const lastRelease = report.lastReleasedAt ? new Date(report.lastReleasedAt).toLocaleString() : '';
          const historyCount = Array.isArray(report.releaseHistory) ? report.releaseHistory.length : 0;
          const releaseMeta = isReleased ? this.escapeHTML(report.releasedBy || 'Teacher') + '<span class="cell-sub">' + this.escapeHTML(releasedAt) + '</span>' : (report.lastReleasedAt ? 'Previously released' + '<span class="cell-sub">' + this.escapeHTML(lastRelease) + ' · now revoked</span>' : 'Not released') + (historyCount ? '<span class="cell-sub">' + historyCount + ' history event(s)</span>' : '');
          return '<tr><td><strong>' + this.escapeHTML(learner?.fullName || 'Learner not found') + '</strong><span class="cell-sub">' + this.escapeHTML(learner?.admissionNo || '') + '</span></td><td>Grade ' + this.escapeHTML(learner?.grade || '—') + '<span class="cell-sub">' + this.escapeHTML(learner?.stream || '') + '</span></td><td>' + Number(report.evidenceCount || 0) + ' records</td><td><span class="status-pill ' + (isReleased ? 'verified' : 'pending') + '">' + (isReleased ? 'Released' : report.lastReleasedAt ? 'Release revoked' : 'Awaiting release') + '</span></td><td>' + releaseMeta + '</td><td><button type="button" class="btn btn-secondary btn-sm" data-edit-report="' + this.escapeHTML(report.id) + '">Review</button> ' + (isReleased ? '<button type="button" class="btn btn-secondary btn-sm" data-revoke-release="' + this.escapeHTML(report.id) + '">Revoke</button>' : '<button type="button" class="btn btn-primary btn-sm" data-release-report="' + this.escapeHTML(report.id) + '">Release to Parents</button>') + '</td></tr>';
        }).join('') : '<tr><td colspan="6" class="empty-state-cell">No saved reports are ready for review. Generate and save a learner report draft first.</td></tr>'}
        </tbody></table></div>
      </div>
      <div class="panel-card workspace-panel"><h3 class="panel-title">Release safeguards</h3><p class="import-storage-note">Check the learner’s name, reporting period, evidence, summary and recommendations before recording release. The release record stores the staff name and date for this browser workspace.</p><p class="import-warning">Prototype limitation: this browser-only version does not authenticate staff roles, send notifications, or publish reports to a live parent portal. A secure school login and server-side permission checks must be connected before this can be used for real parent access.</p></div>
    </div>`;
    if (window.lucide) window.lucide.createIcons();
  },

  renderSettings(section) {
    const school = this.workspaceState.school || DEFAULT_DEMO_DATA.school;
    section.innerHTML = `<div class="module-shell">
      <div class="module-header"><div><span class="module-badge">Browser workspace settings</span><h2>School & Data Settings</h2><p>Configure local demo preferences and protect your browser records with backup tools.</p></div></div>
      <div class="panel-card workspace-panel"><div class="panel-header"><div><h3 class="panel-title">School context</h3><p class="panel-subtitle">School identity displayed in the current browser workspace.</p></div></div>
      <form id="settingsForm" class="workspace-form"><div class="workspace-form-grid"><label>School name<input name="schoolName" maxlength="120" value="${this.escapeHTML(school.name)}" required></label><label>Location<input name="schoolLocation" maxlength="160" value="${this.escapeHTML(school.location)}" required></label><label>Attention threshold (%)<input name="attentionThreshold" type="number" min="0" max="100" value="${Number(school.attentionIndexThreshold)}" required></label><label>Term-drop alert (percentage points)<input name="dropThreshold" type="number" min="0" max="100" value="${Number(school.dropAlertThreshold)}" required></label></div><div class="workspace-form-actions"><button type="submit" class="btn btn-primary"><i data-lucide="save"></i><span>Save Settings</span></button></div></form></div>
      <div class="roadmap-grid"><div class="roadmap-card"><h4>Export backup</h4><p>Download all learner profiles, performance records and report drafts as JSON.</p><button type="button" class="btn btn-secondary btn-sm" data-export-state><i data-lucide="download"></i><span>Export JSON</span></button></div><div class="roadmap-card"><h4>Import backup</h4><p>Restore a previously exported EduLongView backup file.</p><input id="stateRestoreFile" type="file" accept=".json,application/json"></div><div class="roadmap-card"><h4>Reset demo</h4><p>Replace this browser workspace with the original illustrative dataset.</p><button type="button" class="btn btn-secondary btn-sm" data-reset-workspace><i data-lucide="rotate-ccw"></i><span>Reset Workspace</span></button></div></div>
    </div>`;
    if (window.lucide) window.lucide.createIcons();
  },

  renderLearnerDirectory(section) {
    const learners = this.workspaceState.learners;
    const records = this.workspaceState.performanceRecords;
    const grades = [...new Set(learners.map((learner) => Number(learner.grade)).filter(Number.isInteger))].sort((a,b) => a-b);
    const withRecords = learners.filter((learner) => records.some((record) => record.learnerId === learner.id)).length;
    section.innerHTML = `
      <div class="module-shell">
        <div class="module-header">
          <div><span class="module-badge">Learner registry</span><h2>Learners Directory</h2><p>Create and maintain learner profiles. Each performance record is linked to one learner, building an individual evidence history over time.</p></div>
          <div class="record-actions">
            <button class="btn btn-secondary" type="button" data-add-demo-learners><i data-lucide="users"></i><span>Add Demo Learners</span></button>
            <button class="btn btn-primary" type="button" data-add-demo-evidence><i data-lucide="clipboard-plus"></i><span>Add Demo Evidence</span></button>
          </div>
        </div>
        <div class="learner-overview-grid">
          <div class="learner-overview-card"><span>Total learners</span><strong>${learners.length}</strong><small>Profiles in this browser</small></div>
          <div class="learner-overview-card"><span>With performance data</span><strong>${withRecords}</strong><small>At least one recorded result</small></div>
          <div class="learner-overview-card"><span>Grades represented</span><strong>${grades.length}</strong><small>Across Grades 1–9</small></div>
        </div>
        <div class="panel-card workspace-panel">
          <div class="panel-header"><div><h3 class="panel-title">Register a learner</h3><p class="panel-subtitle">Use the school's learner identifier to avoid duplicate profiles.</p></div></div>
          ${(() => {
            const editing = this.workspaceState.learners.find((item) => item.id === this.editingLearnerId);
            return `<form id="learnerCreateForm" class="workspace-form" data-edit-id="${this.escapeHTML(editing?.id || '')}">
              <div class="workspace-form-grid">
                <label>Full name<input name="fullName" required maxlength="120" placeholder="Learner's full name" value="${this.escapeHTML(editing?.fullName || '')}"></label>
                <label>Admission / learner number<input name="admissionNo" required maxlength="40" placeholder="e.g. SCH-001" value="${this.escapeHTML(editing?.admissionNo || '')}"></label>
                <label>Grade<select name="grade" required><option value="">Select grade</option>${Array.from({length:9},(_,i)=>`<option value="${i+1}" ${Number(editing?.grade) === i+1 ? 'selected' : ''}>Grade ${i+1}</option>`).join('')}</select></label>
                <label>Class / stream<input name="stream" maxlength="60" placeholder="e.g. Grade 4 East" value="${this.escapeHTML(editing?.stream || '')}"></label>
              </div>
              <div class="workspace-form-actions"><button class="btn btn-primary" type="submit"><i data-lucide="save"></i><span>${editing ? 'Update Learner' : 'Save Learner'}</span></button>
              ${editing ? '<button class="btn btn-secondary" type="button" data-cancel-learner-edit>Cancel</button>' : ''}</div>
            </form>`;
          })()}
        </div>
        <div class="panel-card workspace-panel">
          <div class="panel-header learner-directory-heading"><div><h3 class="panel-title">Registered learners</h3><p class="panel-subtitle"><span id="learnerVisibleCount">${learners.length}</span> of ${learners.length} learner profile(s) · browser storage</p></div></div>
          <div class="learner-directory-tools">
            <label class="learner-search-field"><i data-lucide="search"></i><input id="learnerSearchInput" type="search" placeholder="Search name or admission number" aria-label="Search learners"></label>
            <label class="learner-grade-filter"><span>Filter by grade</span><select id="learnerGradeFilter"><option value="">All grades</option>${grades.map(grade => `<option value="${grade}">Grade ${grade}</option>`).join('')}</select></label>
          </div>
          <div class="table-responsive"><table class="data-table learner-directory-table"><thead><tr><th>Learner</th><th>Admission No.</th><th>Grade</th><th>Class / Stream</th><th>Records</th><th>Profile status</th><th>Action</th></tr></thead><tbody id="learnerDirectoryRows">
          ${learners.length ? learners.map((learner) => {
            const count = records.filter((record) => record.learnerId === learner.id).length;
            const searchText = `${learner.fullName} ${learner.admissionNo} ${learner.stream || ''}`.toLowerCase();
            return `<tr data-learner-row data-search="${this.escapeHTML(searchText)}" data-grade="${this.escapeHTML(learner.grade)}"><td><span class="cell-primary">${this.escapeHTML(learner.fullName)}</span></td><td>${this.escapeHTML(learner.admissionNo)}</td><td>Grade ${this.escapeHTML(learner.grade)}</td><td>${this.escapeHTML(learner.stream || '—')}</td><td><span class="learner-record-count">${count}</span></td><td><span class="status-pill ${count ? 'verified' : 'pending'}">${count ? 'Evidence added' : 'No records yet'}</span></td><td><div class="record-actions"><button class="btn btn-secondary btn-sm" type="button" data-add-evidence="${this.escapeHTML(learner.id)}">Add Evidence</button><button class="btn btn-secondary btn-sm" type="button" data-edit-learner="${this.escapeHTML(learner.id)}">Edit</button><button class="btn btn-secondary btn-sm" type="button" data-delete-learner="${this.escapeHTML(learner.id)}">Delete</button></div></td></tr>`;
          }).join('') : '<tr><td colspan="7" class="empty-state-cell">No learners registered yet. Add the first learner using the form above.</td></tr>'}
          </tbody></table></div>
          <p id="learnerNoMatches" class="learner-no-matches" hidden>No learners match these filters. Try another name, admission number or grade.</p>
        </div>
        <p class="import-storage-note">Demo workspace notice: learner profiles and performance records currently remain in this browser only. They are not yet synchronised with the school database.</p>
      </div>`;
    if (window.lucide) window.lucide.createIcons();
  },

  addDemoLearners() {
    const demoLearners = [
      { fullName: 'Amina Hassan Noor', admissionNo: 'DEMO-2601', grade: 1, stream: 'Grade 1 East' },
      { fullName: 'Deng Kuol Majok', admissionNo: 'DEMO-2602', grade: 2, stream: 'Grade 2 West' },
      { fullName: 'Grace Akinyi Omondi', admissionNo: 'DEMO-2603', grade: 3, stream: 'Grade 3 East' },
      { fullName: 'Samuel Lokwang Ekeno', admissionNo: 'DEMO-2604', grade: 4, stream: 'Grade 4 West' },
      { fullName: 'Nyamal Gatluak Riek', admissionNo: 'DEMO-2605', grade: 5, stream: 'Grade 5 East' },
      { fullName: 'Peter Lokuwam Lopeyok', admissionNo: 'DEMO-2606', grade: 6, stream: 'Grade 6 West' },
      { fullName: 'Achol Mabior Garang', admissionNo: 'DEMO-2607', grade: 7, stream: 'Grade 7 North' },
      { fullName: 'Hassan Abdi Mohamed', admissionNo: 'DEMO-2608', grade: 8, stream: 'Grade 8 South' },
      { fullName: 'Esther Nakiru Ebei', admissionNo: 'DEMO-2609', grade: 9, stream: 'Grade 9 North' }
    ];
    const existingAdmissions = new Set((this.workspaceState.learners || []).map((learner) => String(learner.admissionNo || '').trim().toLowerCase()));
    const additions = demoLearners.filter((learner) => !existingAdmissions.has(learner.admissionNo.toLowerCase()));
    if (additions.length) {
      const now = new Date().toISOString();
      additions.forEach((learner) => {
        this.workspaceState.learners.push({
          id: 'demo-learner-' + learner.admissionNo.toLowerCase(),
          ...learner,
          createdAt: now,
          demoRecord: true
        });
      });
      EduDataStore.save(this.workspaceState);
    }
    this.syncWarningBadge();
    this.renderLearnerDirectory(document.getElementById('view-learners'));
    this.renderClasses(document.getElementById('view-classes'));
    this.renderPerformanceEntry(document.getElementById('view-assessments'));
    // Ensure both newly created and previously added demo learners receive sample evidence.
    this.addDemoEvidence();
  },

  addDemoEvidence() {
    const demoLearners = (this.workspaceState.learners || []).filter((learner) => learner.demoRecord === true);
    if (!demoLearners.length) {
      this.showWorkspaceToast('Add the demo learners first, then add their sample evidence.');
      return;
    }

    const learningAreas = ['English', 'Mathematics', 'Integrated Science'];
    const periods = [
      { year: 2026, term: 'Term 1', date: '2026-04-08', title: 'Term 1 Learning Review' },
      { year: 2026, term: 'Term 2', date: '2026-08-07', title: 'Term 2 Learning Review' },
      { year: 2026, term: 'Term 3', date: '2026-11-20', title: 'Term 3 Learning Review' }
    ];
    const existingIds = new Set((this.workspaceState.performanceRecords || []).map((record) => record.id));
    const additions = [];

    demoLearners.forEach((learner, learnerIndex) => {
      learningAreas.forEach((area, areaIndex) => {
        periods.forEach((period, periodIndex) => {
          const id = 'demo-evidence-' + learner.admissionNo.toLowerCase() + '-' + areaIndex + '-' + periodIndex;
          if (existingIds.has(id)) return;

          const base = 43 + ((learnerIndex * 7 + areaIndex * 11) % 24);
          const improvement = periodIndex * (2 + ((learnerIndex + areaIndex) % 3));
          const variation = ((learnerIndex + areaIndex + periodIndex) % 5) - 2;
          const percentage = Math.max(35, Math.min(92, base + improvement + variation));
          const maxScore = 50;
          const score = Number((percentage * maxScore / 100).toFixed(1));
          const attendance = (learnerIndex + areaIndex + periodIndex) % 13 === 0 ? 'Absent' : ((learnerIndex + areaIndex + periodIndex) % 9 === 0 ? 'Late' : 'Present');

          additions.push({
            id,
            learnerId: learner.id,
            learningArea: area,
            assessmentTitle: period.title,
            assessmentType: 'End-of-term assessment',
            year: period.year,
            term: period.term,
            date: period.date,
            score,
            maxScore,
            percentage: Number(((score / maxScore) * 100).toFixed(2)),
            attendance,
            participation: percentage >= 65 ? 'Actively participated' : 'Participated with support',
            observation: percentage >= 70
              ? 'Demonstrated understanding of several assessed tasks; continue practising to consolidate progress.'
              : 'Completed the assessed tasks with some support; targeted practice and follow-up are recommended.',
            createdAt: new Date(period.date + 'T09:00:00').toISOString(),
            demoRecord: true
          });
        });
      });
    });

    if (additions.length) {
      this.workspaceState.performanceRecords.push(...additions);
    }

    // Two clearly labelled synthetic examples demonstrate different support needs:
    // Amina has persistently low marks; Deng has repeated absence entries.
    // Only demo-generated records are adjusted, never teacher-entered evidence.
    const lowMarksLearner = demoLearners.find((learner) => learner.admissionNo === 'DEMO-2601');
    const attendanceLearner = demoLearners.find((learner) => learner.admissionNo === 'DEMO-2602');

    if (lowMarksLearner) {
      const lowMarkRecords = this.workspaceState.performanceRecords
        .filter((record) => record.demoRecord === true && record.learnerId === lowMarksLearner.id)
        .sort((a, b) => String(a.date || '').localeCompare(String(b.date || '')));
      lowMarkRecords.forEach((record, index) => {
        const percentage = 32 + ((index * 3) % 8);
        record.percentage = percentage;
        record.score = Number((percentage * Number(record.maxScore || 50) / 100).toFixed(1));
        record.observation = 'Synthetic demonstration record: learner may benefit from targeted practice, teacher check-ins and progress monitoring.';
      });
    }

    if (attendanceLearner) {
      const attendanceRecords = this.workspaceState.performanceRecords
        .filter((record) => record.demoRecord === true && record.learnerId === attendanceLearner.id)
        .sort((a, b) => String(a.date || '').localeCompare(String(b.date || '')));
      const absenceCandidates = attendanceRecords.filter((record) => record.learningArea === 'Mathematics');
      absenceCandidates.slice(0, 3).forEach((record) => {
        record.attendance = 'Absent';
        record.observation = 'Synthetic demonstration record: repeated absence entry; teacher follow-up is recommended to understand attendance barriers.';
      });
    }

    EduDataStore.save(this.workspaceState);
    this.syncWarningBadge();
    this.renderLearnerDirectory(document.getElementById('view-learners'));
    this.renderPerformanceEntry(document.getElementById('view-assessments'));
    this.renderAnalytics(document.getElementById('view-analytics'));
    this.renderEarlyWarnings(document.getElementById('view-early-warnings'));
    this.renderLearnerReports(document.getElementById('view-subjects'));
    this.renderReportsWorkspace(document.getElementById('view-reports'));
    this.renderParentReleaseWorkspace(document.getElementById('view-parent-release'));
    document.getElementById('termSelect')?.dispatchEvent(new Event('change'));
    this.showWorkspaceToast(additions.length
      ? additions.length + ' synthetic sample evidence record(s) added, including low-mark and repeated-absence support examples.'
      : 'Demo support examples refreshed: low marks and repeated absences are now visible in Early Warnings.');
  },

  filterLearnerDirectory() {
    const search = (document.getElementById('learnerSearchInput')?.value || '').trim().toLowerCase();
    const grade = document.getElementById('learnerGradeFilter')?.value || '';
    const rows = [...document.querySelectorAll('#learnerDirectoryRows [data-learner-row]')];
    let visible = 0;
    rows.forEach((row) => {
      const matches = row.dataset.search.includes(search) && (!grade || row.dataset.grade === grade);
      row.hidden = !matches;
      if (matches) visible++;
    });
    const count = document.getElementById('learnerVisibleCount');
    if (count) count.textContent = visible;
    const noMatches = document.getElementById('learnerNoMatches');
    if (noMatches) noMatches.hidden = visible > 0 || rows.length === 0;
  },

  getLearningAreasForGrade(grade) {
    const band = CBC_CURRICULUM.find((item) => item.grades.includes(Number(grade)));
    if (!band) return [];
    return band.learningAreas.flatMap((area) => {
      if (area.name.startsWith('Kiswahili or Kenya Sign Language')) {
        return ['Kiswahili', 'Kenya Sign Language (KSL)'];
      }
      if (area.name.startsWith('Religious Education')) {
        return ['Christian Religious Education (CRE)', 'Islamic Religious Education (IRE)', 'Hindu Religious Education (HRE)'];
      }
      return [area.name.replace(/ \(.*$/, '')];
    });
  },

  updatePerformanceLearningAreaOptions(learnerId, selectedArea = '') {
    const learner = this.workspaceState.learners.find((item) => item.id === learnerId);
    const field = document.querySelector('#performanceCreateForm [name="learningArea"]');
    const hint = document.getElementById('performanceLearningAreaHint');
    if (!field) return;
    const areas = learner ? this.getLearningAreasForGrade(learner.grade) : [];
    field.innerHTML = `<option value="">${learner ? 'Select learning area' : 'Select a learner first'}</option>${areas.map((area) => `<option value="${this.escapeHTML(area)}" ${area === selectedArea ? 'selected' : ''}>${this.escapeHTML(area)}</option>`).join('')}`;
    field.disabled = !learner;
    if (selectedArea && !areas.includes(selectedArea)) {
      field.insertAdjacentHTML('beforeend', `<option value="${this.escapeHTML(selectedArea)}" selected>${this.escapeHTML(selectedArea)} (existing record)</option>`);
    }
    if (hint) hint.textContent = learner ? `Grade ${learner.grade} · ${areas.length} learning-area options` : 'Choose a learner to load the correct CBC learning areas for their grade.';
  },

  renderPerformanceEntry(section, selectedLearnerId = '') {
    const learners = this.workspaceState.learners;
    const records = [...this.workspaceState.performanceRecords].sort((a,b) => b.createdAt.localeCompare(a.createdAt));
    const learnerOptions = learners.map((learner) => `<option value="${this.escapeHTML(learner.id)}">${this.escapeHTML(learner.fullName)} — ${this.escapeHTML(learner.admissionNo)} (Grade ${this.escapeHTML(learner.grade)})</option>`).join('');
    section.innerHTML = `
      <div class="module-shell">
        <div class="module-header">
          <div><span class="module-badge">Individual performance evidence</span><h2>Record Learner Performance</h2><p>Enter the evidence a teacher has observed or assessed. EduLongView stores each entry against the learner and reporting period; AI analysis will use these records later.</p></div>
        </div>
        ${learners.length ? `
        <div class="panel-card workspace-panel">
          ${(() => {
            const editing = this.workspaceState.performanceRecords.find((item) => item.id === this.editingPerformanceId);
            const selected = editing || {};
            const select = (value, option) => value === option ? 'selected' : '';
            return `<div class="panel-header"><div><h3 class="panel-title">${editing ? 'Edit performance record' : 'New performance record'}</h3><p class="panel-subtitle">Scores are stored with their maximum possible value. A percentage is calculated for comparison only.</p></div></div>
            <form id="performanceCreateForm" class="workspace-form" data-edit-id="${this.escapeHTML(editing?.id || '')}" data-selected-area="${this.escapeHTML(selected.learningArea || '')}">
              <div class="workspace-form-grid">
                <label>Learner<select name="learnerId" required><option value="">Select learner</option>${learners.map((learner) => `<option value="${this.escapeHTML(learner.id)}" ${(editing ? editing.learnerId : learner.id === selectedLearnerId ? learner.id : '') === learner.id ? 'selected' : ''}>${this.escapeHTML(learner.fullName)} — ${this.escapeHTML(learner.admissionNo)} (Grade ${this.escapeHTML(learner.grade)})</option>`).join('')}</select></label>
                <label>Learning area / subject<select name="learningArea" required ${editing ? '' : 'disabled'}><option value="">Select a learner first</option></select><span class="field-hint" id="performanceLearningAreaHint">Choose a learner to load the correct CBC learning areas for their grade.</span></label>
                <label>Assessment / activity<input name="assessmentTitle" required maxlength="100" placeholder="e.g. Mid-term assessment" value="${this.escapeHTML(selected.assessmentTitle || '')}"></label>
                <label>Assessment type<select name="assessmentType" required><option value="">Select type</option>${['Classwork','Homework','Quiz','Project','Practical','Continuous assessment','End-of-term assessment','Teacher observation'].map((v) => `<option ${select(selected.assessmentType,v)}>${v}</option>`).join('')}</select></label>
                <label>Academic year<input name="year" type="number" min="2020" max="2100" value="${selected.year || new Date().getFullYear()}" required></label>
                <label>Term<select name="term" required>${['Term 1','Term 2','Term 3'].map((v) => `<option ${select(selected.term || 'Term 1',v)}>${v}</option>`).join('')}</select></label>
                <label>Date recorded<input name="date" type="date" value="${this.escapeHTML(selected.date || new Date().toISOString().slice(0,10))}" required></label>
                <label>Score achieved<input name="score" type="number" min="0" step="0.01" placeholder="e.g. 18" value="${selected.score ?? ''}" required></label>
                <label>Maximum score<input name="maxScore" type="number" min="0.01" step="0.01" placeholder="e.g. 25" value="${selected.maxScore ?? ''}" required></label>
                <label>Attendance for this activity<select name="attendance">${['Present','Late','Absent','Not recorded'].map((v) => `<option ${select(selected.attendance || 'Not recorded',v)}>${v}</option>`).join('')}</select></label>
                <label>Participation<select name="participation"><option value="">Not recorded</option>${['Actively participated','Participated with support','Limited participation','Not observed'].map((v) => `<option ${select(selected.participation,v)}>${v}</option>`).join('')}</select></label>
                <label class="workspace-wide">Teacher observation<textarea name="observation" rows="3" maxlength="1200" placeholder="Record specific, factual observations. Avoid unsupported labels or diagnoses.">${this.escapeHTML(selected.observation || '')}</textarea></label>
              </div>
              <div class="workspace-form-actions"><button class="btn btn-primary" type="submit"><i data-lucide="save"></i><span>${editing ? 'Update Performance Record' : 'Save Performance Record'}</span></button>${editing ? '<button class="btn btn-secondary" type="button" data-cancel-performance-edit>Cancel</button>' : ''}</div>
            </form>`;
          })()}
        </div>` : `
        <div class="panel-card workspace-panel empty-guidance"><h3>Register learners first</h3><p>Performance records must belong to a specific learner. Create learner profiles before entering their assessment results and observations.</p><a class="btn btn-primary" href="#learners" data-route="learners"><i data-lucide="user-plus"></i><span>Open Learners Directory</span></a></div>`}
        <div class="panel-card workspace-panel">
          <div class="panel-header"><div><h3 class="panel-title">Recent learner performance records</h3><p class="panel-subtitle">Showing the latest ${records.length} saved record(s) on this device.</p></div></div>
          <div class="table-responsive"><table class="data-table"><thead><tr><th>Learner</th><th>Learning area</th><th>Assessment</th><th>Period</th><th>Score</th><th>Attendance</th><th>Actions</th></tr></thead><tbody>
          ${records.length ? records.map((record) => {
            const learner = learners.find((item) => item.id === record.learnerId);
            return `<tr><td><span class="cell-primary">${this.escapeHTML(learner?.fullName || 'Learner not found')}</span><span class="cell-sub">${this.escapeHTML(learner?.admissionNo || '')}</span></td><td>${this.escapeHTML(record.learningArea)}</td><td><span class="cell-primary">${this.escapeHTML(record.assessmentTitle)}</span><span class="cell-sub">${this.escapeHTML(record.assessmentType)}</span></td><td>${this.escapeHTML(record.year)} · ${this.escapeHTML(record.term)}</td><td><strong>${record.score} / ${record.maxScore}</strong><span class="cell-sub">${record.percentage.toFixed(1)}%</span></td><td>${this.escapeHTML(record.attendance)}</td><td><div class="record-actions"><button class="btn btn-secondary btn-sm" type="button" data-edit-performance="${this.escapeHTML(record.id)}">Edit</button><button class="btn btn-secondary btn-sm" type="button" data-delete-performance="${this.escapeHTML(record.id)}">Delete</button></div></td></tr>`;
          }).join('') : '<tr><td colspan="7" class="empty-state-cell">No performance records yet. Saved entries will appear here.</td></tr>'}
          </tbody></table></div>
        </div>
      </div>`;
    const learnerField = section.querySelector('#performanceCreateForm [name="learnerId"]');
    if (learnerField) {
      const initialLearnerId = learnerField.value || '';
      this.updatePerformanceLearningAreaOptions(initialLearnerId, section.querySelector('#performanceCreateForm')?.dataset.selectedArea || '');
    }
    if (window.lucide) window.lucide.createIcons();
  },

  handleWorkspaceSubmit(event) {
    const form = event.target;
    if (form.id !== 'learnerCreateForm' && form.id !== 'performanceCreateForm' && form.id !== 'teacherAssignmentForm') return;
    event.preventDefault();
    const values = Object.fromEntries(new FormData(form).entries());
    if (form.id === 'teacherAssignmentForm') {
      const grade = Number(values.grade);
      const lessons = Number(values.weeklyLessons);
      const allowedAreas = this.getAssignmentLearningAreas(grade);
      if (!String(values.teacherName || '').trim() || !allowedAreas.includes(String(values.learningArea || '')) || !Number.isInteger(lessons) || lessons < 1 || lessons > 41) {
        window.alert('Enter a teacher name, choose a valid CBC learning area for the selected grade, and enter 1–41 weekly lessons.');
        return;
      }
      const duplicate = this.workspaceState.teacherAssignments.some((item) =>
        String(item.teacherName).trim().toLowerCase() === String(values.teacherName).trim().toLowerCase() &&
        Number(item.grade) === grade && String(item.stream || '').trim().toLowerCase() === String(values.stream || '').trim().toLowerCase() &&
        item.learningArea === values.learningArea
      );
      if (duplicate) { window.alert('This teacher already has this learning area assigned to the same grade and stream.'); return; }
      this.workspaceState.teacherAssignments.push({
        id: 'teacher-assignment-' + Date.now() + '-' + Math.random().toString(36).slice(2,8),
        teacherName: String(values.teacherName).trim(), grade, learningArea: String(values.learningArea),
        stream: String(values.stream || '').trim(), weeklyLessons: lessons, createdAt: new Date().toISOString()
      });
      EduDataStore.save(this.workspaceState);
      this.renderTeacherAssignments(document.getElementById('view-teacher-assignments'));
      this.showWorkspaceToast('Teacher assignment saved.');
      return;
    }

    if (form.id === 'performanceCreateForm') {
      const learner = this.workspaceState.learners.find((item) => item.id === values.learnerId);
      const allowedAreas = learner ? this.getLearningAreasForGrade(learner.grade) : [];
      if (!learner || !allowedAreas.includes(String(values.learningArea || ''))) {
        window.alert('Select a learning area from the CBC options available for the learner’s grade.');
        return;
      }
    }

    if (form.id === 'learnerCreateForm') {
      const fullName = String(values.fullName || '').trim();
      const admissionNo = String(values.admissionNo || '').trim();
      const grade = Number(values.grade);
      const editingId = form.dataset.editId || '';
      if (!fullName || !admissionNo) {
        window.alert('Enter the learner’s full name and admission / learner number.');
        return;
      }
      if (!Number.isInteger(grade) || grade < 1 || grade > 9) {
        window.alert('Select a valid grade from Grade 1 to Grade 9.');
        return;
      }
      if (this.workspaceState.learners.some((learner) =>
        learner.id !== editingId &&
        String(learner.admissionNo || '').trim().toLowerCase() === admissionNo.toLowerCase()
      )) {
        window.alert('That admission / learner number is already registered.');
        return;
      }
      const profile = { fullName, admissionNo, grade, stream: String(values.stream || '').trim() };
      if (editingId) {
        const learner = this.workspaceState.learners.find((item) => item.id === editingId);
        if (!learner) { this.showWorkspaceToast('Learner profile could not be found.'); return; }
        Object.assign(learner, profile, { updatedAt: new Date().toISOString() });
        this.editingLearnerId = null;
      } else {
        this.workspaceState.learners.push(Object.assign({ id: 'learner-' + Date.now() + '-' + Math.random().toString(36).slice(2,8), createdAt: new Date().toISOString() }, profile));
      }
      EduDataStore.save(this.workspaceState);
      this.syncWarningBadge();
      this.renderLearnerDirectory(document.getElementById('view-learners'));
      this.renderPerformanceEntry(document.getElementById('view-assessments'));
      this.showWorkspaceToast(editingId ? 'Learner profile updated.' : 'Learner profile saved.');
      return;
    }

    const score = Number(values.score);
    const maxScore = Number(values.maxScore);
    if (!Number.isFinite(score) || !Number.isFinite(maxScore) || maxScore <= 0 || score < 0 || score > maxScore) {
      window.alert('Enter a valid score. The score achieved cannot be greater than the maximum score.');
      return;
    }
    this.workspaceState.performanceRecords.push({
      id: `performance-${Date.now()}-${Math.random().toString(36).slice(2,8)}`,
      learnerId: values.learnerId,
      learningArea: values.learningArea.trim(),
      assessmentTitle: values.assessmentTitle.trim(),
      assessmentType: values.assessmentType,
      year: Number(values.year),
      term: values.term,
      date: values.date,
      score,
      maxScore,
      percentage: Number(((score / maxScore) * 100).toFixed(2)),
      attendance: values.attendance,
      participation: values.participation,
      observation: values.observation.trim(),
      createdAt: new Date().toISOString()
    });
    EduDataStore.save(this.workspaceState);
    this.syncWarningBadge();
    this.renderPerformanceEntry(document.getElementById('view-assessments'));
    // Keep the learner directory's record counts and status in sync with the saved evidence.
    this.renderLearnerDirectory(document.getElementById('view-learners'));
    this.showWorkspaceToast('Performance record saved.');
  },

  showWorkspaceToast(message) {
    const toast = document.getElementById('appToast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => toast.classList.remove('show'), 2800);
  },

  analyseLearner(learnerId) {
    const learner = this.workspaceState.learners.find(function(item) { return item.id === learnerId; });
    if (!learner) return null;
    const records = this.workspaceState.performanceRecords.filter(function(item) { return item.learnerId === learnerId; }).map(function(record) {
      const stored = record.percentage === null || record.percentage === undefined || record.percentage === '' ? NaN : Number(record.percentage);
      const score = Number(record.score), maxScore = Number(record.maxScore);
      const percentage = Number.isFinite(stored) ? stored : (Number.isFinite(score) && Number.isFinite(maxScore) && maxScore > 0 ? (score / maxScore) * 100 : null);
      return Object.assign({}, record, { calculatedPercentage:percentage });
    }).sort(function(a,b) { return String(a.date || a.createdAt).localeCompare(String(b.date || b.createdAt)); });
    const groups = {};
    records.forEach(function(record) { const key = String(record.learningArea || 'Unspecified'); (groups[key] = groups[key] || []).push(record); });
    const areas = Object.keys(groups).map(function(name) {
      const items = groups[name];
      const valid = items.filter(function(item) { return Number.isFinite(item.calculatedPercentage); });
      const average = valid.length ? valid.reduce(function(sum,item) { return sum + item.calculatedPercentage; },0) / valid.length : null;
      const first = valid[0], latest = valid[valid.length - 1];
      return { name:name, count:items.length, scoredCount:valid.length, average:average,
        firstPercentage:first ? first.calculatedPercentage : null, latestPercentage:latest ? latest.calculatedPercentage : null,
        change:valid.length > 1 ? latest.calculatedPercentage - first.calculatedPercentage : null,
        latestDate:latest ? (latest.date || latest.createdAt || '') : '' };
    }).sort(function(a,b) { return (b.average ?? -1) - (a.average ?? -1); });
    const attendance = records.reduce(function(counts,record) {
      const value = String(record.attendance || 'Not recorded').trim().toLowerCase();
      if (value === 'present') counts.present++;
      else if (value === 'late') counts.late++;
      else if (value === 'absent') counts.absent++;
      else counts.unrecorded++;
      return counts;
    },{present:0,late:0,absent:0,unrecorded:0});
    const participation = records.reduce(function(counts,record) {
      const value = String(record.participation || '').trim();
      if (value) counts[value] = (counts[value] || 0) + 1;
      return counts;
    },{});
    const strengths = [], support = [], recommendations = [];
    areas.filter(function(area) { return area.change !== null && area.change >= 5; }).forEach(function(area) {
      strengths.push(area.name + ': the latest recorded result is ' + area.change.toFixed(1) + ' percentage points higher than the first recorded result (' + area.firstPercentage.toFixed(1) + '% to ' + area.latestPercentage.toFixed(1) + '%).');
    });
    areas.filter(function(area) { return area.change !== null && area.change <= -5; }).forEach(function(area) {
      support.push(area.name + ': the latest recorded result is ' + Math.abs(area.change).toFixed(1) + ' percentage points lower than the first recorded result (' + area.firstPercentage.toFixed(1) + '% to ' + area.latestPercentage.toFixed(1) + '%).');
      recommendations.push('Review the learner’s recent ' + area.name + ' work with them. Check the assessment tasks and learning conditions before deciding what additional support is appropriate.');
    });
    if (!strengths.length) strengths.push('No increase of five or more percentage points between first and latest recorded results was identified in the available repeated learning-area records. This does not rule out individual strengths; review the learner’s work and observations.');
    if (!support.length) support.push('No decrease of five or more percentage points between first and latest recorded results was identified in the available repeated learning-area records. Continue monitoring and review individual tasks.');
    if (attendance.absent || attendance.late) recommendations.push('The uploaded or entered records contain ' + attendance.absent + ' absence entry/entries and ' + attendance.late + ' late entry/entries. Verify the dates and context with the learner before drawing conclusions.');
    if (!records.some(function(record) { return String(record.observation || '').trim(); })) recommendations.push('No teacher observations were recorded with these results. Add factual classroom observations where available.');
    if (records.length < 3) recommendations.push('Only ' + records.length + ' performance record(s) are available. Collect more evidence across activities and reporting periods before making broad conclusions.');
    if (!recommendations.length) recommendations.push('Continue recording results and teacher observations across reporting periods, then review the learner’s progress together.');
    const scoredRecords = records.filter(function(item) { return Number.isFinite(item.calculatedPercentage); });
    const overall = scoredRecords.length ? scoredRecords.reduce(function(sum,item) { return sum + item.calculatedPercentage; },0) / scoredRecords.length : null;
    const periods = Array.from(new Set(records.map(function(record) { return [record.year,record.term].filter(Boolean).join(' '); }).filter(Boolean)));
    const summary = records.length ? learner.fullName + ' has ' + records.length + ' recorded performance entr' + (records.length === 1 ? 'y' : 'ies') + ' across ' + areas.length + ' learning area(s), covering ' + (periods.join(', ') || 'periods not specified') + '. ' + (overall === null ? 'No valid score percentages could be calculated.' : 'The mean of ' + scoredRecords.length + ' recorded assessment percentages is ' + overall.toFixed(1) + '%.') + ' This is a descriptive summary of the records provided, not a diagnosis or final judgement.' : 'There are no performance records for this learner yet. Record evidence before preparing a progress report.';
    return { learner:learner, records:records, areas:areas, attendance:attendance, participation:participation, strengths:strengths, support:support, recommendations:recommendations, summary:summary, overall:overall, scoredCount:scoredRecords.length, periods:periods };
  },

  renderLearnerReports(section, selectedLearnerId) {
    const learners = this.workspaceState.learners;
    const reports = this.workspaceState.learnerReports.slice().sort(function(a,b) { return String(b.updatedAt).localeCompare(String(a.updatedAt)); });
    const options = learners.map((learner) => '<option value="' + this.escapeHTML(learner.id) + '" ' + (learner.id === selectedLearnerId ? 'selected' : '') + '>' + this.escapeHTML(learner.fullName) + ' — ' + this.escapeHTML(learner.admissionNo) + ' (Grade ' + this.escapeHTML(learner.grade) + ')</option>').join('');
    const readyLearners = learners.filter((learner) => this.workspaceState.performanceRecords.some((record) => record.learnerId === learner.id));
    section.innerHTML = '<div class="module-shell"><div class="module-header"><div><span class="module-badge">Evidence analysis · Teacher draft</span><h2>Individual Learner Reports</h2><p>Generate an editable report from one learner’s saved performance records. This version uses transparent evidence rules; no external AI model is connected.</p></div></div>' +
      '<div class="panel-card workspace-panel"><div class="panel-header"><div><h3 class="panel-title">Prepare a learner report</h3><p class="panel-subtitle">Select a learner with saved performance records. The report will show the evidence used for every generated observation.</p></div></div>' +
      (learners.length ? '<form id="reportGenerateForm" class="workspace-form"><div class="workspace-form-grid"><label class="workspace-wide">Learner<select name="learnerId" required><option value="">Select learner</option>' + options + '</select></label></div><div class="workspace-form-actions"><button class="btn btn-primary" type="submit" ' + (readyLearners.length ? '' : 'disabled') + '><i data-lucide="file-text"></i><span>Generate Report Draft</span></button></div><p class="import-storage-note">' + readyLearners.length + ' of ' + learners.length + ' registered learner(s) have performance records.</p></form>' : '<p class="empty-state-cell">Register a learner and enter performance records before generating a report.</p>') + '</div>' +
      (reports.length ? '<div class="panel-card workspace-panel"><div class="panel-header"><div><h3 class="panel-title">Saved report drafts</h3><p class="panel-subtitle">Stored only in this browser; not visible to parents.</p></div></div><div class="table-responsive"><table class="data-table"><thead><tr><th>Learner</th><th>Evidence records</th><th>Updated</th><th>Status</th><th>Action</th></tr></thead><tbody>' + reports.map((report) => { const learner = learners.find(function(item) { return item.id === report.learnerId; }); return '<tr><td>' + this.escapeHTML(learner ? learner.fullName : 'Learner not found') + '</td><td>' + Number(report.evidenceCount || 0) + '</td><td>' + this.escapeHTML(new Date(report.updatedAt).toLocaleString()) + '</td><td><span class="status-pill pending">Private draft</span></td><td><button type="button" class="btn btn-secondary btn-sm" data-edit-report="' + this.escapeHTML(report.id) + '">Review draft</button></td></tr>'; }).join('') + '</tbody></table></div></div>' : '') +
      '<div id="reportEditorHost"></div><div class="panel-card workspace-panel"><h3 class="panel-title">Analysis safeguards</h3><p class="panel-subtitle">The current engine is rule-based, not a connected generative AI model. It uses saved evidence only, identifies limited evidence, and keeps drafts private. Teacher approval and parent release are not enabled yet.</p></div></div>';
    if (selectedLearnerId) { const latest = reports.find(function(report) { return report.learnerId === selectedLearnerId; }); if (latest) this.renderReportEditor(latest.id); }
    if (window.lucide) window.lucide.createIcons();
  },

  renderReportEditor(reportId) {
    const report = this.workspaceState.learnerReports.find(function(item) { return item.id === reportId; });
    const host = document.getElementById('reportEditorHost');
    if (!report || !host) return;
    const learner = this.workspaceState.learners.find(function(item) { return item.id === report.learnerId; });
    const snapshot = report.evidenceSnapshot || {};
    const areas = Array.isArray(snapshot.areas) ? snapshot.areas : [];
    const attendance = snapshot.attendance || {};
    const participation = snapshot.participation || {};
    const evidenceRecords = Array.isArray(snapshot.records) ? snapshot.records : [];
    const areaRows = areas.map((area) => '<tr><td>' + this.escapeHTML(area.name) + '</td><td>' + area.count + '</td><td>' + (area.average === null ? 'Not available' : area.average.toFixed(1) + '%') + '</td><td>' + (area.change === null ? 'Not enough repeated results' : (area.change > 0 ? '+' : '') + area.change.toFixed(1) + ' pp') + '</td></tr>').join('');
    const participationText = Object.keys(participation).length ? Object.keys(participation).map((key) => this.escapeHTML(key) + ': ' + participation[key]).join(' · ') : 'No participation entries recorded';
    const evidenceRows = evidenceRecords.slice(-20).reverse().map((record) => '<tr><td>' + this.escapeHTML(record.date || 'Date not recorded') + '</td><td>' + this.escapeHTML(record.learningArea || '—') + '</td><td>' + this.escapeHTML(record.assessmentTitle || '—') + '</td><td>' + this.escapeHTML(Number.isFinite(Number(record.score)) ? record.score + ' / ' + record.maxScore : '—') + '</td><td>' + (record.percentage !== null && record.percentage !== undefined && Number.isFinite(Number(record.percentage)) ? Number(record.percentage).toFixed(1) + '%' : '—') + '</td><td>' + this.escapeHTML(record.attendance || 'Not recorded') + '</td></tr>').join('');
    const evidencePanel = '<div class="panel-card workspace-panel"><div class="panel-header"><div><h3 class="panel-title">Evidence used in this draft</h3><p class="panel-subtitle">Snapshot captured when this report was generated. ' + evidenceRecords.length + ' record(s) were analysed.</p></div></div>' +
      '<div class="import-summary"><span class="import-stat"><strong>' + evidenceRecords.length + '</strong> records</span><span class="import-stat"><strong>' + areas.length + '</strong> learning areas</span><span class="import-stat"><strong>' + (snapshot.scoredCount || 0) + '</strong> scored records</span><span class="import-stat"><strong>' + (snapshot.overall === null || snapshot.overall === undefined ? '—' : Number(snapshot.overall).toFixed(1) + '%') + '</strong> mean</span></div>' +
      '<h4>Learning-area breakdown</h4><div class="table-responsive"><table class="data-table"><thead><tr><th>Learning area</th><th>Records</th><th>Mean</th><th>First-to-latest change</th></tr></thead><tbody>' + (areaRows || '<tr><td colspan="4">No learning-area evidence was captured.</td></tr>') + '</tbody></table></div>' +
      '<p class="import-storage-note">Attendance entries — present: ' + (attendance.present || 0) + ', late: ' + (attendance.late || 0) + ', absent: ' + (attendance.absent || 0) + ', not recorded: ' + (attendance.unrecorded || 0) + '.</p><p class="import-storage-note">Participation entries — ' + participationText + '.</p>' +
      '<h4>Source assessment records</h4><div class="table-responsive"><table class="data-table"><thead><tr><th>Date</th><th>Learning area</th><th>Assessment</th><th>Score</th><th>Percentage</th><th>Attendance</th></tr></thead><tbody>' + (evidenceRows || '<tr><td colspan="6">No source records.</td></tr>') + '</tbody></table></div>' +
      (evidenceRecords.length > 20 ? '<p class="import-storage-note">Showing the latest 20 source records. The report retains the full evidence count.</p>' : '') + '</div>';
    if (report.status === 'released') {
      host.innerHTML = evidencePanel + '<div class="panel-card workspace-panel"><div class="panel-header"><div><h3 class="panel-title">Released report — read only</h3><p class="panel-subtitle">' + this.escapeHTML(learner ? learner.fullName : 'Learner') + ' · This saved version is marked as released and cannot be edited here. Generate a new draft to reflect later evidence.</p></div></div><p class="import-storage-note">This is a local release record only; it does not confirm delivery to a parent portal.</p></div>';
      if (window.lucide) window.lucide.createIcons();
      return;
    }
    host.innerHTML = evidencePanel + '<div class="panel-card workspace-panel"><div class="panel-header"><div><h3 class="panel-title">Review and edit report draft</h3><p class="panel-subtitle">' + this.escapeHTML(learner ? learner.fullName : 'Learner') + ' · Private draft · Not approved or released</p></div></div>' +
      '<form id="reportSaveForm" class="workspace-form" data-report-id="' + this.escapeHTML(report.id) + '"><div class="workspace-form-grid">' +
      '<label class="workspace-wide">Performance summary<textarea name="summary" rows="4" required maxlength="3000">' + this.escapeHTML(report.summary) + '</textarea></label>' +
      '<label>Identified strengths<textarea name="strengths" rows="5" required maxlength="3000">' + this.escapeHTML(report.strengths) + '</textarea></label>' +
      '<label>Areas needing attention<textarea name="support" rows="5" required maxlength="3000">' + this.escapeHTML(report.support) + '</textarea></label>' +
      '<label class="workspace-wide">Recommended next steps<textarea name="recommendations" rows="5" required maxlength="3000">' + this.escapeHTML(report.recommendations) + '</textarea></label>' +
      '<label class="workspace-wide">Teacher’s comment<textarea name="teacherComment" rows="4" maxlength="2000">' + this.escapeHTML(report.teacherComment || '') + '</textarea></label></div>' +
      '<div class="workspace-form-actions"><span class="module-badge">Not approved · Not released</span><button class="btn btn-primary" type="submit"><i data-lucide="save"></i><span>Save Teacher Draft</span></button></div></form></div>';
    if (window.lucide) window.lucide.createIcons();
  },


  renderImportWorkspace(section) {
    const preview = this.pendingImportPreview;
    const learners = this.workspaceState.learners;
    section.innerHTML = `
      <div class="module-shell">
        <div class="module-header"><div><span class="module-badge">Bulk performance data upload</span><h2>Upload Learner Results</h2><p>Import assessment results for many learners in one file. Each row is matched to a registered learner using their admission number before it is added to that learner’s performance history.</p></div></div>
        <div class="panel-card workspace-panel">
          <div class="panel-header"><div><h3 class="panel-title">1. Prepare your results file</h3><p class="panel-subtitle">Download the template, remove its example row, enter one assessment result per row, and keep the column headings unchanged.</p></div></div>
          <div class="import-instructions">
            <p><strong>Required columns:</strong> admissionNo, learningArea, assessmentTitle, assessmentType, year, term, date, score, maxScore.</p>
            <p><strong>Optional columns:</strong> attendance, participation, observation.</p>
            <p>Use the learner’s exact admission number from the Learners Directory. Terms must be Term 1, Term 2 or Term 3. Scores must be numeric and cannot exceed maxScore.</p>
            <div class="workspace-form-actions import-actions"><button type="button" class="btn btn-secondary" data-download-import-template><i data-lucide="download"></i><span>Download CSV Template</span></button></div>
          </div>
        </div>
        <div class="panel-card workspace-panel">
          <div class="panel-header"><div><h3 class="panel-title">2. Upload results file</h3><p class="panel-subtitle">Supported formats: CSV and Excel workbook (.xlsx). Upload a whole class or multiple grades in one file.</p></div></div>
          <div class="import-dropzone"><i data-lucide="file-up"></i><label for="performanceImportFile"><strong>Choose a results file</strong><span>CSV or Excel (.xlsx), maximum 10 MB</span></label><input id="performanceImportFile" type="file" accept=".csv,.xlsx,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" /><small>${learners.length} learner profile(s) are registered in this browser.</small></div>
          ${!learners.length ? '<p class="import-warning">Register learners before importing results. Every row must match an existing admission number.</p>' : ''}
        </div>
        <div id="importPreviewHost">${preview ? this.renderImportPreviewMarkup(preview) : ''}</div>
        <div class="panel-card workspace-panel"><div class="panel-header"><div><h3 class="panel-title">How imported results are handled</h3><p class="panel-subtitle">Nothing is saved until you review the preview and confirm the import.</p></div></div>
          <div class="roadmap-grid"><div class="roadmap-card"><h4>Match</h4><p>Rows are matched using admission number, not learner name alone.</p></div><div class="roadmap-card"><h4>Validate</h4><p>Rows with unknown learners, missing values or invalid scores are rejected and explained.</p></div><div class="roadmap-card"><h4>Analyse</h4><p>Confirmed rows join the learner’s existing evidence and become available for individual report analysis.</p></div></div>
          <p class="import-storage-note">Current storage: this version saves imported records in this browser’s LocalStorage. Uploads are not sent to a school server or shared across devices.</p>
        </div>
      </div>`;
    if (window.lucide) window.lucide.createIcons();
  },

  renderImportPreviewMarkup(preview) {
    const validCount = preview.rows.filter(row => row.valid).length;
    const invalidCount = preview.rows.length - validCount;
    return `
      <div class="panel-card workspace-panel"><div class="panel-header"><div><h3 class="panel-title">3. Review import preview</h3><p class="panel-subtitle">${this.escapeHTML(preview.fileName)} · ${preview.rows.length} data row(s) found</p></div></div>
        <div class="import-summary"><span class="import-stat valid"><strong>${validCount}</strong> valid rows</span><span class="import-stat invalid"><strong>${invalidCount}</strong> rows needing correction</span></div>
        <div class="table-responsive"><table class="data-table import-preview-table"><thead><tr><th>Row</th><th>Admission No.</th><th>Learner</th><th>Learning area</th><th>Score</th><th>Validation</th></tr></thead><tbody>
          ${preview.rows.slice(0,100).map(row => `<tr><td>${row.rowNumber}</td><td>${this.escapeHTML(row.admissionNo || '—')}</td><td>${this.escapeHTML(row.learnerName || '—')}</td><td>${this.escapeHTML(row.learningArea || '—')}</td><td>${row.scoreLabel}</td><td><span class="status-pill ${row.valid ? 'verified' : 'pending'}">${row.valid ? 'Ready' : this.escapeHTML(row.error)}</span></td></tr>`).join('')}
        </tbody></table></div>
        ${preview.rows.length > 100 ? '<p class="import-storage-note">Preview limited to the first 100 rows. All rows will be checked during import.</p>' : ''}
        <div class="workspace-form-actions import-actions"><button type="button" class="btn btn-secondary" data-clear-import-preview>Clear preview</button><button type="button" class="btn btn-primary" data-confirm-import ${validCount ? '' : 'disabled'}><i data-lucide="database"></i><span>Import ${validCount} Valid Result(s)</span></button></div>
        <p class="import-storage-note">Invalid rows will not be imported. Existing duplicate results will be skipped.</p>
      </div>`;
  },

  async readImportFile(file) {
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) { this.showWorkspaceToast('File is larger than 10 MB.'); return; }
    const extension = file.name.split('.').pop().toLowerCase();
    try {
      let rawRows = [];
      if (extension === 'csv') {
        if (!window.Papa) throw new Error('CSV reader unavailable. Refresh the page and try again.');
        rawRows = await new Promise((resolve, reject) => window.Papa.parse(file, { header:true, skipEmptyLines:true, transformHeader:header => header.trim(), complete:result => resolve(result.data), error:reject }));
      } else if (extension === 'xlsx') {
        if (!window.XLSX) throw new Error('Excel reader unavailable. Check your internet connection and refresh.');
        const workbook = window.XLSX.read(await file.arrayBuffer(), { type:'array', cellDates:true });
        rawRows = window.XLSX.utils.sheet_to_json(workbook.Sheets[workbook.SheetNames[0]], { defval:'', raw:true });
      } else throw new Error('Unsupported file type. Upload CSV or .xlsx.');
      if (!rawRows.length) throw new Error('No result rows found in this file.');
      if (rawRows.length > 5000) throw new Error('This file contains more than 5,000 rows. Split it into smaller uploads.');
      const normalise = value => String(value ?? '').trim().toLowerCase().replace(/[\\s_-]+/g, '');
      const makeKey = (learnerId, area, title, year, term, date) => [learnerId, area, title, year, term, date].map(value => String(value ?? '').trim().toLowerCase()).join('|');
      const existingKeys = new Set(this.workspaceState.performanceRecords.map(record => makeKey(record.learnerId, record.learningArea, record.assessmentTitle, record.year, record.term, record.date)));
      const fileKeys = new Set();
      const rows = rawRows.map((raw,index) => {
        const fields = {};
        Object.keys(raw).forEach(key => fields[normalise(key)] = raw[key]);
        const get = (...keys) => { for (const key of keys) { const value=fields[normalise(key)]; if (value !== undefined && String(value).trim() !== '') return value; } return ''; };
        const admissionNo=String(get('admissionNo','admission number','learner number','learner id')).trim();
        const learner=this.workspaceState.learners.find(item => String(item.admissionNo || '').trim().toLowerCase() === admissionNo.toLowerCase());
        const learningArea=String(get('learningArea','subject','learning area')).trim();
        const assessmentTitle=String(get('assessmentTitle','assessment','activity title')).trim();
        const assessmentType=String(get('assessmentType','assessment type')).trim();
        const year=Number(get('year','academic year'));
        const term=String(get('term','reporting term')).trim();
        let dateValue=get('date','date recorded','assessment date');
        if (dateValue instanceof Date) dateValue=dateValue.toISOString().slice(0,10);
        const date=String(dateValue).trim().slice(0,10);
        const scoreRaw=String(get('score','score achieved','marks')).trim();
        const maxScoreRaw=String(get('maxScore','maximum score','total marks')).trim();
        const score=Number(scoreRaw);
        const maxScore=Number(maxScoreRaw);
        const errors=[];
        if (!admissionNo) errors.push('Missing admission number'); else if (!learner) errors.push('Learner not registered');
        if (!learningArea) errors.push('Missing learning area');
        if (!assessmentTitle) errors.push('Missing assessment title');
        if (!assessmentType) errors.push('Missing assessment type');
        if (!Number.isInteger(year) || year<2020 || year>2100) errors.push('Invalid year');
        if (!['Term 1','Term 2','Term 3'].includes(term)) errors.push('Term must be Term 1, 2 or 3');
        const dateParts=/^(\\d{4})-(\\d{2})-(\\d{2})$/.exec(date);
        const validDate=!!dateParts && (() => { const parsed=new Date(Date.UTC(Number(dateParts[1]),Number(dateParts[2])-1,Number(dateParts[3]))); return parsed.getUTCFullYear()===Number(dateParts[1]) && parsed.getUTCMonth()===Number(dateParts[2])-1 && parsed.getUTCDate()===Number(dateParts[3]); })();
        if (!validDate) errors.push('Date must be a real calendar date in YYYY-MM-DD format');
        if (scoreRaw === '' || maxScoreRaw === '' || !Number.isFinite(score) || !Number.isFinite(maxScore) || maxScore<=0 || score<0 || score>maxScore) errors.push('Invalid or missing score / maximum');
        const key=learner ? makeKey(learner.id,learningArea,assessmentTitle,year,term,date) : '';
        if (key && existingKeys.has(key)) errors.push('Duplicate: matching result already exists');
        if (key && fileKeys.has(key)) errors.push('Duplicate: this result appears more than once in the file');
        if (key) fileKeys.add(key);
        return { rowNumber:index+2, admissionNo, learnerId:learner?.id || '', learnerName:learner?.fullName || '', learningArea, assessmentTitle, assessmentType, year, term, date, score, maxScore,
          percentage:Number.isFinite(score/maxScore) && maxScore>0?Number(((score/maxScore)*100).toFixed(2)):0,
          attendance:String(get('attendance') || 'Not recorded').trim(), participation:String(get('participation') || '').trim(),
          observation:String(get('observation','teacher observation') || '').trim(), scoreLabel:Number.isFinite(score)&&Number.isFinite(maxScore)?score+' / '+maxScore:'—',
          valid:errors.length===0, error:errors.join('; ') };
      });
      this.pendingImportPreview={fileName:file.name,rows};
      this.renderImportWorkspace(document.getElementById('view-import-marks'));
      this.showWorkspaceToast('File checked. Review the preview before importing.');
    } catch(error) { this.showWorkspaceToast(error.message || 'Could not read this file.'); }
  },

  confirmImport() {
    const preview=this.pendingImportPreview;
    if (!preview) return;
    const keys=new Set(this.workspaceState.performanceRecords.map(record => [record.learnerId,record.learningArea,record.assessmentTitle,record.year,record.term,record.date].join('|').toLowerCase()));
    let imported=0,duplicates=0;
    preview.rows.forEach(row => {
      if (!row.valid) return;
      const key=[row.learnerId,row.learningArea,row.assessmentTitle,row.year,row.term,row.date].join('|').toLowerCase();
      if (keys.has(key)) { duplicates++; return; }
      keys.add(key);
      this.workspaceState.performanceRecords.push({ id:'performance-'+Date.now()+'-'+Math.random().toString(36).slice(2,8), learnerId:row.learnerId,
        learningArea:row.learningArea,assessmentTitle:row.assessmentTitle,assessmentType:row.assessmentType,year:row.year,term:row.term,date:row.date,
        score:row.score,maxScore:row.maxScore,percentage:row.percentage,attendance:row.attendance,participation:row.participation,observation:row.observation,
        createdAt:new Date().toISOString(),source:'file-import',sourceFile:preview.fileName });
      imported++;
    });
    EduDataStore.save(this.workspaceState);
    this.syncWarningBadge();
    this.pendingImportPreview=null;
    this.renderImportWorkspace(document.getElementById('view-import-marks'));
    this.showWorkspaceToast(imported+' result(s) imported; '+duplicates+' duplicate(s) skipped.');
  },

  downloadImportTemplate() {
    const headers=['admissionNo','learningArea','assessmentTitle','assessmentType','year','term','date','score','maxScore','attendance','participation','observation'];
    const example=['SCH-001','Mathematics','Term 1 Assessment','End-of-term assessment','2026','Term 1','2026-04-10','18','25','Present','Actively participated','Shows working clearly and explains the method used'];
    const csv=[headers,example].map(row=>row.map(value=>'"'+String(value).replace(/"/g,'""')+'"').join(',')).join('\r\n');
    const blob=new Blob(['\uFEFF'+csv],{type:'text/csv;charset=utf-8;'});
    const url=URL.createObjectURL(blob),link=document.createElement('a');
    link.href=url;link.download='edulongview-performance-import-template.csv';document.body.appendChild(link);link.click();link.remove();URL.revokeObjectURL(url);
  },

  exportWorkspaceBackup() {
    const blob = new Blob([JSON.stringify(this.workspaceState, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `edulongview-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    this.showWorkspaceToast('Workspace backup exported.');
  },

  async restoreWorkspaceBackup(file) {
    if (!file) return;
    try {
      const restored = JSON.parse(await file.text());
      if (!restored || typeof restored !== 'object' || !restored.periods) throw new Error('This is not a valid EduLongView backup.');
      restored.learners = Array.isArray(restored.learners) ? restored.learners : [];
      restored.performanceRecords = Array.isArray(restored.performanceRecords) ? restored.performanceRecords : [];
      restored.learnerReports = Array.isArray(restored.learnerReports) ? restored.learnerReports : [];
      EduDataStore.save(restored);
      this.workspaceState = restored;
      this.ensureWorkspaceCollections();
      this.renderFoundationViews();
      this.navigate('settings', false);
      this.showWorkspaceToast('Workspace backup restored.');
    } catch (error) {
      this.showWorkspaceToast(error.message || 'Could not restore this backup.');
    }
  },

  handleWorkspaceSubmit(event) {
    const form = event.target;
    if (form.id !== 'learnerCreateForm' && form.id !== 'performanceCreateForm' && form.id !== 'reportGenerateForm' && form.id !== 'reportSaveForm' && form.id !== 'settingsForm') return;
    event.preventDefault();
    const values = Object.fromEntries(new FormData(form).entries());
    if (form.id === 'settingsForm') {
      const attentionThreshold = Number(values.attentionThreshold);
      const dropThreshold = Number(values.dropThreshold);
      if (!Number.isFinite(attentionThreshold) || attentionThreshold < 0 || attentionThreshold > 100 || !Number.isFinite(dropThreshold) || dropThreshold < 0 || dropThreshold > 100) {
        window.alert('Enter threshold values from 0 to 100.');
        return;
      }
      this.workspaceState.school = Object.assign({}, this.workspaceState.school || DEFAULT_DEMO_DATA.school, {
        name: values.schoolName.trim(),
        location: values.schoolLocation.trim(),
        attentionIndexThreshold: attentionThreshold,
        dropAlertThreshold: dropThreshold
      });
      EduDataStore.save(this.workspaceState);
      this.syncSchoolIdentity();
      this.syncWarningBadge();
      this.renderSettings(document.getElementById('view-settings'));
      this.showWorkspaceToast('Workspace settings saved.');
      return;
    }
    if (form.id === 'reportGenerateForm') {
      const analysis = this.analyseLearner(values.learnerId);
      if (!analysis) return;
      if (!analysis.records.length) { this.showWorkspaceToast('No performance records found for this learner.'); return; }
      const report = { id:'report-' + Date.now() + '-' + Math.random().toString(36).slice(2,8), learnerId:values.learnerId,
        summary:analysis.summary, strengths:analysis.strengths.map(function(item) { return '• ' + item; }).join('\n'),
        support:analysis.support.map(function(item) { return '• ' + item; }).join('\n'),
        recommendations:analysis.recommendations.map(function(item) { return '• ' + item; }).join('\n'),
        teacherComment:'', evidenceRecordIds:analysis.records.map(function(item) { return item.id; }), evidenceCount:analysis.records.length,
        evidenceSnapshot:{ areas:analysis.areas, attendance:analysis.attendance, participation:analysis.participation, overall:analysis.overall, scoredCount:analysis.scoredCount,
          records:analysis.records.map(function(record) { return { id:record.id, date:record.date || '', learningArea:record.learningArea || '', assessmentTitle:record.assessmentTitle || '', score:record.score, maxScore:record.maxScore, percentage:record.calculatedPercentage, attendance:record.attendance || 'Not recorded', participation:record.participation || '', observation:record.observation || '' }; }) },
        status:'draft', createdAt:new Date().toISOString(), updatedAt:new Date().toISOString() };
      this.workspaceState.learnerReports.push(report);
      EduDataStore.save(this.workspaceState);
      this.renderLearnerReports(document.getElementById('view-subjects'), values.learnerId);
      this.showWorkspaceToast('Private report draft generated.');
      return;
    }
    if (form.id === 'reportSaveForm') {
      const report = this.workspaceState.learnerReports.find((item) => item.id === form.dataset.reportId);
      if (!report) return;
      if (report.status === 'released') {
        window.alert('This report has already been marked as released. Keep its released version unchanged; generate a new report draft if updated evidence needs review.');
        return;
      }
      const summary = String(values.summary || '').trim();
      const strengths = String(values.strengths || '').trim();
      const support = String(values.support || '').trim();
      const recommendations = String(values.recommendations || '').trim();
      if (!summary || !strengths || !support || !recommendations) {
        window.alert('Complete the performance summary, strengths, areas needing attention and recommended next steps.');
        return;
      }
      report.summary = summary; report.strengths = strengths; report.support = support;
      report.recommendations = recommendations; report.teacherComment = String(values.teacherComment || '').trim();
      report.updatedAt = new Date().toISOString();
      EduDataStore.save(this.workspaceState);
      this.renderLearnerReports(document.getElementById('view-subjects'), report.learnerId);
      this.showWorkspaceToast('Teacher draft saved. It remains private.');
      return;
    }
    if (form.id === 'learnerCreateForm') {
      const fullName = String(values.fullName || '').trim();
      const admissionNo = String(values.admissionNo || '').trim();
      const grade = Number(values.grade);
      const editingId = form.dataset.editId || '';
      if (!fullName || !admissionNo) {
        window.alert('Enter the learner’s full name and admission / learner number.');
        return;
      }
      if (!Number.isInteger(grade) || grade < 1 || grade > 9) {
        window.alert('Select a valid grade from Grade 1 to Grade 9.');
        return;
      }
      if (this.workspaceState.learners.some((learner) =>
        learner.id !== editingId &&
        String(learner.admissionNo || '').trim().toLowerCase() === admissionNo.toLowerCase()
      )) {
        window.alert('That admission / learner number is already registered.');
        return;
      }
      const profile = { fullName, admissionNo, grade, stream: String(values.stream || '').trim() };
      if (editingId) {
        const learner = this.workspaceState.learners.find((item) => item.id === editingId);
        if (!learner) { this.showWorkspaceToast('Learner profile could not be found.'); return; }
        Object.assign(learner, profile, { updatedAt: new Date().toISOString() });
        this.editingLearnerId = null;
      } else {
        this.workspaceState.learners.push(Object.assign({ id: 'learner-' + Date.now() + '-' + Math.random().toString(36).slice(2,8), createdAt: new Date().toISOString() }, profile));
      }
      EduDataStore.save(this.workspaceState);
      this.syncWarningBadge();
      this.renderLearnerDirectory(document.getElementById('view-learners'));
      this.renderPerformanceEntry(document.getElementById('view-assessments'));
      this.renderParentReleaseWorkspace(document.getElementById('view-parent-release'));
      this.showWorkspaceToast(editingId ? 'Learner profile updated.' : 'Learner profile saved.');
      return;
    }
    const score = Number(values.score), maxScore = Number(values.maxScore);
    const year = Number(values.year);
    const learnerExists = this.workspaceState.learners.some((learner) => learner.id === values.learnerId);
    const learningArea = String(values.learningArea || '').trim();
    const assessmentTitle = String(values.assessmentTitle || '').trim();
    const editId = form.dataset.editId || '';
    const existing = editId ? this.workspaceState.performanceRecords.find((item) => item.id === editId) : null;
    if (editId && !existing) { this.showWorkspaceToast('Performance record could not be found.'); return; }
    if (!learnerExists) { window.alert('Select a learner who is registered in this workspace.'); return; }
    if (!learningArea || !assessmentTitle || !values.assessmentType || !values.term || !values.date) {
      window.alert('Complete the learner, learning area, assessment title, assessment type, term and date fields.');
      return;
    }
    if (!Number.isInteger(year) || year < 2020 || year > 2100) {
      window.alert('Enter a valid academic year between 2020 and 2100.');
      return;
    }
    if (!Number.isFinite(score) || !Number.isFinite(maxScore) || maxScore <= 0 || score < 0 || score > maxScore) {
      window.alert('Enter a valid score. The score achieved cannot be greater than the maximum score.');
      return;
    }
    const recordData = { learnerId:values.learnerId, learningArea, assessmentTitle, assessmentType:values.assessmentType, year, term:values.term, date:values.date, score, maxScore, percentage:Number(((score / maxScore) * 100).toFixed(2)), attendance:values.attendance || 'Not recorded', participation:values.participation || '', observation:String(values.observation || '').trim(), updatedAt:new Date().toISOString() };
    if (existing) { Object.assign(existing, recordData); this.editingPerformanceId = null; }
    else this.workspaceState.performanceRecords.push(Object.assign({ id:'performance-' + Date.now() + '-' + Math.random().toString(36).slice(2,8), createdAt:new Date().toISOString() }, recordData));
    EduDataStore.save(this.workspaceState); this.syncWarningBadge();
    this.renderPerformanceEntry(document.getElementById('view-assessments'));
    this.renderLearnerDirectory(document.getElementById('view-learners'));
    this.renderParentReleaseWorkspace(document.getElementById('view-parent-release'));
    this.showWorkspaceToast(existing ? 'Performance record updated.' : 'Performance record saved.');
  },

  bindEvents() {
    // Route links across sidebar and body
    document.addEventListener('submit', (event) => this.handleWorkspaceSubmit(event));
    // File uploads, workspace restoration and learner directory filters
    document.addEventListener('change', (event) => {
      if (event.target.id === 'performanceImportFile') {
        this.readImportFile(event.target.files?.[0]);
      }
      if (event.target.id === 'stateRestoreFile') {
        this.restoreWorkspaceBackup(event.target.files?.[0]);
      }
      if (event.target.id === 'learnerGradeFilter') {
        this.filterLearnerDirectory();
      }
      if (event.target.matches('#performanceCreateForm [name="learnerId"]')) {
        this.updatePerformanceLearningAreaOptions(event.target.value);
      }
      if (event.target.matches('#teacherAssignmentForm [name="grade"]')) {
        this.updateTeacherAssignmentAreaOptions(event.target.value);
      }
    });

    document.addEventListener('input', (event) => {
      if (event.target.id === 'learnerSearchInput') {
        this.filterLearnerDirectory();
      }
    });
    document.addEventListener('click', (e) => {
      const removeTeacherAssignment = e.target.closest('[data-delete-teacher-assignment]');
      if (removeTeacherAssignment) {
        const assignmentId = removeTeacherAssignment.getAttribute('data-delete-teacher-assignment');
        if (!window.confirm('Remove this teacher assignment from the browser workspace?')) return;
        this.workspaceState.teacherAssignments = (this.workspaceState.teacherAssignments || []).filter((item) => item.id !== assignmentId);
        EduDataStore.save(this.workspaceState);
        this.renderTeacherAssignments(document.getElementById('view-teacher-assignments'));
        this.showWorkspaceToast('Teacher assignment removed.');
        return;
      }
      if (e.target.closest('[data-add-demo-learners]')) {
        this.addDemoLearners();
        return;
      }
      if (e.target.closest('[data-add-demo-evidence]')) {
        this.addDemoEvidence();
        return;
      }
      const cancelLearnerEdit = e.target.closest('[data-cancel-learner-edit]');
      if (cancelLearnerEdit) {
        this.editingLearnerId = null;
        this.renderLearnerDirectory(document.getElementById('view-learners'));
        return;
      }
      const editLearnerTrigger = e.target.closest('[data-edit-learner]');
      if (editLearnerTrigger) {
        this.editingLearnerId = editLearnerTrigger.getAttribute('data-edit-learner');
        this.renderLearnerDirectory(document.getElementById('view-learners'));
        document.getElementById('learnerCreateForm')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }
      const deleteLearnerTrigger = e.target.closest('[data-delete-learner]');
      if (deleteLearnerTrigger) {
        const learnerId = deleteLearnerTrigger.getAttribute('data-delete-learner');
        const learner = this.workspaceState.learners.find((item) => item.id === learnerId);
        if (!learner) return;
        const recordCount = this.workspaceState.performanceRecords.filter((item) => item.learnerId === learnerId).length;
        const learnerReports = this.workspaceState.learnerReports.filter((item) => item.learnerId === learnerId);
        const releasedCount = learnerReports.filter((item) => item.status === 'released').length;
        const draftCount = learnerReports.length - releasedCount;
        if (releasedCount) {
          window.alert('This learner has ' + releasedCount + ' report(s) already marked as released. Keep the learner profile so that the released report history remains linked and traceable. Revoke or resolve those reports through Parent Release before considering deletion.');
          return;
        }
        if (!window.confirm('Delete ' + learner.fullName + '? This will permanently remove ' + recordCount + ' performance record(s) and ' + draftCount + ' unreleased report draft(s) from this browser workspace. This cannot be undone.')) return;
        this.workspaceState.learners = this.workspaceState.learners.filter((item) => item.id !== learnerId);
        this.workspaceState.performanceRecords = this.workspaceState.performanceRecords.filter((item) => item.learnerId !== learnerId);
        this.workspaceState.learnerReports = this.workspaceState.learnerReports.filter((item) => item.learnerId !== learnerId);
        this.editingLearnerId = null;
        EduDataStore.save(this.workspaceState);
        this.syncWarningBadge();
        this.renderLearnerDirectory(document.getElementById('view-learners'));
        this.renderPerformanceEntry(document.getElementById('view-assessments'));
        this.renderParentReleaseWorkspace(document.getElementById('view-parent-release'));
        this.renderReportsWorkspace(document.getElementById('view-reports'));
        this.showWorkspaceToast('Learner and linked browser records deleted.');
        return;
      }
      const cancelPerformanceEdit = e.target.closest('[data-cancel-performance-edit]');
      if (cancelPerformanceEdit) {
        this.editingPerformanceId = null;
        this.renderPerformanceEntry(document.getElementById('view-assessments'));
        return;
      }
      const editPerformanceTrigger = e.target.closest('[data-edit-performance]');
      if (editPerformanceTrigger) {
        this.editingPerformanceId = editPerformanceTrigger.getAttribute('data-edit-performance');
        this.renderPerformanceEntry(document.getElementById('view-assessments'));
        document.getElementById('performanceCreateForm')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }
      const deletePerformanceTrigger = e.target.closest('[data-delete-performance]');
      if (deletePerformanceTrigger) {
        const recordId = deletePerformanceTrigger.getAttribute('data-delete-performance');
        const record = this.workspaceState.performanceRecords.find((item) => item.id === recordId);
        if (!record) return;
        if (!window.confirm('Delete this performance record? Any saved report drafts remain as historical snapshots and will not be rewritten.')) return;
        this.workspaceState.performanceRecords = this.workspaceState.performanceRecords.filter((item) => item.id !== recordId);
        this.editingPerformanceId = null;
        EduDataStore.save(this.workspaceState);
        this.syncWarningBadge();
        this.renderPerformanceEntry(document.getElementById('view-assessments'));
        this.renderLearnerDirectory(document.getElementById('view-learners'));
        this.showWorkspaceToast('Performance record deleted.');
        return;
      }
      const addEvidenceTrigger = e.target.closest('[data-add-evidence]');
      if (addEvidenceTrigger) {
        const learnerId = addEvidenceTrigger.getAttribute('data-add-evidence');
        const learner = this.workspaceState.learners.find((item) => item.id === learnerId);
        if (!learner) return;
        this.navigate('assessments', true);
        this.renderPerformanceEntry(document.getElementById('view-assessments'), learnerId);
        requestAnimationFrame(() => {
          const form = document.getElementById('performanceCreateForm');
          if (form) form.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
        return;
      }
      const releaseTrigger = e.target.closest('[data-release-report]');
      if (releaseTrigger) {
        const reportId = releaseTrigger.getAttribute('data-release-report');
        const report = this.workspaceState.learnerReports.find((item) => item.id === reportId);
        if (!report) return;
        if (report.status === 'released') { this.showWorkspaceToast('This report is already marked as released.'); return; }
        const staffName = window.prompt('Enter the authorised teacher’s full name to record this release:');
        if (!staffName || !staffName.trim()) { this.showWorkspaceToast('Release cancelled. A staff name is required.'); return; }
        const learner = this.workspaceState.learners.find((item) => item.id === report.learnerId);
        if (!learner) { this.showWorkspaceToast('Cannot release: the linked learner profile could not be found.'); return; }
        const requiredSections = [report.summary, report.strengths, report.support, report.recommendations];
        if (!Number(report.evidenceCount) || !Array.isArray(report.evidenceSnapshot?.records) || !report.evidenceSnapshot.records.length || requiredSections.some((value) => !String(value || '').trim())) {
          this.showWorkspaceToast('Cannot release an incomplete report. Check its evidence, summary, strengths, support areas and recommendations first.');
          return;
        }
        if (!window.confirm('Confirm that you have reviewed this report and are authorised to release ' + learner.fullName + '’s report to their parent or guardian?')) return;
        const releasedAt = new Date().toISOString();
        if (!Array.isArray(report.releaseHistory)) report.releaseHistory = [];
        report.releaseHistory.push({ action: 'released', staffName: staffName.trim(), at: releasedAt });
        report.status = 'released';
        report.releasedBy = staffName.trim();
        report.releasedAt = releasedAt;
        report.updatedAt = releasedAt;
        EduDataStore.save(this.workspaceState);
        this.renderParentReleaseWorkspace(document.getElementById('view-parent-release'));
        this.showWorkspaceToast('Teacher release decision recorded in this browser.');
        return;
      }
      const revokeTrigger = e.target.closest('[data-revoke-release]');
      if (revokeTrigger) {
        const reportId = revokeTrigger.getAttribute('data-revoke-release');
        const report = this.workspaceState.learnerReports.find((item) => item.id === reportId);
        if (!report || report.status !== 'released') return;
        if (!window.confirm('Revoke this local release record? The report will return to the awaiting-release queue. The action will be added to its local history.')) return;
        const revokedAt = new Date().toISOString();
        if (!Array.isArray(report.releaseHistory)) report.releaseHistory = [];
        report.releaseHistory.push({ action: 'revoked', staffName: report.releasedBy || 'Recorded teacher', at: revokedAt });
        report.status = 'draft';
        report.lastReleasedBy = report.releasedBy || '';
        report.lastReleasedAt = report.releasedAt || '';
        report.releasedBy = '';
        report.releasedAt = '';
        report.updatedAt = revokedAt;
        EduDataStore.save(this.workspaceState);
        this.renderParentReleaseWorkspace(document.getElementById('view-parent-release'));
        this.showWorkspaceToast('Release record revoked. The report is no longer marked as released.');
        return;
      }
      if (e.target.closest('[data-delete-report]')) {
        const reportId = e.target.closest('[data-delete-report]').getAttribute('data-delete-report');
        const report = this.workspaceState.learnerReports.find((item) => item.id === reportId);
        if (!report) return;
        if (report.status === 'released') {
          this.showWorkspaceToast('Released report history is protected and cannot be deleted here.');
          return;
        }
        if (window.confirm('Delete this private report draft?')) {
          this.workspaceState.learnerReports = this.workspaceState.learnerReports.filter((item) => item.id !== reportId);
          EduDataStore.save(this.workspaceState);
          this.renderReportsWorkspace(document.getElementById('view-reports'));
          this.renderParentReleaseWorkspace(document.getElementById('view-parent-release'));
          this.showWorkspaceToast('Private report draft deleted.');
        }
        return;
      }
      if (e.target.closest('[data-print-report]')) {
        this.printReport(e.target.closest('[data-print-report]').getAttribute('data-print-report'));
        return;
      }
      if (e.target.closest('[data-export-state]')) {
        this.exportWorkspaceBackup();
        return;
      }
      if (e.target.closest('[data-reset-workspace]')) {
        if (window.confirm('Reset all browser learners, evidence and reports to the demo dataset?')) {
          this.workspaceState = EduDataStore.reset();
          this.ensureWorkspaceCollections();
          this.renderFoundationViews();
          this.navigate('overview', true);
          this.showWorkspaceToast('Browser workspace reset to demo data.');
        }
        return;
      }
      if (e.target.closest('[data-download-import-template]')) { this.downloadImportTemplate(); return; }
      if (e.target.closest('[data-clear-import-preview]')) { this.pendingImportPreview=null; this.renderImportWorkspace(document.getElementById('view-import-marks')); return; }
      if (e.target.closest('[data-confirm-import]')) { this.confirmImport(); return; }
      const editReportTrigger = e.target.closest('[data-edit-report]');
      if (editReportTrigger) {
        const reportId = editReportTrigger.getAttribute('data-edit-report');
        const report = this.workspaceState.learnerReports.find((item) => item.id === reportId);
        if (!report) return;
        if (window.location.hash !== '#subjects') {
          this.navigate('subjects', true);
          this.renderLearnerReports(document.getElementById('view-subjects'), report.learnerId);
        }
        requestAnimationFrame(() => {
          this.renderReportEditor(reportId);
          const host = document.getElementById('reportEditorHost');
          if (host) host.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
        return;
      }
      const routeTrigger = e.target.closest('[data-route]');
      if (routeTrigger) {
        e.preventDefault();
        const targetRoute = routeTrigger.getAttribute('data-route');
        this.navigate(targetRoute, true);
        this.closeMobileSidebar();
      }
    });

    // Desktop sidebar collapse
    const collapseBtn = document.getElementById('sidebarCollapseBtn');
    if (collapseBtn) {
      collapseBtn.addEventListener('click', () => {
        this.appShell.classList.toggle('sidebar-collapsed');
        const isCollapsed = this.appShell.classList.contains('sidebar-collapsed');
        collapseBtn.innerHTML = isCollapsed
          ? '<i data-lucide="panel-left-open"></i>'
          : '<i data-lucide="panel-left-close"></i>';
        if (window.lucide) window.lucide.createIcons();
      });
    }

    // Mobile sidebar open/close
    const mobileBtn = document.getElementById('mobileMenuBtn');
    const backdrop = document.getElementById('sidebarBackdrop');
    if (mobileBtn) {
      mobileBtn.addEventListener('click', () => {
        this.appShell.classList.add('mobile-nav-open');
      });
    }
    if (backdrop) {
      backdrop.addEventListener('click', () => this.closeMobileSidebar());
    }

    // Browser back/forward
    window.addEventListener('hashchange', () => {
      const hashRoute = window.location.hash.replace('#', '') || 'overview';
      this.navigate(hashRoute, false);
    });
  },

  closeMobileSidebar() {
    this.appShell.classList.remove('mobile-nav-open');
  },

  navigate(route, pushHash = true) {
    const targetSection = document.getElementById(`view-${route}`) ? route : 'overview';
    this.syncWarningBadge();

    document.querySelectorAll('.view-section').forEach((sec) => {
      sec.classList.toggle('active', sec.id === `view-${targetSection}`);
    });

    this.navItems.forEach((item) => {
      item.classList.toggle('active', item.getAttribute('data-route') === targetSection);
    });

    const activeSection = document.getElementById(`view-${targetSection}`);
    if (activeSection && this.pageTitleEl) {
      this.pageTitleEl.textContent = activeSection.getAttribute('data-title') || 'Overview';
    }

    if (pushHash && window.location.hash !== `#${targetSection}`) {
      window.location.hash = targetSection;
    }

    // Re-render data-driven views whenever they are opened so they reflect the
    // latest learner evidence and report drafts saved during this session.
    if (activeSection) {
      switch (targetSection) {
        case 'learners': this.renderLearnerDirectory(activeSection); break;
        case 'assessments': this.renderPerformanceEntry(activeSection); break;
        case 'classes': this.renderClasses(activeSection); break;
        case 'curriculum': this.renderCurriculum(activeSection); break;
        case 'teacher-assignments': this.renderTeacherAssignments(activeSection); break;
        case 'analytics': this.renderAnalytics(activeSection); break;
        case 'early-warnings': this.renderEarlyWarnings(activeSection); break;
        case 'subjects': this.renderLearnerReports(activeSection); break;
        case 'reports': this.renderReportsWorkspace(activeSection); break;
        case 'parent-release': this.renderParentReleaseWorkspace(activeSection); break;
        case 'settings': this.renderSettings(activeSection); break;
        case 'import-marks': this.renderImportWorkspace(activeSection); break;
      }
    }

    if (window.lucide) {
      window.lucide.createIcons();
    }

    if (typeof this.onRouteChange === 'function') {
      this.onRouteChange(targetSection);
    }
  }
};
