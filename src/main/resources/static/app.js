const BASE_URL = 'http://localhost:8080/api';
let currentJobId = null;
let authToken = null;
let currentUserRole = null;

// DOM Elements
const jobTitleInput = document.getElementById('job-title');
const jobDescInput = document.getElementById('job-desc');
const btnSaveJob = document.getElementById('btn-save-job');
const jobStatus = document.getElementById('job-status');

const resumeSection = document.getElementById('resume-section');
const resultsSection = document.getElementById('results-section');
const currentJobBadge = document.getElementById('current-job-badge');

const fileInput = document.getElementById('resume-file');
const fileMsg = document.querySelector('.file-msg');
const fileDropArea = document.getElementById('file-drop-area');
const btnUploadResume = document.getElementById('btn-upload-resume');
const resumeStatus = document.getElementById('resume-status');
const processingLoader = document.getElementById('processing-loader');

const candidatesList = document.getElementById('candidates-list');
const btnRefreshCandidates = document.getElementById('btn-refresh-candidates');

// Tabs & Improvement Elements
const tabRecruiter = document.getElementById('tab-recruiter');
const tabSeeker = document.getElementById('tab-seeker');
const recruiterView = document.getElementById('recruiter-view');
const seekerView = document.getElementById('seeker-view');

const btnImproveResume = document.getElementById('btn-improve-resume');
const improveFileDropArea = document.getElementById('improve-file-drop-area');
const improveFileInput = document.getElementById('improve-resume-file');
const improveFileMsg = document.getElementById('improve-file-msg');
const improveJobDescInput = document.getElementById('improve-job-desc');
const improveStatus = document.getElementById('improve-status');
const improveLoader = document.getElementById('improve-loader');
const improvementResults = document.getElementById('improvement-results');
const btnExportPlan = document.getElementById('btn-export-plan');

// Auth Elements
const authModal = document.getElementById('auth-modal');
const mainApp = document.getElementById('main-app');
const tabLogin = document.getElementById('tab-login');
const tabRegister = document.getElementById('tab-register');
const authUsernameInput = document.getElementById('auth-username');
const authPasswordInput = document.getElementById('auth-password');
const btnAuthSubmit = document.getElementById('btn-auth-submit');
const authStatus = document.getElementById('auth-status');
const registerRoleGroup = document.getElementById('register-role-group');
const authRoleSelect = document.getElementById('auth-role');
const btnLogout = document.getElementById('btn-logout');

let isLoginMode = true;

// Event Listeners
btnSaveJob.addEventListener('click', saveJobDescription);
btnUploadResume.addEventListener('click', uploadResume);
btnRefreshCandidates.addEventListener('click', loadRankedCandidates);
btnLogout.addEventListener('click', logout);

// Drag & Drop File Handle for Recruiter
fileInput.addEventListener('change', handleFileSelect);
fileDropArea.addEventListener('dragover', (e) => {
    e.preventDefault();
    fileDropArea.classList.add('dragover');
});
fileDropArea.addEventListener('dragleave', () => {
    fileDropArea.classList.remove('dragover');
});
fileDropArea.addEventListener('drop', (e) => {
    e.preventDefault();
    fileDropArea.classList.remove('dragover');
    if (e.dataTransfer.files.length) {
        fileInput.files = e.dataTransfer.files;
        handleFileSelect();
    }
});

// Drag & Drop File Handle for Job Seeker Improvement
improveFileInput.addEventListener('change', handleImproveFileSelect);
improveFileDropArea.addEventListener('dragover', (e) => {
    e.preventDefault();
    improveFileDropArea.classList.add('dragover');
});
improveFileDropArea.addEventListener('dragleave', () => {
    improveFileDropArea.classList.remove('dragover');
});
improveFileDropArea.addEventListener('drop', (e) => {
    e.preventDefault();
    improveFileDropArea.classList.remove('dragover');
    if (e.dataTransfer.files.length) {
        improveFileInput.files = e.dataTransfer.files;
        handleImproveFileSelect();
    }
});

// Tab Switching Logic
tabRecruiter.addEventListener('click', () => {
    tabRecruiter.classList.add('active');
    tabSeeker.classList.remove('active');
    recruiterView.classList.remove('hidden');
    seekerView.classList.add('hidden');
    recruiterView.style.display = 'grid';
    seekerView.style.display = 'none';
});

tabSeeker.addEventListener('click', () => {
    tabSeeker.classList.add('active');
    tabRecruiter.classList.remove('active');
    seekerView.classList.remove('hidden');
    recruiterView.classList.add('hidden');
    seekerView.style.display = 'block';
    recruiterView.style.display = 'none';
});

btnImproveResume.addEventListener('click', generateImprovements);
btnExportPlan.addEventListener('click', exportImprovementPlan);

// --- AUTH FRAMEWORK ---
tabLogin.addEventListener('click', () => {
    isLoginMode = true;
    tabLogin.classList.add('active');
    tabRegister.classList.remove('active');
    registerRoleGroup.classList.add('hidden');
    btnAuthSubmit.textContent = 'Login';
    authStatus.classList.add('hidden');
});

tabRegister.addEventListener('click', () => {
    isLoginMode = false;
    tabRegister.classList.add('active');
    tabLogin.classList.remove('active');
    registerRoleGroup.classList.remove('hidden');
    btnAuthSubmit.textContent = 'Register';
    authStatus.classList.add('hidden');
});

btnAuthSubmit.addEventListener('click', async () => {
    const username = authUsernameInput.value.trim();
    const password = authPasswordInput.value.trim();

    if (!username || !password) {
        showStatus(authStatus, "Username and password are required.", "error");
        return;
    }

    try {
        btnAuthSubmit.disabled = true;
        const endpoint = isLoginMode ? '/auth/login' : '/auth/register';

        const payload = { username, password };
        if (!isLoginMode) {
            payload.role = authRoleSelect.value;
        }

        const res = await fetch(`${BASE_URL}${endpoint}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        const data = await res.json();

        if (!res.ok) {
            throw new Error(data.message || "Authentication failed");
        }

        if (isLoginMode) {
            authToken = data.token;
            currentUserRole = data.role;

            // Hide modal, show app
            authModal.classList.add('hidden');
            mainApp.classList.remove('hidden');

            // Adjust UI based on Role
            if (currentUserRole === 'RECRUITER') {
                tabRecruiter.click();
                tabSeeker.style.display = 'none'; // Recruiters don't need seeker portal
            } else {
                tabSeeker.click();
                tabRecruiter.style.display = 'none'; // Seekers don't need recruiter portal
            }
        } else {
            showStatus(authStatus, "Registration successful! Please login.", "success");
            tabLogin.click(); // switch to login mode automatically
        }

    } catch (err) {
        showStatus(authStatus, err.message, "error");
    } finally {
        btnAuthSubmit.disabled = false;
    }
});

function logout() {
    authToken = null;
    currentUserRole = null;
    currentJobId = null;

    // Clear lists and forms
    authUsernameInput.value = '';
    authPasswordInput.value = '';
    candidatesList.innerHTML = '<div class="empty-state">No candidates uploaded yet.</div>';

    mainApp.classList.add('hidden');
    authModal.classList.remove('hidden');
}

// Custom Fetch Wrapper to automatically attach JWT and handle 401s
async function authFetch(url, options = {}) {
    if (!options.headers) options.headers = {};
    if (authToken) {
        options.headers['Authorization'] = `Bearer ${authToken}`;
    }

    const res = await fetch(url, options);

    if (res.status === 401 || res.status === 403) {
        logout();
        alert("Session expired or unauthorized. Please log in again.");
        throw new Error("Unauthorized access");
    }

    return res;
}


function handleFileSelect() {
    if (fileInput.files.length > 0) {
        fileMsg.textContent = `${fileInput.files.length} file(s) selected`;
        btnUploadResume.disabled = false;
    } else {
        fileMsg.textContent = 'Drag & Drop PDFs or Click to Browse';
        btnUploadResume.disabled = true;
    }
}

function handleImproveFileSelect() {
    if (improveFileInput.files.length > 0) {
        improveFileMsg.textContent = improveFileInput.files[0].name;
        btnImproveResume.disabled = false;
    } else {
        improveFileMsg.textContent = 'Drag & Drop Your Resume PDF';
        btnImproveResume.disabled = true;
    }
}

async function saveJobDescription() {
    const title = jobTitleInput.value.trim();
    const desc = jobDescInput.value.trim();

    if (!title || !desc) {
        showStatus(jobStatus, 'Please fill in both title and description.', 'error');
        return;
    }

    try {
        btnSaveJob.disabled = true;
        btnSaveJob.textContent = 'Saving...';

        const formData = new FormData();
        formData.append('title', title);
        formData.append('descriptionText', desc);

        const response = await authFetch(`${BASE_URL}/jobs`, {
            method: 'POST',
            body: formData
        });

        if (!response.ok) throw new Error('Failed to save job description');

        const job = await response.json();
        currentJobId = job.id;

        showStatus(jobStatus, 'Job Description saved successfully!', 'success');

        // Unlock next sections
        resumeSection.classList.remove('disabled');
        resultsSection.classList.remove('disabled');
        currentJobBadge.textContent = `Active Job: ${job.title}`;

        loadRankedCandidates(); // empty list initially

    } catch (error) {
        showStatus(jobStatus, error.message, 'error');
    } finally {
        btnSaveJob.disabled = false;
        btnSaveJob.textContent = 'Save Job Description';
    }
}

async function uploadResume() {
    if (!currentJobId) return;

    const files = fileInput.files;

    if (files.length === 0) {
        showStatus(resumeStatus, 'Please select at least one file.', 'error');
        return;
    }

    try {
        btnUploadResume.disabled = true;
        document.getElementById('progress-container').classList.remove('hidden');
        resumeStatus.classList.add('hidden');

        const formData = new FormData();
        for (let i = 0; i < files.length; i++) {
            formData.append('resumes', files[i]);
        }

        const response = await authFetch(`${BASE_URL}/jobs/${currentJobId}/resumes`, {
            method: 'POST',
            body: formData
        });

        if (!response.ok) throw new Error('Failed to start bulk processing');

        // Start polling
        const progressInterval = setInterval(async () => {
            try {
                const progressRes = await authFetch(`${BASE_URL}/jobs/${currentJobId}/progress`);
                const progress = await progressRes.json();

                const fill = document.getElementById('progress-fill');
                const text = document.getElementById('progress-text');
                const current = document.getElementById('progress-current');

                if (progress.total > 0) {
                    const totalProcessed = progress.completed + progress.failed;
                    const percent = Math.round((totalProcessed) / progress.total * 100);
                    fill.style.width = `${percent}%`;
                    text.textContent = `Processing ${totalProcessed} / ${progress.total}`;

                    if (progress.processing) {
                        current.textContent = `Analyzing: ${progress.processing}`;
                    } else {
                        current.textContent = "";
                    }

                    loadRankedCandidates(); // refresh list in background

                    if (totalProcessed === progress.total && progress.total > 0 && !progress.processing) {
                        clearInterval(progressInterval);
                        showStatus(resumeStatus, `Successfully processed ${progress.completed} resumes. ${progress.failed} failed.`, 'success');
                        btnUploadResume.disabled = false;

                        setTimeout(() => {
                            document.getElementById('progress-container').classList.add('hidden');
                            fill.style.width = '0%';
                            fileInput.value = '';
                            handleFileSelect();
                        }, 4000);
                    }
                }
            } catch (err) {
                console.error("Error polling progress", err);
            }
        }, 3000);

    } catch (error) {
        showStatus(resumeStatus, error.message, 'error');
        btnUploadResume.disabled = false;
        document.getElementById('progress-container').classList.add('hidden');
    }
}

async function loadRankedCandidates() {
    if (!currentJobId) return;

    try {
        btnRefreshCandidates.textContent = 'Refreshing...';
        const response = await authFetch(`${BASE_URL}/jobs/${currentJobId}/candidates`);
        if (!response.ok) throw new Error('Failed to fetch candidates');

        const candidates = await response.json();

        if (candidates.length === 0) {
            candidatesList.innerHTML = '<div class="empty-state">No candidates uploaded yet.</div>';
            return;
        }

        candidatesList.innerHTML = '';
        candidates.forEach(cand => {
            const card = document.createElement('div');
            card.className = 'candidate-card-wrapper';

            let statusHtml = '';
            let actionBtnHtml = '';

            if (cand.status === 'PROCESSING' || cand.status === 'PENDING') {
                statusHtml = `<div class="status-badge processing"><div class="spinner-small"></div> Processing</div>`;
            } else if (cand.status === 'FAILED') {
                statusHtml = `<div class="status-badge failed">❌ Failed</div>`;
            } else {
                const scoreFormatted = Number(cand.matchScore).toFixed(1);
                statusHtml = `
                    <div class="score-badge">
                        <span class="score">${scoreFormatted}</span>
                        <span class="label">Match</span>
                    </div>
                `;
                actionBtnHtml = `<button class="btn btn-secondary btn-sm btn-generate-questions" data-id="${cand.id}">Generate Questions</button>`;
            }

            card.innerHTML = `
                <div class="candidate-card">
                    <div class="candidate-info">
                        <h3>${cand.name}</h3>
                        <p>${cand.email}</p>
                        <div class="gaps">
                            <strong>Skill Gaps:</strong> ${cand.keySkillGaps || 'None identified'}
                        </div>
                        <div style="margin-top: 1rem;">
                            ${actionBtnHtml}
                        </div>
                    </div>
                    ${statusHtml}
                </div>
                <!-- Questions Drawer -->
                <div class="questions-drawer hidden" id="questions-drawer-${cand.id}">
                    <div class="drawer-header">
                        <h4>Tailored Interview Questions</h4>
                        <div>
                            <button class="btn btn-secondary btn-sm" onclick="copyQuestions(${cand.id})">Copy All</button>
                            <button class="btn btn-primary btn-sm" onclick="exportQuestions(${cand.id}, '${cand.name.replace(/'/g, "\\'")}')">Export PDF</button>
                        </div>
                    </div>
                    <div class="drawer-content" id="questions-content-${cand.id}"></div>
                </div>
            `;
            candidatesList.appendChild(card);
        });

        // Attach listeners to active generate buttons
        document.querySelectorAll('.btn-generate-questions').forEach(btn => {
            btn.addEventListener('click', (e) => generateQuestionsForCandidate(e.target));
        });

    } catch (error) {
        console.error('Error fetching candidates:', error);
    } finally {
        btnRefreshCandidates.textContent = 'Refresh List';
    }
}

// --- FEATURE 2: RESUME IMPROVEMENT LOGIC ---

async function generateImprovements() {
    const jobDesc = improveJobDescInput.value.trim();
    const file = improveFileInput.files[0];

    if (!jobDesc || !file) {
        showStatus(improveStatus, 'Please provide both a Target Job Description and a Resume PDF.', 'error');
        return;
    }

    try {
        btnImproveResume.disabled = true;
        improveLoader.classList.remove('hidden');
        improveStatus.classList.add('hidden');
        improvementResults.classList.add('hidden');

        const formData = new FormData();
        formData.append('jobDescriptionText', jobDesc);
        formData.append('resume', file);

        const response = await authFetch(`${BASE_URL}/improve`, {
            method: 'POST',
            body: formData
        });

        if (!response.ok) throw new Error('Failed to generate improvement plan. AI Service might be busy.');

        const result = await response.json();
        renderImprovementPlan(result);

        showStatus(improveStatus, 'Improvement plan generated successfully!', 'success');
        improvementResults.classList.remove('hidden');

    } catch (error) {
        showStatus(improveStatus, error.message, 'error');
    } finally {
        btnImproveResume.disabled = false;
        improveLoader.classList.add('hidden');
    }
}

let lastGeneratedPlan = null;

function renderImprovementPlan(data) {
    lastGeneratedPlan = data;

    // ATS Score
    const atsScoreDisplay = document.getElementById('ats-score-display');
    atsScoreDisplay.textContent = data.atsScore ? `${data.atsScore}%` : 'N/A';

    // General Flaws
    const flawsList = document.getElementById('general-flaws-list');
    flawsList.innerHTML = '';
    if (data.generalFlaws && data.generalFlaws.length > 0) {
        data.generalFlaws.forEach(flaw => {
            flawsList.innerHTML += `<li>${flaw}</li>`;
        });
    } else {
        flawsList.innerHTML = '<li style="background: rgba(16, 185, 129, 0.1); border-left-color: #10b981; color: #a7f3d0;">No major flaws detected!</li>';
    }

    // Line Fixes
    const lineFixesContainer = document.getElementById('line-fixes-container');
    lineFixesContainer.innerHTML = '';
    if (data.lineFixes && data.lineFixes.length > 0) {
        data.lineFixes.forEach(fix => {
            lineFixesContainer.innerHTML += `
                <div class="diff-pair">
                    <div class="diff-orig">- ${fix.original}</div>
                    <div class="diff-sugg">+ ${fix.suggested}</div>
                </div>
            `;
        });
    } else {
        lineFixesContainer.innerHTML = '<p class="muted-text">No specific line fixes suggested.</p>';
    }

    // Missing Skills
    const missingSkillsContainer = document.getElementById('missing-skills-container');
    missingSkillsContainer.innerHTML = '';
    if (data.missingSkills && data.missingSkills.length > 0) {
        data.missingSkills.forEach(skill => {
            missingSkillsContainer.innerHTML += `
                <div class="skill-item">
                    <span class="skill-pill">${skill.skill}</span>
                    <p class="skill-text">${skill.suggestion}</p>
                </div>
            `;
        });
    } else {
        missingSkillsContainer.innerHTML = '<p class="muted-text">Your skills align well with the description!</p>';
    }

    // Summary Rewrite
    const summaryContainer = document.getElementById('proposed-summary');
    if (data.summaryRewrite) {
        summaryContainer.innerHTML = data.summaryRewrite;
    } else {
        summaryContainer.innerHTML = '<p class="muted-text">No summary rewrite suggested.</p>';
    }
}

function exportImprovementPlan() {
    if (!lastGeneratedPlan) return;

    let textOut = "RESUME IMPROVEMENT PLAN\n========================\n\n";

    if (lastGeneratedPlan.atsScore) {
        textOut += `ATS SCORE: ${lastGeneratedPlan.atsScore}%\n------------------------\n\n`;
    }

    if (lastGeneratedPlan.generalFlaws && lastGeneratedPlan.generalFlaws.length > 0) {
        textOut += "GENERAL FLAWS:\n------------------------\n";
        lastGeneratedPlan.generalFlaws.forEach(f => textOut += `- ${f}\n`);
        textOut += "\n";
    }

    textOut += "LINE FIXES (Search & Replace):\n------------------------\n";
    if (lastGeneratedPlan.lineFixes) {
        lastGeneratedPlan.lineFixes.forEach(fix => {
            textOut += `REMOVE: ${fix.original}\nADD:    ${fix.suggested}\n\n`;
        });
    }

    textOut += "\nSKILLS TO ADD:\n------------------------\n";
    if (lastGeneratedPlan.missingSkills) {
        lastGeneratedPlan.missingSkills.forEach(skill => {
            textOut += `[${skill.skill}] - ${skill.suggestion}\n`;
        });
    }

    textOut += "\n\nSUMMARY REWRITE:\n------------------------\n";
    textOut += lastGeneratedPlan.summaryRewrite || "None suggested.";

    const blob = new Blob([textOut], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Resume_Improvement_Plan.txt';
    a.click();
    URL.revokeObjectURL(url);
}

// --- FEATURE 3: INTERVIEW QUESTIONS LOGIC ---

// Global store to keep downloaded questions for copy/export
const candidateQuestionsStore = {};

async function generateQuestionsForCandidate(btnElement) {
    const candidateId = btnElement.getAttribute('data-id');
    const originalText = btnElement.textContent;

    try {
        // UI Loading state
        btnElement.disabled = true;
        btnElement.innerHTML = `<div class="spinner-small" style="display:inline-block; margin-right: 5px;"></div> Generating...`;

        const response = await authFetch(`${BASE_URL}/candidates/${candidateId}/questions`, {
            method: 'POST'
        });

        if (!response.ok) throw new Error('Failed to generate questions');

        const questions = await response.json();
        candidateQuestionsStore[candidateId] = questions; // save for copy/export

        renderQuestionsDrawer(candidateId, questions);

    } catch (err) {
        console.error("Error generating questions:", err);
        alert("Failed to generate questions. Please try again.");
    } finally {
        btnElement.disabled = false;
        btnElement.textContent = originalText;
    }
}

function renderQuestionsDrawer(candidateId, questions) {
    const drawer = document.getElementById(`questions-drawer-${candidateId}`);
    const content = document.getElementById(`questions-content-${candidateId}`);

    // Group questions by category
    const grouped = questions.reduce((acc, q) => {
        if (!acc[q.category]) acc[q.category] = [];
        acc[q.category].push(q);
        return acc;
    }, {});

    let html = '';

    // Define category colors based on Plan specs
    const catColors = {
        'Technical': 'blue',
        'Behavioral': 'purple',
        'Gap Probing': 'amber'
    };

    for (const [category, qs] of Object.entries(grouped)) {
        const colorClass = catColors[category] || 'default';
        html += `
            <div class="question-category">
                <h5 class="cat-${colorClass}">${category} Questions</h5>
                <ul class="question-list">
        `;

        qs.forEach((q, idx) => {
            html += `
                <li>
                    <div class="q-text"><strong>${idx + 1}.</strong> ${q.question}</div>
                    <div class="q-rationale"><em>Why:</em> ${q.rationale}</div>
                </li>
            `;
        });

        html += `</ul></div>`;
    }

    content.innerHTML = html;
    drawer.classList.remove('hidden');
    drawer.classList.add('open');
}

function copyQuestions(candidateId) {
    const questions = candidateQuestionsStore[candidateId];
    if (!questions) return;

    let text = "Interview Questions\n===================\n\n";
    questions.forEach((q, i) => {
        text += `${i + 1}. [${q.category}] ${q.question}\n`;
        text += `   Rationale: ${q.rationale}\n\n`;
    });

    navigator.clipboard.writeText(text).then(() => {
        alert("Questions copied to clipboard!");
    });
}

function exportQuestions(candidateId, candidateName) {
    const questions = candidateQuestionsStore[candidateId];
    if (!questions) return;

    let textOut = `INTERVIEW SHEET: ${candidateName.toUpperCase()}\n====================================\n\n`;

    questions.forEach((q, i) => {
        textOut += `Q${i + 1} (${q.category})\n`;
        textOut += `${q.question}\n`;
        textOut += `Rationale: ${q.rationale}\n`;
        textOut += `\nNotes:\n____________________________________________________________________\n`;
        textOut += `____________________________________________________________________\n\n`;
    });

    const blob = new Blob([textOut], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Interview_${candidateName.replace(/\s+/g, '_')}.txt`; // Using txt as proxy for pdf export for simplicity in this demo
    a.click();
    URL.revokeObjectURL(url);
}

// --- UTILS ---

function showStatus(element, message, type) {
    element.textContent = message;
    element.className = `status-msg ${type}`;
    element.classList.remove('hidden');

    // Auto hide after 5 seconds if success
    if (type === 'success') {
        setTimeout(() => {
            element.classList.add('hidden');
        }, 5000);
    }
}
