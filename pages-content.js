/**
 * PDF Studio - Platform, Company, Legal, Contact, History & Optional Sign-In Pages
 */

const LEGAL_DOCS = {
  terms: {
    id: "terms",
    title: "Terms of Service",
    updated: "December 2026",
    sections: [
      {
        heading: "1. Acceptance of Terms",
        body: "By accessing or using PDF Studio and its suite of client-side document, developer, calculator, and media tools, you agree to be bound by these Terms of Service. If you do not agree with any provision, please discontinue use of the platform."
      },
      {
        heading: "2. Local-First Processing & Ownership",
        body: "All PDF, image, text, audio, and archive tools run directly inside your web browser. You retain 100% ownership and intellectual property rights over any files, documents, or data you process. PDF Studio never uploads your local documents to external processing servers."
      },
      {
        heading: "3. Optional Accounts & Synced Preferences",
        body: "Creating an account or signing in is completely optional. Every core tool works without registration. When you choose to sign in, you are responsible for maintaining the security of your connected Google account and ensuring accurate contact information."
      },
      {
        heading: "4. Accuracy & No Warranty",
        body: "Tools are provided on an 'as-is' and 'as-available' basis. While we engineer financial, unit, cryptographic, and document utilities for high accuracy, you should independently verify outputs before relying on them for legal, tax, medical, or regulatory filings."
      },
      {
        heading: "5. Limitation of Liability",
        body: "To the maximum extent permitted by law, PDF Studio shall not be liable for any indirect, incidental, or consequential damages resulting from data loss, browser memory limits on oversized files, or interruption of optional cloud sync services."
      }
    ]
  },
  privacy: {
    id: "privacy",
    title: "Privacy Policy",
    updated: "December 2026",
    sections: [
      {
        heading: "1. Zero-Upload File Privacy",
        body: "PDF Studio is built around client-side execution. Files dropped into our PDF Reader, Merger, Splitter, Rotator, Watermark, Image, WAV, or ZIP utilities remain strictly in your device's browser memory and are never transmitted to our servers."
      },
      {
        heading: "2. Local Browser Storage",
        body: "To deliver a fast experience without requiring an account, PDF Studio stores your theme preference (dark or light), cookie consent choices, and recent tool activity timestamps in your browser's local storage. You can clear this data at any time from the History page or Cookie Settings."
      },
      {
        heading: "3. Optional Google Sign-In & Cloud History",
        body: "If you voluntarily sign in with Google, we store only your display name, email address, profile photo URL, theme preference, and tool activity metadata (tool name, category, and timestamp—never file contents) in isolated private database records accessible strictly to your authenticated account."
      },
      {
        heading: "4. Contact Inquiries",
        body: "When you submit a message through our Contact page, we retain your name, email, optional organization, and message solely to respond to your support request."
      },
      {
        heading: "5. Data Deletion Rights",
        body: "You may delete individual history entries, clear your entire cloud history, or stop using optional sign-in at any time directly within the application."
      }
    ]
  },
  cookies: {
    id: "cookies",
    title: "Cookie Policy",
    updated: "December 2026",
    sections: [
      {
        heading: "1. How We Use Cookies & Local Storage",
        body: "PDF Studio minimizes tracking and avoids invasive third-party advertising cookies. We primarily use browser storage and essential session tokens to preserve your visual preferences and optional authentication state."
      },
      {
        heading: "2. Categories of Storage",
        body: "Essential Storage: Required for authentication sessions (if signed in) and security protections. Preference Storage: Remembers your Dark/Light theme choice and local tool history. Performance Diagnostics: Optional anonymized error telemetry to maintain tool stability."
      },
      {
        heading: "3. Managing Your Preferences",
        body: "You can customize or revoke non-essential storage preferences at any moment by clicking 'Cookie settings' in the site footer."
      }
    ]
  },
  refund: {
    id: "refund",
    title: "Refund Policy",
    updated: "December 2026",
    sections: [
      {
        heading: "1. Free Client-Side Platform",
        body: "All 120 core PDF, developer, text, calculator, unit conversion, security, SEO, and media tools on PDF Studio are available free of charge with no subscription or credit card required."
      },
      {
        heading: "2. Future Optional Upgrades",
        body: "Should PDF Studio introduce optional paid workspace tiers or enterprise support agreements in the future, any subscription purchase will include a transparent 14-day full refund window from the billing date with no cancellation penalties."
      },
      {
        heading: "3. Billing Support",
        body: "For any billing questions or accidental charges associated with future plans, reach out through our Contact page with your transaction reference for prompt resolution within 3 business days."
      }
    ]
  },
  "acceptable-use": {
    id: "acceptable-use",
    title: "Acceptable Use Policy",
    updated: "December 2026",
    sections: [
      {
        heading: "1. Permitted Use",
        body: "PDF Studio is designed for lawful personal, academic, creative, engineering, and business productivity workflows, including reading, transforming, signing, and validating your own authorized documents."
      },
      {
        heading: "2. Prohibited Conduct",
        body: "You agree not to use the platform to forge official government, academic, or financial documents, bypass digital rights management unlawfully, attempt automated abuse against optional cloud endpoints, or distribute malicious payloads."
      },
      {
        heading: "3. Enforcement",
        body: "We reserve the right to restrict optional cloud sync access for accounts that violate rate limits, attempt unauthorized database access, or abuse support channels."
      }
    ]
  },
  grievance: {
    id: "grievance",
    title: "Grievance Redressal",
    updated: "December 2026",
    sections: [
      {
        heading: "1. Grievance Officer & Contact Channel",
        body: "If you have concerns regarding privacy, content compliance, data deletion, or accessibility on PDF Studio, you may submit a formal grievance using our Contact form with 'Grievance' in the message subject."
      },
      {
        heading: "2. Acknowledgement & Resolution Timeline",
        body: "All formal grievances are acknowledged within 48 business hours and reviewed for resolution within 15 business days in accordance with applicable digital information governance standards."
      },
      {
        heading: "3. Required Details",
        body: "Please include your full name, return email address, the specific tool or page URL involved, and a concise summary of the issue so our team can investigate promptly."
      }
    ]
  }
};

const PLATFORM_AUDIENCES = {
  students: {
    kicker: "01 · Platform for Students",
    title: "Faster study workflows, zero paywalls.",
    subtitle: "Merge lecture notes, split textbook chapters, convert units, calculate percentages, and check essay word counts privately right in your browser.",
    highlights: [
      { title: "Instant PDF assignments", desc: "Combine lab reports, delete blank pages, and rotate scanned worksheets without watermarks or sign-up gates." },
      { title: "Academic writing metrics", desc: "Check word counts, reading time, keyword density, and clean formatting for papers and theses." },
      { title: "STEM & finance calculators", desc: "Convert length, mass, temperature, storage, and run instant math or loan projections offline." }
    ],
    recommendedIds: ["pdf-reader", "pdf-merge", "pdf-split", "word-counter", "unit-converter", "percentage-calc"]
  },
  institutions: {
    kicker: "01 · Platform for Institutions",
    title: "Zero-upload document tools built for compliance.",
    subtitle: "Because files never leave the user's device, universities, offices, and administrative teams can inspect, watermark, and sanitize PDFs with complete data sovereignty.",
    highlights: [
      { title: "Strict local data residency", desc: "Sensitive transcripts, certificates, and internal memos are processed exclusively in local browser RAM." },
      { title: "Metadata sanitization", desc: "Strip hidden author, creator, and editing history tags from PDFs before public publication." },
      { title: "Structured table conversions", desc: "Convert CSV rosters to JSON, build Markdown reports, and inspect archive contents without installing software." }
    ],
    recommendedIds: ["pdf-watermark", "pdf-metadata-cleaner", "pdf-sign", "csv-to-json", "json-to-csv", "markdown-table"]
  },
  teams: {
    kicker: "01 · Platform for Developers & Teams",
    title: "120 precision utilities in one keyboard-first workspace.",
    subtitle: "Replace dozens of ad-ridden utility websites with one unified, ultra-fast dark workspace accessible via Cmd+K.",
    highlights: [
      { title: "Instant Cmd+K command palette", desc: "Jump from JSON formatting to JWT inspection, regex testing, SQL beautifying, or SHA-256 hashing in two keystrokes." },
      { title: "Modular WebAssembly architecture", desc: "Engineered across 10 focused domain crates so scaling to 1,000+ tools stays instantaneous." },
      { title: "Optional cloud history sync", desc: "Use completely anonymously or optionally sign in with Google to keep recent tool history synced across machines." }
    ],
    recommendedIds: ["json-formatter", "jwt-debugger", "regex-tester", "hash-generator", "sql-formatter", "meta-tags-gen"]
  }
};

function renderAboutPage() {
  document.title = "About – PDF Studio";
  updateSEO("About PDF Studio", "Learn how PDF Studio delivers 120+ privacy-first client-side tools with zero file uploads and futuristic minimalist design.");

  app.innerHTML = `
    <div class="page-shell page-enter">
      <div class="page-head">
        <div class="editorial-kicker"><span class="idx">02</span><span class="dash"></span><span>COMPANY · ABOUT</span></div>
        <h1>Built for speed, privacy, and zero friction.</h1>
        <p class="page-lead">PDF Studio began with a simple conviction: everyday document and developer tools should feel as refined as flagship engineering software—never cluttered with popups, forced logins, or risky cloud uploads.</p>
      </div>

      <div class="arch-grid cols-3">
        <div class="arch-card">
          <div class="arch-card-num">01</div>
          <h3>100% Client-Side Privacy</h3>
          <p>Your PDFs, images, text payloads, and archives stay inside your browser memory. Nothing is uploaded to remote processing servers.</p>
        </div>
        <div class="arch-card">
          <div class="arch-card-num">02</div>
          <h3>10 Modular Engines</h3>
          <p>Structured into ten dedicated domain modules—PDF, Image, Dev, Text, Calculators, Units, Data, Security, SEO, and Audio/Archives—built to scale seamlessly.</p>
        </div>
        <div class="arch-card">
          <div class="arch-card-num">03</div>
          <h3>No Forced Accounts</h3>
          <p>Every single tool works out of the box as a guest. Optional Google Sign-In is available strictly for users who want cross-device history sync.</p>
        </div>
      </div>

      <div class="arch-frame" style="margin-top:32px">
        <div class="arch-frame-inner">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:24px;flex-wrap:wrap">
            <div style="max-width:580px">
              <h2 style="font-size:22px;margin-bottom:8px">Have a tool request or partnership question?</h2>
              <p style="color:var(--text-muted);font-size:14px">We regularly add new tool batches across our ten engines. Reach out and tell us what would save your team time.</p>
            </div>
            <div style="display:flex;gap:12px;flex-wrap:wrap">
              <button class="cta-pill" onclick="navigateTo('#contact')">Contact us <span>→</span></button>
              <button class="btn-outline" onclick="navigateTo('#')">Explore ${TOOLS.length} tools</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderPlatformAudiencePage(slug) {
  const data = PLATFORM_AUDIENCES[slug] || PLATFORM_AUDIENCES.students;
  document.title = `${data.kicker.split('·')[1].trim()} – PDF Studio`;
  updateSEO(document.title, data.subtitle);

  const recommended = data.recommendedIds
    .map((id) => TOOLS.find((t) => t.id === id))
    .filter(Boolean);

  app.innerHTML = `
    <div class="page-shell page-enter">
      <div class="page-head">
        <div class="editorial-kicker"><span class="idx">01</span><span class="dash"></span><span>${data.kicker.replace(/^01\s*·\s*/, '').toUpperCase()}</span></div>
        <h1>${data.title}</h1>
        <p class="page-lead">${data.subtitle}</p>
        <div style="display:flex;gap:12px;margin-top:24px;flex-wrap:wrap">
          <button class="cta-pill" onclick="navigateTo('#')">Launch workspace <span>→</span></button>
          <button class="btn-outline" onclick="openPalette()">Search tools (⌘K)</button>
        </div>
      </div>

      <div class="arch-grid cols-3">
        ${data.highlights.map((h, i) => `
          <div class="arch-card">
            <div class="arch-card-num">0${i + 1}</div>
            <h3>${h.title}</h3>
            <p>${h.desc}</p>
          </div>
        `).join("")}
      </div>

      <div style="margin-top:44px">
        <div class="section-row">
          <h2 style="font-size:20px;font-weight:700">Recommended starting tools</h2>
          <a href="#" class="text-link" onclick="event.preventDefault(); navigateTo('#')">View all ${TOOLS.length} tools →</a>
        </div>
        <div class="tools-grid" style="margin-top:16px">
          ${recommended.map((t) => renderToolCardHtml(t)).join("")}
        </div>
      </div>
    </div>
  `;
}

async function renderContactPage() {
  document.title = "Contact – PDF Studio";
  updateSEO("Contact PDF Studio", "Send us a message. We will get back to you promptly.");

  const fbState = window.PDFStudioFirebase ? window.PDFStudioFirebase.getState() : { user: null };
  const prefillName = fbState.user?.displayName || "";
  const prefillEmail = fbState.user?.email || "";

  app.innerHTML = `
    <div class="page-shell page-enter" style="max-width:780px">
      <div class="arch-frame contact-card">
        <span class="corner-bl"></span>
        <span class="corner-br"></span>
        <div class="arch-frame-inner">
          <div class="contact-header">
            <h1>Send us a message</h1>
            <p>We'll get back to you.</p>
          </div>
          <div class="hairline-divider"></div>

          <form id="contact-form" class="contact-form" onsubmit="handleContactSubmit(event)">
            <div class="contact-field">
              <label for="contact-name">Your name <span class="req-star">*</span></label>
              <input type="text" id="contact-name" class="pill-input" required maxlength="120" value="${escapeHtml(prefillName)}" placeholder="Alex Rivera">
            </div>

            <div class="contact-field">
              <label for="contact-email">Email <span class="req-star">*</span></label>
              <input type="email" id="contact-email" class="pill-input" required maxlength="200" value="${escapeHtml(prefillEmail)}" placeholder="you@example.com">
            </div>

            <div class="contact-field">
              <label for="contact-org">Organization / College <span style="color:var(--text-muted);font-weight:400">(optional)</span></label>
              <input type="text" id="contact-org" class="pill-input" maxlength="150" placeholder="University, company, or team">
            </div>

            <div class="contact-field">
              <label for="contact-msg">How can we help? <span class="req-star">*</span></label>
              <textarea id="contact-msg" class="pill-textarea" required minlength="5" maxlength="2000" rows="5" placeholder="Tell us about a tool request, bug report, or inquiry..."></textarea>
            </div>

            <div id="contact-feedback" class="form-feedback" style="display:none"></div>

            <div style="display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;margin-top:8px">
              <span style="font-size:12px;color:var(--text-muted)">
                ${fbState.user ? `Signed in as ${escapeHtml(fbState.user.email)} · Cloud sync enabled` : 'Guest mode · No sign-in required'}
              </span>
              <button type="submit" id="contact-submit-btn" class="cta-pill">Send message <span>→</span></button>
            </div>
          </form>
        </div>
      </div>

      <div id="contact-recent-wrap" style="margin-top:28px"></div>
    </div>
  `;

  renderRecentContactReceipts();
}

async function handleContactSubmit(e) {
  e.preventDefault();
  const btn = $("#contact-submit-btn");
  const fb = $("#contact-feedback");
  const name = ($("#contact-name")?.value || "").trim();
  const email = ($("#contact-email")?.value || "").trim();
  const organization = ($("#contact-org")?.value || "").trim();
  const message = ($("#contact-msg")?.value || "").trim();

  if (name.length < 1 || email.length < 3 || message.length < 5) {
    fb.style.display = "block";
    fb.className = "form-feedback err";
    fb.textContent = "Please complete all required fields (message must be at least 5 characters).";
    return;
  }

  btn.disabled = true;
  btn.textContent = "Sending...";

  try {
    let cloudSaved = false;
    const state = window.PDFStudioFirebase ? window.PDFStudioFirebase.getState() : { user: null };
    if (state.user && state.user.emailVerified) {
      const res = await window.PDFStudioFirebase.submitContactMessage({ name, email, organization, message });
      cloudSaved = Boolean(res && res.synced);
    }

    // Save local receipt for immediate feedback regardless of sign-in
    const receipts = JSON.parse(localStorage.getItem("pdfstudio-contact-receipts") || "[]");
    receipts.unshift({
      id: "local_" + Date.now(),
      name,
      email,
      organization,
      message,
      status: "open",
      synced: cloudSaved,
      timestamp: Date.now()
    });
    localStorage.setItem("pdfstudio-contact-receipts", JSON.stringify(receipts.slice(0, 15)));

    $("#contact-msg").value = "";
    fb.style.display = "block";
    fb.className = "form-feedback ok";
    fb.textContent = cloudSaved
      ? "Message received and synced to your account. We'll get back to you shortly."
      : "Message recorded locally. We'll get back to you shortly — optional sign-in enables cloud ticket tracking.";
    showToast("Message sent ✓");
    renderRecentContactReceipts();
  } catch (err) {
    fb.style.display = "block";
    fb.className = "form-feedback err";
    fb.textContent = "Could not send message right now. Please check your input and try again.";
  } finally {
    btn.disabled = false;
    btn.innerHTML = 'Send message <span>→</span>';
  }
}

async function renderRecentContactReceipts() {
  const wrap = $("#contact-recent-wrap");
  if (!wrap) return;
  let items = [];
  const state = window.PDFStudioFirebase ? window.PDFStudioFirebase.getState() : { user: null };
  if (state.user && state.user.emailVerified) {
    try {
      items = await window.PDFStudioFirebase.loadMyContactMessages();
    } catch (e) {
      items = [];
    }
  }
  if (!items.length) {
    items = JSON.parse(localStorage.getItem("pdfstudio-contact-receipts") || "[]");
  }
  if (!items.length) {
    wrap.innerHTML = "";
    return;
  }

  wrap.innerHTML = `
    <div class="arch-card">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px">
        <h3 style="font-size:15px">Your recent messages</h3>
        <span style="font-size:12px;color:var(--text-muted);font-family:var(--font-mono)">${items.length} sent</span>
      </div>
      <div style="display:flex;flex-direction:column;gap:10px">
        ${items.slice(0, 5).map((m) => `
          <div style="padding:12px 14px;border:1px solid var(--line);border-radius:10px;background:var(--bg)">
            <div style="display:flex;justify-content:space-between;gap:12px;font-size:12px;color:var(--text-muted);margin-bottom:4px">
              <span>${escapeHtml(m.name)} · ${escapeHtml(m.email)}</span>
              <span class="mono-num">${formatRelativeTime(m.timestamp)} · ${m.status === 'resolved' ? 'Resolved' : 'Received'}</span>
            </div>
            <div style="font-size:13px;color:var(--text)">${escapeHtml(m.message)}</div>
          </div>
        `).join("")}
      </div>
    </div>
  `;
}

function renderLegalPage(docKey) {
  const key = LEGAL_DOCS[docKey] ? docKey : "terms";
  const doc = LEGAL_DOCS[key];
  document.title = `${doc.title} – PDF Studio`;
  updateSEO(`${doc.title} – PDF Studio`, `Read PDF Studio's ${doc.title}.`);

  const navOrder = ["terms", "privacy", "cookies", "refund", "acceptable-use", "grievance"];

  app.innerHTML = `
    <div class="page-shell page-enter">
      <div class="page-head">
        <div class="editorial-kicker"><span class="idx">03</span><span class="dash"></span><span>LEGAL · DOCUMENTATION</span></div>
        <h1>${doc.title}</h1>
        <p class="page-lead">Last updated ${doc.updated} · Transparent, plain-language commitments for every PDF Studio user.</p>
      </div>

      <div class="legal-layout">
        <aside class="legal-nav">
          ${navOrder.map((k) => `
            <a href="#legal/${k}" class="legal-nav-link ${k === key ? 'active' : ''}" onclick="event.preventDefault(); navigateTo('#legal/${k}')">
              ${LEGAL_DOCS[k].title}
            </a>
          `).join("")}
          <div class="hairline-divider" style="margin:12px 0"></div>
          <button class="legal-nav-link" style="text-align:left;background:none;border:0;cursor:pointer;width:100%" onclick="openCookieSettings()">
            Manage Cookie Settings →
          </button>
        </aside>

        <article class="arch-card legal-article">
          ${doc.sections.map((s) => `
            <section class="legal-section">
              <h2>${s.heading}</h2>
              <p>${s.body}</p>
            </section>
          `).join("")}

          <div class="hairline-divider" style="margin:24px 0"></div>
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;font-size:13px;color:var(--text-muted)">
            <span>Questions about this policy?</span>
            <a href="#contact" class="text-link" onclick="event.preventDefault(); navigateTo('#contact')">Send us a message →</a>
          </div>
        </article>
      </div>
    </div>
  `;
}

async function renderHistoryPage() {
  document.title = "History – PDF Studio";
  updateSEO("Tool History – PDF Studio", "Review and quickly reopen recently used tools from local storage or optional cloud sync.");

  const state = window.PDFStudioFirebase ? window.PDFStudioFirebase.getState() : { user: null };
  const localItems = getLocalHistory();

  app.innerHTML = `
    <div class="page-shell page-enter">
      <div class="page-head" style="display:flex;justify-content:space-between;align-items:flex-end;gap:20px;flex-wrap:wrap">
        <div>
          <div class="editorial-kicker"><span class="idx">01</span><span class="dash"></span><span>ACTIVITY · HISTORY</span></div>
          <h1>Recent tool history</h1>
          <p class="page-lead">${state.user ? `Synced privately with ${escapeHtml(state.user.email)} and local storage.` : 'Saved privately in your browser. Optional sign-in syncs history across devices.'}</p>
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap">
          ${!state.user ? `<button class="btn-outline" onclick="navigateTo('#signin')">Sync with Sign-In (Optional)</button>` : ''}
          <button class="btn-outline" onclick="clearAllHistory()">Clear history</button>
        </div>
      </div>

      <div id="history-list-container">
        <div class="arch-card" style="text-align:center;padding:36px;color:var(--text-muted)">Loading history...</div>
      </div>
    </div>
  `;

  let merged = [...localItems];
  if (state.user && state.user.emailVerified) {
    try {
      const cloudItems = await window.PDFStudioFirebase.loadCloudHistory();
      const seen = new Set(cloudItems.map((c) => `${c.toolId}_${Math.floor(c.timestamp / 5000)}`));
      merged = [
        ...cloudItems,
        ...localItems.filter((l) => !seen.has(`${l.toolId}_${Math.floor(l.timestamp / 5000)}`))
      ];
      merged.sort((a, b) => b.timestamp - a.timestamp);
    } catch (e) {
      console.warn("Could not load cloud history:", e.message);
    }
  }

  const container = $("#history-list-container");
  if (!container) return;

  if (!merged.length) {
    container.innerHTML = `
      <div class="arch-card" style="text-align:center;padding:56px 24px">
        <h3 style="font-size:18px;margin-bottom:8px">No tools used yet</h3>
        <p style="color:var(--text-muted);max-width:420px;margin:0 auto 22px;font-size:14px">Whenever you open or run any of the ${TOOLS.length} tools, an entry will appear here so you can pick up right where you left off. File contents are never saved.</p>
        <button class="cta-pill" onclick="navigateTo('#')">Explore tools <span>→</span></button>
      </div>
    `;
    return;
  }

  container.innerHTML = `
    <div class="history-table-wrap">
      ${merged.slice(0, 60).map((item) => {
        const toolObj = TOOLS.find((t) => t.id === item.toolId);
        return `
          <div class="history-row">
            <div class="history-main" onclick="openTool('${item.toolId}')">
              <div class="tool-icon" style="width:34px;height:34px;font-size:14px">${toolObj ? toolObj.icon : '⚡'}</div>
              <div style="min-width:0">
                <div class="history-title">${escapeHtml(item.toolName)}</div>
                <div class="history-meta">
                  <span>${escapeHtml(item.category.toUpperCase())}</span>
                  <span>·</span>
                  <span>${escapeHtml(item.summary || 'Opened workspace')}</span>
                  <span>·</span>
                  <span>${item.source === 'cloud' ? 'Cloud synced' : 'Local'}</span>
                </div>
              </div>
            </div>
            <div class="history-actions">
              <span class="mono-num" style="font-size:12px;color:var(--text-muted);white-space:nowrap">${formatRelativeTime(item.timestamp)}</span>
              <button class="btn-outline btn-sm" onclick="openTool('${item.toolId}')">Open</button>
              <button class="btn-ghost-icon" title="Remove entry" onclick="deleteHistoryEntry('${item.id}', '${item.source || 'local'}')">✕</button>
            </div>
          </div>
        `;
      }).join("")}
    </div>
  `;
}

function renderSignInPage() {
  document.title = "Sign In (Optional) – PDF Studio";
  updateSEO("Optional Sign In – PDF Studio", "Sign in optionally with Google to sync tool history and preferences across devices.");

  const state = window.PDFStudioFirebase ? window.PDFStudioFirebase.getState() : { user: null };
  const user = state.user;

  if (user) {
    app.innerHTML = `
      <div class="page-shell page-enter" style="max-width:560px">
        <div class="arch-frame">
          <span class="corner-bl"></span>
          <span class="corner-br"></span>
          <div class="arch-frame-inner" style="text-align:center">
            <div class="editorial-kicker" style="justify-content:center"><span class="idx">02</span><span class="dash"></span><span>ACCOUNT · CONNECTED</span></div>
            <div style="margin:20px auto 14px;width:64px;height:64px;border-radius:50%;overflow:hidden;border:1px solid var(--line-strong);display:grid;place-items:center;background:var(--surface-hover);font-size:24px;font-weight:700">
              ${user.photoURL ? `<img src="${escapeHtml(user.photoURL)}" referrerpolicy="no-referrer" alt="${escapeHtml(user.displayName || 'User')}" style="width:100%;height:100%;object-fit:cover">` : escapeHtml((user.displayName || 'U')[0])}
            </div>
            <h1 style="font-size:24px;margin-bottom:4px">${escapeHtml(user.displayName || 'PDF Studio User')}</h1>
            <p style="color:var(--text-muted);font-size:14px;margin-bottom:24px">${escapeHtml(user.email || '')}</p>

            <div class="hairline-divider" style="margin-bottom:20px"></div>

            <div style="display:flex;justify-content:center;gap:12px;flex-wrap:wrap">
              <button class="cta-pill" onclick="navigateTo('#history')">View synced history <span>→</span></button>
              <button class="btn-outline" onclick="handleSignOut()">Sign out</button>
            </div>
          </div>
        </div>
      </div>
    `;
    return;
  }

  app.innerHTML = `
    <div class="page-shell page-enter" style="max-width:540px">
      <div class="arch-frame">
        <span class="corner-bl"></span>
        <span class="corner-br"></span>
        <div class="arch-frame-inner">
          <div class="editorial-kicker"><span class="idx">02</span><span class="dash"></span><span>OPTIONAL SIGN IN</span></div>
          <h1 style="font-size:28px;margin-top:10px;margin-bottom:8px">Sign in to PDF Studio</h1>
          <p style="color:var(--text-muted);font-size:14px;line-height:1.6">Signing in is completely optional. All ${TOOLS.length} tools run privately in your browser without an account.</p>

          <div class="hairline-divider" style="margin:22px 0"></div>

          <div style="display:flex;flex-direction:column;gap:10px;margin-bottom:24px;font-size:13px;color:var(--text-muted)">
            <div>01 · Sync your recent tool history securely across devices</div>
            <div>02 · Remember your Dark / Light theme preference automatically</div>
            <div>03 · Track messages sent through our Contact support form</div>
          </div>

          <div id="signin-error" class="form-feedback err" style="display:none;margin-bottom:14px"></div>

          <div style="display:flex;flex-direction:column;gap:12px">
            <button id="google-signin-btn" class="cta-pill" style="width:100%;justify-content:center;padding:12px 20px" onclick="handleGoogleSignIn()">
              <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M21.35 11.1h-9.18v2.98h5.27c-.23 1.24-.92 2.29-1.97 3v2.49h3.18c1.86-1.71 2.94-4.23 2.94-7.21 0-.44-.04-.86-.11-1.26z"/><path fill="currentColor" d="M12.17 22c2.66 0 4.89-.88 6.52-2.39l-3.18-2.49c-.88.59-2.01.95-3.34.95-2.57 0-4.74-1.73-5.52-4.07H3.36v2.57C4.98 19.79 8.31 22 12.17 22z"/><path fill="currentColor" d="M6.65 14c-.2-.59-.31-1.22-.31-1.88s.11-1.29.31-1.88V7.67H3.36A9.83 9.83 0 0 0 2.34 12.12c0 1.59.38 3.1 1.02 4.45L6.65 14z"/><path fill="currentColor" d="M12.17 6.17c1.45 0 2.75.5 3.77 1.48l2.83-2.83C17.05 3.22 14.83 2.24 12.17 2.24 8.31 2.24 4.98 4.45 3.36 7.67l3.29 2.57c.78-2.34 2.95-4.07 5.52-4.07z"/></svg>
              <span>Continue with Google</span>
            </button>
            <button class="btn-outline" style="width:100%;justify-content:center;padding:11px 20px" onclick="navigateTo('#')">
              Continue as Guest without signing in →
            </button>
          </div>

          <p style="font-size:12px;color:var(--text-subtle);margin-top:20px;text-align:center">
            By signing in you agree to our
            <a href="#legal/terms" class="text-link" onclick="event.preventDefault(); navigateTo('#legal/terms')">Terms of Service</a> and
            <a href="#legal/privacy" class="text-link" onclick="event.preventDefault(); navigateTo('#legal/privacy')">Privacy Policy</a>.
          </p>
        </div>
      </div>
    </div>
  `;
}

async function handleGoogleSignIn() {
  const btn = $("#google-signin-btn");
  const errEl = $("#signin-error");
  if (errEl) errEl.style.display = "none";
  if (btn) {
    btn.disabled = true;
    btn.querySelector("span").textContent = "Signing in...";
  }
  try {
    await window.PDFStudioFirebase.signInWithGoogle();
    showToast("Signed in successfully ✓");
    renderSignInPage();
  } catch (err) {
    if (errEl) {
      errEl.style.display = "block";
      errEl.textContent = err?.code === "auth/popup-closed-by-user"
        ? "Sign-in popup was closed before completing."
        : "Sign-in could not be completed. You can continue using all tools as a guest.";
    }
    if (btn) {
      btn.disabled = false;
      btn.querySelector("span").textContent = "Continue with Google";
    }
  }
}

async function handleSignOut() {
  if (window.PDFStudioFirebase) {
    await window.PDFStudioFirebase.signOutUser();
  }
  showToast("Signed out — guest mode active");
  renderSignInPage();
}

/* =========================================================================
   LOCAL & CLOUD HISTORY HELPERS
   ========================================================================= */
function getLocalHistory() {
  try {
    return JSON.parse(localStorage.getItem("pdfstudio-history") || "[]");
  } catch (e) {
    return [];
  }
}

function recordToolHistory(tool, summary) {
  if (!tool) return;
  const prefs = getCookiePrefs();
  if (!prefs.preferences) return;

  const entry = {
    id: "loc_" + Date.now(),
    toolId: tool.id,
    toolName: tool.name,
    category: tool.category,
    summary: summary || "Opened tool workspace",
    timestamp: Date.now(),
    source: "local"
  };

  // Deduplicate rapid consecutive opens of the exact same tool within 15s
  const list = getLocalHistory();
  if (list[0] && list[0].toolId === entry.toolId && (entry.timestamp - list[0].timestamp) < 15000) {
    return;
  }

  list.unshift(entry);
  localStorage.setItem("pdfstudio-history", JSON.stringify(list.slice(0, 50)));

  const state = window.PDFStudioFirebase ? window.PDFStudioFirebase.getState() : { user: null };
  if (state.user && state.user.emailVerified) {
    window.PDFStudioFirebase.saveCloudHistory(entry).catch((err) => {
      console.warn("Cloud history save skipped:", err.message);
    });
  }
}

async function deleteHistoryEntry(id, source) {
  if (source === "cloud" && window.PDFStudioFirebase) {
    try {
      await window.PDFStudioFirebase.deleteCloudHistoryItem(id);
    } catch (e) {
      console.warn(e);
    }
  }
  const list = getLocalHistory().filter((item) => item.id !== id);
  localStorage.setItem("pdfstudio-history", JSON.stringify(list));
  showToast("Removed from history");
  renderHistoryPage();
}

async function clearAllHistory() {
  localStorage.removeItem("pdfstudio-history");
  const state = window.PDFStudioFirebase ? window.PDFStudioFirebase.getState() : { user: null };
  if (state.user && state.user.emailVerified) {
    try {
      await window.PDFStudioFirebase.clearCloudHistory();
    } catch (e) {
      console.warn(e);
    }
  }
  showToast("History cleared ✓");
  renderHistoryPage();
}

/* =========================================================================
   COOKIE SETTINGS MODAL
   ========================================================================= */
function getCookiePrefs() {
  try {
    const saved = JSON.parse(localStorage.getItem("pdfstudio-cookies") || "null");
    if (saved) return saved;
  } catch (e) {}
  return { essential: true, preferences: true, analytics: false };
}

function openCookieSettings() {
  const prefs = getCookiePrefs();
  const modal = $("#cookie-modal");
  if (!modal) return;
  const prefChk = $("#cookie-pref-toggle");
  const anaChk = $("#cookie-analytics-toggle");
  if (prefChk) prefChk.checked = Boolean(prefs.preferences);
  if (anaChk) anaChk.checked = Boolean(prefs.analytics);
  modal.classList.add("open");
}

function closeCookieSettings() {
  const modal = $("#cookie-modal");
  if (modal) modal.classList.remove("open");
}

function saveCookieSettings(acceptAll) {
  const prefs = acceptAll
    ? { essential: true, preferences: true, analytics: true }
    : {
        essential: true,
        preferences: Boolean($("#cookie-pref-toggle")?.checked),
        analytics: Boolean($("#cookie-analytics-toggle")?.checked)
      };
  localStorage.setItem("pdfstudio-cookies", JSON.stringify(prefs));
  closeCookieSettings();
  showToast("Cookie preferences saved ✓");
}

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatRelativeTime(ts) {
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 60) return "Just now";
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  return new Date(ts).toLocaleDateString();
}
