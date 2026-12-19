import {
  DigitalArrestInput,
  IndicatorFlag,
  MaliciousAppInput,
  PhishingAnalysisInput,
  RiskLevel,
  ScanRecord
} from '../types/cyber';

/**
 * Flask + SQLite Backend Integration Contract
 * ------------------------------------------
 * When VITE_FLASK_API_BASE_URL is configured (e.g., http://127.0.0.1:5000/api/v1),
 * this client dispatches JSON payloads to the Python Flask service backed by SQLite.
 *
 * Planned Flask REST Endpoints:
 *   POST   /api/v1/analyze/phishing        -> Analyze URL or SMS/Email text & persist to SQLite
 *   POST   /api/v1/analyze/digital-arrest  -> Analyze video/call coercion indicators & persist
 *   POST   /api/v1/analyze/malicious-app   -> Evaluate package metadata & permissions & persist
 *   GET    /api/v1/scans                   -> Fetch persisted ScanRecord[] from SQLite
 *   DELETE /api/v1/scans/:id               -> Remove a scan record from SQLite
 *   GET    /api/v1/dashboard/summary       -> Aggregated KPI & threat metrics
 *
 * When VITE_FLASK_API_BASE_URL is unset (or unreachable in frontend-only mode),
 * CyberShield executes the deterministic Client Demonstration Engine so every flow
 * remains testable while clearly labeled as an educational demonstration.
 */

export const FLASK_API_BASE_URL = (import.meta.env.VITE_FLASK_API_BASE_URL || '').trim().replace(/\/$/, '');

export class FlaskApiError extends Error {
  status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = 'FlaskApiError';
    this.status = status;
  }
}

export async function flaskRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  if (!FLASK_API_BASE_URL) {
    throw new FlaskApiError('Flask API base URL is not configured.');
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch(`${FLASK_API_BASE_URL}${path}`, {
      ...init,
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...(init.headers || {})
      },
      signal: controller.signal
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new FlaskApiError(
        (data && typeof data.error === 'string' && data.error) ||
          `Flask API returned HTTP ${res.status}`,
        res.status
      );
    }
    return data as T;
  } catch (err) {
    if (err instanceof FlaskApiError) {
      throw err;
    }
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new FlaskApiError(
        `Request timed out while contacting the Flask server at ${FLASK_API_BASE_URL}.`
      );
    }
    throw new FlaskApiError(
      `Unable to reach the Flask backend at ${FLASK_API_BASE_URL}. Ensure Flask is running on port 5000.`
    );
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchUserScans(): Promise<ScanRecord[]> {
  const data = await flaskRequest<{ scans: ScanRecord[] }>('/scans', { method: 'GET' });
  return Array.isArray(data.scans) ? data.scans : [];
}

export async function saveUserScan(scan: ScanRecord): Promise<ScanRecord> {
  const data = await flaskRequest<{ scan: ScanRecord }>('/scans', {
    method: 'POST',
    body: JSON.stringify({
      category: scan.category,
      target: scan.target,
      channelOrSource: scan.channelOrSource,
      riskLevel: scan.riskLevel,
      riskScore: scan.riskScore,
      summary: scan.summary,
      indicators: scan.indicators,
      recommendations: scan.recommendations,
      isSampleDemonstration: scan.isSampleDemonstration,
      analysisEngine: scan.analysisEngine
    })
  });
  return data.scan;
}

export async function fetchScanById(scanId: string): Promise<ScanRecord> {
  const data = await flaskRequest<{ scan: ScanRecord }>(
    `/scans/${encodeURIComponent(scanId)}`,
    { method: 'GET' }
  );
  return data.scan;
}

export async function deleteUserScan(scanId: string): Promise<void> {
  await flaskRequest<{ message?: string }>(`/scans/${encodeURIComponent(scanId)}`, {
    method: 'DELETE'
  });
}

export const FLASK_ENDPOINT_SPEC = [
  { method: 'POST', path: '/api/v1/auth/login', purpose: 'Authenticate user via Flask session / HttpOnly cookie' },
  { method: 'POST', path: '/api/v1/auth/register', purpose: 'Create SQLite user record (Werkzeug hash) & issue session' },
  { method: 'POST', path: '/api/v1/auth/logout', purpose: 'Invalidate active Flask session' },
  { method: 'POST', path: '/api/v1/auth/forgot-password', purpose: 'Trigger password reset token workflow' },
  { method: 'GET', path: '/api/v1/auth/me', purpose: 'Fetch authenticated user profile & preferences' },
  { method: 'GET', path: '/api/v1/account/profile', purpose: 'Retrieve persisted user profile & preferences from SQLite' },
  { method: 'PATCH', path: '/api/v1/account/profile', purpose: 'Update full name, role, avatar, and notification preferences' },
  { method: 'POST', path: '/api/v1/account/change-password', purpose: 'Verify current password & update hash in SQLite' },
  { method: 'DELETE', path: '/api/v1/account', purpose: 'Delete user account and associated records' },
  { method: 'POST', path: '/api/v1/scans', purpose: 'Save an authenticated user scan record to SQLite' },
  { method: 'GET', path: '/api/v1/scans', purpose: 'List authenticated user scan history from SQLite' },
  { method: 'GET', path: '/api/v1/scans/<scan_id>', purpose: 'Retrieve an individual user scan record' },
  { method: 'DELETE', path: '/api/v1/scans/<scan_id>', purpose: 'Delete an individual user scan record from SQLite' },
  { method: 'POST', path: '/api/v1/analyze/phishing', purpose: 'Planned: Server-side URL/text phishing engine' },
  { method: 'POST', path: '/api/v1/analyze/digital-arrest', purpose: 'Planned: Server-side law-enforcement coercion engine' },
  { method: 'POST', path: '/api/v1/analyze/malicious-app', purpose: 'Planned: Server-side APK permission engine' }
];

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function classifyScore(score: number): RiskLevel {
  if (score >= 70) return 'High Risk';
  if (score >= 35) return 'Suspicious';
  return 'Low Risk';
}

function makeScanId(): string {
  const num = Math.floor(1050 + Math.random() * 8900);
  return `SCN-2026-${num}`;
}

export async function analyzePhishingDemo(input: PhishingAnalysisInput): Promise<ScanRecord> {
  if (input.simulateError) {
    await delay(500);
    throw new Error('Simulated connection timeout while contacting analysis service. Please retry.');
  }

  // Analysis endpoints (/api/v1/analyze/*) are not implemented on Flask yet;
  // keep using the Client Demonstration Engine until Phase 3 backend analyzers are added.
  await delay(650);

  const text = input.content.trim();
  const lower = text.toLowerCase();
  const indicators: IndicatorFlag[] = [];
  let score = 8;

  if (input.mode === 'url') {
    if (lower.startsWith('http://')) {
      score += 18;
      indicators.push({
        id: 'ph-http',
        label: 'Unencrypted HTTP Transport',
        severity: 'medium',
        detail: 'Uses plain HTTP rather than HTTPS, exposing submitted credentials in transit.'
      });
    }

    if (/https?:\/\/\d{1,3}(\.\d{1,3}){3}/.test(lower)) {
      score += 36;
      indicators.push({
        id: 'ph-ip',
        label: 'Raw IPv4 Host Address',
        severity: 'high',
        detail: 'Legitimate banking and government portals operate on verified domain names, not raw IP literals.'
      });
    }

    const riskyTlds = ['.xyz', '.top', '.cfd', '.tk', '.ml', '.gq', '.click', '.loan', '.buzz'];
    if (riskyTlds.some((tld) => lower.includes(tld))) {
      score += 32;
      indicators.push({
        id: 'ph-tld',
        label: 'High-Abuse Top-Level Domain',
        severity: 'high',
        detail: 'Domain uses a low-cost TLD heavily abused in short-lived credential-harvesting campaigns.'
      });
    }

    const brandTokens = ['hdfc', 'sbi', 'yono', 'icici', 'axis', 'paypal', 'rbi', 'indiapost', 'amazon', 'irs', 'aadhaar'];
    const officialDomains = ['rbi.org.in', 'cybercrime.gov.in', 'hdfcbank.com', 'onlinesbi.sbi', 'icicibank.com'];
    const isOfficial = officialDomains.some((dom) => lower.includes(`://${dom}`) || lower.includes(`://www.${dom}`));
    if (!isOfficial && brandTokens.some((b) => lower.includes(b))) {
      score += 34;
      indicators.push({
        id: 'ph-brand',
        label: 'Brand / Institution Keyword Spoofing',
        severity: 'high',
        detail: 'Embeds recognizable banking or public-agency keywords inside an unofficial domain structure.'
      });
    }

    if (/(kyc|verify|urgent|update|login|session|unlock|suspend|refund)/.test(lower) && !isOfficial) {
      score += 22;
      indicators.push({
        id: 'ph-lure',
        label: 'Credential & Urgency Lure Tokens',
        severity: 'medium',
        detail: 'Host or path uses KYC/login/suspension wording typical of account-takeover landing pages.'
      });
    }

    const hyphenCount = (lower.split('/')[2] || '').split('-').length - 1;
    if (hyphenCount >= 2) {
      score += 14;
      indicators.push({
        id: 'ph-hyphen',
        label: 'Multi-Hyphenated Hostname',
        severity: 'medium',
        detail: 'Multiple hyphens in hostname are frequently generated automatically to mimic official portals.'
      });
    }

    if (indicators.length === 0) {
      indicators.push({
        id: 'ph-clean-url',
        label: 'Standard Domain & HTTPS Pattern',
        severity: 'low',
        detail: 'No obvious typosquatting, raw IP, or high-abuse TLD patterns matched in this demonstration check.'
      });
    }
  } else {
    if (/(urgent|immediately|within \d+ hours|tonight|suspend|blocked|expired|disconnect|last warning)/.test(lower)) {
      score += 32;
      indicators.push({
        id: 'ph-urgency',
        label: 'Artificial Deadline / Panic Trigger',
        severity: 'high',
        detail: 'Creates acute time pressure (hours/tonight) to prevent the recipient from verifying independently.'
      });
    }

    if (/(kyc|pan|aadhaar|otp|pin|cvv|customs|parcel|electricity|challan|refund|lottery)/.test(lower)) {
      score += 26;
      indicators.push({
        id: 'ph-pretext',
        label: 'High-Risk Financial or Utility Pretext',
        severity: 'medium',
        detail: 'References KYC expiry, unpaid utility cutoff, customs fee, or unexpected refund.'
      });
    }

    if (/https?:\/\/\S+|bit\.ly|tinyurl|t\.co/.test(lower)) {
      score += 28;
      indicators.push({
        id: 'ph-embedded-link',
        label: 'Embedded Unverified Action Link',
        severity: 'high',
        detail: 'Includes an external or shortened link directly inside an unsolicited message.'
      });
    }

    if (/call\s+\+?\d{10}|\b\d{10}\b/.test(lower)) {
      score += 18;
      indicators.push({
        id: 'ph-callback',
        label: 'Personal Callback Number',
        severity: 'medium',
        detail: 'Instructs recipient to phone a 10-digit mobile number instead of a verified toll-free support line.'
      });
    }

    if (indicators.length === 0) {
      indicators.push({
        id: 'ph-clean-msg',
        label: 'No Coercive Smishing Cues Matched',
        severity: 'low',
        detail: 'Message text did not trigger standard urgency, callback, or suspicious link heuristics.'
      });
    }
  }

  const boundedScore = Math.min(98, Math.max(5, score));
  const riskLevel = classifyScore(boundedScore);

  const summary =
    riskLevel === 'High Risk'
      ? 'Demonstration analysis flagged strong phishing patterns including brand impersonation, urgency lures, or unverified link infrastructure.'
      : riskLevel === 'Suspicious'
        ? 'Demonstration analysis detected moderate warning cues. Independently verify the sender before clicking or replying.'
        : 'Demonstration check found no obvious phishing indicators, though users should still confirm domain authenticity directly.';

  const recommendations =
    riskLevel === 'Low Risk'
      ? [
          'Verify the exact domain spelling in your browser address bar before entering any sensitive information.',
          'Prefer official bookmarks or verified mobile apps over clicking links in messages.'
        ]
      : [
          'Do not click the link, call embedded numbers, or submit passwords, card numbers, or OTPs.',
          'Verify account status only by opening your official app or typing the known website manually.',
          'Delete or report the message as spam/phishing to your provider or national cybercrime portal.'
        ];

  return {
    id: makeScanId(),
    category: 'Phishing',
    target: text.length > 96 ? `${text.slice(0, 93)}...` : text,
    channelOrSource: input.mode === 'url' ? 'URL / Link Inspection' : 'Email / SMS Message',
    riskLevel,
    riskScore: boundedScore,
    summary,
    indicators,
    recommendations,
    createdAt: new Date().toISOString(),
    isSampleDemonstration: true,
    analysisEngine: 'Client Demonstration Engine'
  };
}

export async function analyzeDigitalArrestDemo(input: DigitalArrestInput): Promise<ScanRecord> {
  if (input.simulateError) {
    await delay(500);
    throw new Error('Simulated server error while evaluating scam transcript. Please try again.');
  }

  // Analysis endpoints (/api/v1/analyze/*) are not implemented on Flask yet.
  await delay(700);

  const lower = `${input.claimedAgency} ${input.transcript}`.toLowerCase();
  const indicators: IndicatorFlag[] = [];
  let score = 10;

  if (/(digital arrest|house arrest|video interrogation|stay on camera|whatsapp video|skype|zoom)/.test(lower) || input.channel.includes('Video')) {
    score += 34;
    indicators.push({
      id: 'da-video',
      label: 'Fabricated Video-Call Detention ("Digital Arrest")',
      severity: 'high',
      detail: 'Real police, CBI, customs, and courts never detain citizens or conduct interrogations via video call.'
    });
  }

  if (/(escrow|rbi verification|safe account|clearance fee|security deposit|upi|transfer|freeze)/.test(lower) || input.tactics.some((t) => t.toLowerCase().includes('escrow'))) {
    score += 36;
    indicators.push({
      id: 'da-money',
      label: 'Fraudulent Verification Transfer Demand',
      severity: 'high',
      detail: 'No law enforcement agency or central bank ever asks citizens to wire funds to "verify innocence".'
    });
  }

  if (/(cbi|narcotics|customs|trai|dot|cyber cell|ed|enforcement|warrant|money laundering|drugs|parcel)/.test(lower)) {
    score += 22;
    indicators.push({
      id: 'da-agency',
      label: 'High-Authority Agency Impersonation',
      severity: 'medium',
      detail: 'References customs contraband, narcotics parcels, or telecom disconnection to induce shock.'
    });
  }

  if (input.tactics.some((t) => t.toLowerCase().includes('isolation')) || /(do not tell|confidential|don\'t disconnect|lock)/.test(lower)) {
    score += 20;
    indicators.push({
      id: 'da-isolation',
      label: 'Victim Isolation & Secrecy Mandate',
      severity: 'high',
      detail: 'Pressuring the target not to hang up or consult family is a hallmark of digital arrest coercion.'
    });
  }

  if (input.tactics.some((t) => t.toLowerCase().includes('aadhaar')) || /(aadhaar|pan|bank balance|statement)/.test(lower)) {
    score += 16;
    indicators.push({
      id: 'da-pii',
      label: 'Sensitive Identity & Financial Probing',
      severity: 'medium',
      detail: 'Harvests government ID numbers and live savings balances to tailor extortion amounts.'
    });
  }

  if (indicators.length === 0) {
    indicators.push({
      id: 'da-low',
      label: 'No Video Coercion or Transfer Indicators',
      severity: 'low',
      detail: 'Scenario does not match active digital arrest extortion scripts, though written notices should still be verified locally.'
    });
  }

  const boundedScore = Math.min(99, Math.max(6, score));
  const riskLevel = classifyScore(boundedScore);

  return {
    id: makeScanId(),
    category: 'Digital Arrest',
    target: `${input.claimedAgency} (${input.channel})`,
    channelOrSource: input.channel,
    riskLevel,
    riskScore: boundedScore,
    summary:
      riskLevel === 'High Risk'
        ? 'High-confidence Digital Arrest scam pattern detected. Law enforcement agencies never conduct video-call arrests or request verification transfers.'
        : riskLevel === 'Suspicious'
          ? 'Several impersonation cues detected. Do not share IDs or money; verify independently through official local channels.'
          : 'Low coercion risk indicated in this demonstration input. Always verify physical notices at your local police station.',
    indicators,
    recommendations:
      riskLevel === 'Low Risk'
        ? [
            'Verify any physical summons directly at your local police station or with legal counsel.',
            'Never share OTPs or transfer money to validate identity.'
          ]
        : [
            'Hang up the call immediately—do not stay on camera to "prove innocence".',
            'Never transfer money to any "RBI verification", "court escrow", or "safe" account.',
            'Call 1930 (National Cyber Crime Helpline) and report caller numbers at cybercrime.gov.in.'
          ],
    createdAt: new Date().toISOString(),
    isSampleDemonstration: true,
    analysisEngine: 'Client Demonstration Engine'
  };
}

export async function analyzeMaliciousAppDemo(input: MaliciousAppInput): Promise<ScanRecord> {
  if (input.simulateError) {
    await delay(500);
    throw new Error('Simulated analyzer error during permission heuristic audit. Please retry.');
  }

  // Analysis endpoints (/api/v1/analyze/*) are not implemented on Flask yet.
  await delay(650);

  const indicators: IndicatorFlag[] = [];
  let score = 8;

  if (input.installSource !== 'Google Play / App Store') {
    score += 32;
    indicators.push({
      id: 'ma-sideload',
      label: 'Unofficial Sideload Distribution Channel',
      severity: 'high',
      detail: `Obtained via "${input.installSource}", bypassing store review and Play Protect signing checks.`
    });
  }

  const perms = new Set(input.permissions);
  if (perms.has('BIND_ACCESSIBILITY_SERVICE') && perms.has('READ_SMS')) {
    score += 36;
    indicators.push({
      id: 'ma-toxic-pair',
      label: 'Toxic Permission Combination (Accessibility + Read SMS)',
      severity: 'high',
      detail: 'Allows silent OTP interception combined with automated screen reading and tap injection.'
    });
  } else {
    if (perms.has('BIND_ACCESSIBILITY_SERVICE')) {
      score += 25;
      indicators.push({
        id: 'ma-a11y',
        label: 'Privileged Accessibility Service Request',
        severity: 'high',
        detail: 'Accessibility access can read text inside banking apps and perform clicks without user consent.'
      });
    }
    if (perms.has('READ_SMS')) {
      score += 20;
      indicators.push({
        id: 'ma-sms',
        label: 'SMS / OTP Read Access',
        severity: 'medium',
        detail: 'Exposes banking one-time passwords and transactional SMS alerts.'
      });
    }
  }

  if (perms.has('SYSTEM_ALERT_WINDOW') || perms.has('MEDIA_PROJECTION')) {
    score += 20;
    indicators.push({
      id: 'ma-overlay',
      label: 'Overlay / Screen Capture Capability',
      severity: 'medium',
      detail: 'Can draw fake login overlays over banking apps or stream PIN entries to remote operators.'
    });
  }

  if (perms.has('DEVICE_ADMIN') || perms.has('REQUEST_INSTALL_PACKAGES')) {
    score += 20;
    indicators.push({
      id: 'ma-admin',
      label: 'Persistence & Secondary Payload Privilege',
      severity: 'high',
      detail: 'Device Admin blocks easy uninstallation; Install Packages allows dropping additional malware.'
    });
  }

  if (/(kyc|update|helper|challan|invite|support|loan).*\.(apk)?/i.test(input.packageId) || input.packageId.endsWith('.apk')) {
    score += 14;
    indicators.push({
      id: 'ma-pkg',
      label: 'Deceptive Package Naming Pattern',
      severity: 'medium',
      detail: 'Package identifier mimics utility/KYC update lures commonly seen in WhatsApp APK campaigns.'
    });
  }

  if (indicators.length === 0) {
    indicators.push({
      id: 'ma-safe',
      label: 'Scoped Official-Store Footprint',
      severity: 'low',
      detail: 'Installed from an official store with minimal, purpose-appropriate permissions.'
    });
  }

  const boundedScore = Math.min(98, Math.max(6, score));
  const riskLevel = classifyScore(boundedScore);

  return {
    id: makeScanId(),
    category: 'Malicious App',
    target: `${input.appName} (${input.packageId})`,
    channelOrSource: input.installSource,
    riskLevel,
    riskScore: boundedScore,
    summary:
      riskLevel === 'High Risk'
        ? 'Demonstration permission audit flagged high-risk sideloading and credential-interception privileges typical of banking trojans.'
        : riskLevel === 'Suspicious'
          ? 'Elevated permission surface detected. Confirm publisher legitimacy before retaining on any device with banking apps.'
          : 'Demonstration check indicates a low-risk permission footprint consistent with standard store utilities.',
    indicators,
    recommendations:
      riskLevel === 'Low Risk'
        ? [
            'Keep Play Protect / OS security updates active and review permissions periodically.',
            'Verify developer name matches the official organization.'
          ]
        : [
            'Do not install APK files delivered via messaging apps, SMS links, or unknown websites.',
            'Revoke Accessibility Service, Device Admin, and Overlay permissions before uninstalling.',
            'If already installed on a primary device, disconnect network access and change banking credentials from a clean device.'
          ],
    createdAt: new Date().toISOString(),
    isSampleDemonstration: true,
    analysisEngine: 'Client Demonstration Engine'
  };
}
