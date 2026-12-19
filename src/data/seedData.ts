import { AwarenessModule, QuizQuestion, ScanRecord } from '../types/cyber';

export const HERO_IMAGE_PATH = '/src/assets/images/hero_cybershield_command_1794745342174.jpg';
export const PHISHING_IMAGE_PATH = '/src/assets/images/awareness_phishing_brief_1794745343459.jpg';
export const DIGITAL_ARREST_IMAGE_PATH = '/src/assets/images/awareness_digital_arrest_1794745343089.jpg';
export const APP_SANDBOX_IMAGE_PATH = '/src/assets/images/awareness_app_sandbox_1794745343354.jpg';

export const INITIAL_SCAN_HISTORY: ScanRecord[] = [
  {
    id: 'SCN-2026-1048',
    category: 'Phishing',
    target: 'https://hdfc-kyc-verify-portal.secure-login-update.xyz/auth',
    channelOrSource: 'URL / Link Inspection',
    riskLevel: 'High Risk',
    riskScore: 91,
    summary:
      'Sample URL exhibits lookalike banking brand spoofing combined with a high-risk disposable TLD (.xyz) and credential-harvesting path keywords.',
    indicators: [
      {
        id: 'ind-1',
        label: 'Lookalike Brand Impersonation',
        severity: 'high',
        detail: 'Contains "hdfc" and "kyc-verify" inside an unrelated third-party domain.'
      },
      {
        id: 'ind-2',
        label: 'High-Risk TLD & Multi-Hyphen Host',
        severity: 'high',
        detail: 'Uses .xyz extension and chained hyphens typical of short-lived phishing infrastructure.'
      },
      {
        id: 'ind-3',
        label: 'Credential Harvest Path Cue',
        severity: 'medium',
        detail: 'Path segment "/auth" paired with "secure-login-update" mimics bank authentication.'
      }
    ],
    recommendations: [
      'Do not enter banking credentials, customer IDs, or OTPs on unverified domains.',
      'Open your bank only through its official mobile app or manually typed domain.',
      'Report suspicious links to your bank fraud desk and national cybercrime portal.'
    ],
    createdAt: '2026-11-14T18:42:00Z',
    isSampleDemonstration: true,
    analysisEngine: 'Client Demonstration Engine'
  },
  {
    id: 'SCN-2026-1047',
    category: 'Digital Arrest',
    target: 'CBI / Customs Narcotics Parcel Video Call',
    channelOrSource: 'WhatsApp Video Call',
    riskLevel: 'High Risk',
    riskScore: 96,
    summary:
      'Classic "Digital Arrest" coercion pattern combining fake customs contraband claims, forced camera surveillance, and demand for an escrow clearance transfer.',
    indicators: [
      {
        id: 'ind-da-1',
        label: 'False Video-Call Detention Claim',
        severity: 'high',
        detail: 'Law enforcement agencies never place citizens under "digital arrest" over WhatsApp or Skype.'
      },
      {
        id: 'ind-da-2',
        label: 'Financial Escrow / Verification Demand',
        severity: 'high',
        detail: 'Requests immediate transfer to an "RBI safe account" or verification UPI handle.'
      },
      {
        id: 'ind-da-3',
        label: 'Social Isolation Instruction',
        severity: 'high',
        detail: 'Pressures victim not to disconnect the call or inform family members.'
      }
    ],
    recommendations: [
      'Disconnect the video or voice call immediately without transferring any funds.',
      'Do not share Aadhaar, PAN, passport photos, or live bank balances on video.',
      'Verify any genuine legal summons in person at your local police station or call 1930.'
    ],
    createdAt: '2026-11-14T15:10:00Z',
    isSampleDemonstration: true,
    analysisEngine: 'Client Demonstration Engine'
  },
  {
    id: 'SCN-2026-1046',
    category: 'Malicious App',
    target: 'InstantCash KYC Helper (com.instant.kyc.assist)',
    channelOrSource: 'WhatsApp / Direct APK Link',
    riskLevel: 'High Risk',
    riskScore: 89,
    summary:
      'Sideloaded APK pattern requesting Accessibility Service together with SMS Read and Overlay permissions—a high-risk combination for OTP theft and screen hijacking.',
    indicators: [
      {
        id: 'ind-ma-1',
        label: 'Unofficial Sideload Distribution',
        severity: 'high',
        detail: 'Distributed outside official app stores via direct APK download link.'
      },
      {
        id: 'ind-ma-2',
        label: 'Toxic Permission Triad',
        severity: 'high',
        detail: 'Requests Accessibility Service + Read SMS + Draw Over Apps, enabling automated OTP capture.'
      }
    ],
    recommendations: [
      'Never install APK files received via WhatsApp, Telegram, or SMS links.',
      'Disable "Install unknown apps" in Android settings and revoke Accessibility access for unknown apps.',
      'Run Google Play Protect and change banking passwords from a clean device if already installed.'
    ],
    createdAt: '2026-11-13T11:25:00Z',
    isSampleDemonstration: true,
    analysisEngine: 'Client Demonstration Engine'
  },
  {
    id: 'SCN-2026-1045',
    category: 'Phishing',
    target: 'SMS: "Your electricity meter will disconnect tonight at 9:30 PM..."',
    channelOrSource: 'Email / SMS Message',
    riskLevel: 'High Risk',
    riskScore: 84,
    summary:
      'Urgency-driven utility disconnection scam coercing recipients to call a personal mobile number or install remote-support software.',
    indicators: [
      {
        id: 'ind-ph-4',
        label: 'Artificial Same-Day Deadline',
        severity: 'high',
        detail: 'Threatens immediate service cutoff within hours to bypass rational verification.'
      },
      {
        id: 'ind-ph-5',
        label: 'Personal Callback / Payment Redirection',
        severity: 'medium',
        detail: 'Directs user outside official utility billing portals.'
      }
    ],
    recommendations: [
      'Check bill status strictly inside your official electricity board portal or trusted payment app.',
      'Never call mobile numbers listed inside unexpected disconnection SMS alerts.'
    ],
    createdAt: '2026-11-12T20:05:00Z',
    isSampleDemonstration: true,
    analysisEngine: 'Client Demonstration Engine'
  },
  {
    id: 'SCN-2026-1044',
    category: 'Malicious App',
    target: 'QuickSupport Remote Viewer (com.support.remote.assist)',
    channelOrSource: 'Third-Party Site',
    riskLevel: 'Suspicious',
    riskScore: 62,
    summary:
      'Remote screen-casting utility requested during an unsolicited support call poses elevated social-engineering risk if paired with financial apps.',
    indicators: [
      {
        id: 'ind-ma-3',
        label: 'Screen Recording & Overlay Capability',
        severity: 'medium',
        detail: 'Allows an external caller to view banking PINs, OTP notifications, and UPI flows.'
      },
      {
        id: 'ind-ma-4',
        label: 'Third-Party Mirror Source',
        severity: 'medium',
        detail: 'Installed from an unverified web mirror rather than a signed official store listing.'
      }
    ],
    recommendations: [
      'Never install screen-sharing tools at the request of customer support callers.',
      'Uninstall remote assistance utilities immediately after legitimate IT sessions.'
    ],
    createdAt: '2026-11-11T09:18:00Z',
    isSampleDemonstration: true,
    analysisEngine: 'Client Demonstration Engine'
  },
  {
    id: 'SCN-2026-1043',
    category: 'Digital Arrest',
    target: 'TRAI Automated SIM Deactivation Notice',
    channelOrSource: 'Automated IVR Call',
    riskLevel: 'Suspicious',
    riskScore: 71,
    summary:
      'Automated robocall impersonating telecom regulators ("Press 9 to speak to officer") commonly serves as the entry funnel into digital arrest impersonation.',
    indicators: [
      {
        id: 'ind-da-4',
        label: 'Regulator Impersonation Robocall',
        severity: 'high',
        detail: 'Telecom authorities do not disconnect all SIM cards via interactive "Press 9" IVR warnings.'
      }
    ],
    recommendations: [
      'Hang up on automated SIM-suspension threats and verify status via your carrier’s official app.',
      'Report spoofed numbers on the Sanchar Saathi / Chakshu portal.'
    ],
    createdAt: '2026-11-10T16:40:00Z',
    isSampleDemonstration: true,
    analysisEngine: 'Client Demonstration Engine'
  },
  {
    id: 'SCN-2026-1042',
    category: 'Phishing',
    target: 'https://www.rbi.org.in/Scripts/FAQView.aspx',
    channelOrSource: 'URL / Link Inspection',
    riskLevel: 'Low Risk',
    riskScore: 8,
    summary:
      'URL matches an official .org.in institutional domain over HTTPS with no credential-harvesting redirects or deceptive lookalike tokens.',
    indicators: [
      {
        id: 'ind-ph-6',
        label: 'Verified Institutional Domain Structure',
        severity: 'low',
        detail: 'HTTPS protocol on standard institutional domain without suspicious subdomains.'
      }
    ],
    recommendations: [
      'Confirm the address bar shows exact spelling and a valid TLS certificate before entering data.'
    ],
    createdAt: '2026-11-09T14:12:00Z',
    isSampleDemonstration: true,
    analysisEngine: 'Client Demonstration Engine'
  },
  {
    id: 'SCN-2026-1041',
    category: 'Malicious App',
    target: 'Authenticator Pro (com.authentic.totp.vault)',
    channelOrSource: 'Google Play / App Store',
    riskLevel: 'Low Risk',
    riskScore: 14,
    summary:
      'Minimal permission footprint from an official store listing; requests only camera permission for QR code enrollment.',
    indicators: [
      {
        id: 'ind-ma-5',
        label: 'Scoped Camera-Only Request',
        severity: 'low',
        detail: 'No SMS, Accessibility, or Device Admin privileges requested.'
      }
    ],
    recommendations: [
      'Keep automatic store updates enabled and verify developer publisher identity before installing.'
    ],
    createdAt: '2026-11-08T10:30:00Z',
    isSampleDemonstration: true,
    analysisEngine: 'Client Demonstration Engine'
  }
];

export const PHISHING_PRESETS = [
  {
    label: 'Bank KYC Urgent Link',
    mode: 'url' as const,
    content: 'http://sbi-yono-kyc-update.account-verify-24x7.top/login?session=expired',
    senderContext: 'SMS from +91-98XXX-XXXXX'
  },
  {
    label: 'Fake Delivery Customs SMS',
    mode: 'message' as const,
    content:
      'URGENT: Your parcel #IN88412 is held at customs due to incomplete address. Pay Rs 49 re-delivery fee immediately within 2 hours at http://indiapost-track-fee.cfd/pay or parcel will be returned.',
    senderContext: 'Unverified 10-digit SMS sender'
  },
  {
    label: 'Official Portal Reference',
    mode: 'url' as const,
    content: 'https://cybercrime.gov.in/Webform/Accept.aspx',
    senderContext: 'Bookmarked official portal'
  }
];

export const DIGITAL_ARREST_PRESETS = [
  {
    label: 'Fake Customs & Narcotics Video Call',
    claimedAgency: 'Narcotics / Customs & Mumbai Cyber Cell',
    channel: 'WhatsApp Video Call',
    transcript:
      'A courier parcel in your name containing illegal passports and MDMA was seized at airport customs. Your Aadhaar is linked to money laundering. Stay on this Skype/WhatsApp video call under digital arrest, do not tell anyone, and transfer Rs 2,50,000 to our RBI verification escrow account for clearance.',
    tactics: [
      'Threatened immediate arrest or warrant',
      'Demanded camera stay on / isolation from family',
      'Requested escrow, security deposit, or RBI verification transfer',
      'Asked for Aadhaar, PAN, or live bank balance on screen'
    ]
  },
  {
    label: 'Telecom SIM Suspension Funnel',
    claimedAgency: 'Telecom Authority (TRAI / DoT)',
    channel: 'Automated IVR Call',
    transcript:
      'Your mobile number will be disconnected in 2 hours due to illegal advertising complaints registered in Delhi. Press 9 now to connect to our investigating cyber officer and record your statement.',
    tactics: ['Threatened immediate arrest or warrant']
  },
  {
    label: 'Written Physical Police Summons Check',
    claimedAgency: 'Local Police Station Notice',
    channel: 'Physical Written Notice',
    transcript:
      'Received a signed physical notice requesting appearance at the local police station during daytime hours regarding a witness inquiry. No money, OTP, or video call was requested.',
    tactics: []
  }
];

export const MALICIOUS_APP_PRESETS = [
  {
    label: 'Fake Loan & KYC APK',
    appName: 'FastCredit KYC Update',
    packageId: 'com.fastcredit.kyc.update.apk',
    installSource: 'WhatsApp / Direct APK Link',
    permissions: [
      'READ_SMS',
      'BIND_ACCESSIBILITY_SERVICE',
      'SYSTEM_ALERT_WINDOW',
      'READ_CONTACTS',
      'REQUEST_INSTALL_PACKAGES'
    ]
  },
  {
    label: 'Screen-Share Support Trap',
    appName: 'Bank Support Screen Helper',
    packageId: 'com.helpdesk.screen.mirror',
    installSource: 'SMS Shortlink',
    permissions: ['SYSTEM_ALERT_WINDOW', 'MEDIA_PROJECTION', 'READ_SMS']
  },
  {
    label: 'Standard QR Scanner',
    appName: 'CleanScan QR Utility',
    packageId: 'org.cleanscan.qr',
    installSource: 'Google Play / App Store',
    permissions: ['CAMERA']
  }
];

export const AWARENESS_MODULES: AwarenessModule[] = [
  {
    id: 'mod-digital-arrest',
    title: 'Anatomy of Digital Arrest Scams',
    category: 'Digital Arrest',
    readTime: '6 min read',
    difficulty: 'Critical Alert',
    summary:
      'Understand how scammers stage fake police stations on video calls, fabricate arrest warrants, and exploit panic to coerce escrow transfers.',
    imageUrl: DIGITAL_ARREST_IMAGE_PATH,
    realWorldAnatomy:
      'The scam typically starts with an automated IVR call claiming your phone number or an intercepted courier parcel is linked to illegal goods. The caller transfers you to a fake "Cyber Crime" or "CBI" officer over WhatsApp or Skype wearing a uniform in front of an agency backdrop. Victims are told they are under "Digital Arrest" and forbidden from hanging up or speaking to family while pressured to wire savings into a "verification account".',
    redFlags: [
      'Any claim of "digital arrest", "virtual custody", or remote interrogation over WhatsApp, Skype, or Zoom.',
      'Instructions to keep your camera on continuously and not inform family or colleagues.',
      'Demands to transfer money to an "RBI safe custody account", "court escrow", or personal UPI ID to prove innocence.',
      'PDF "warrants" or "freezing orders" sent over messaging apps featuring mismatched seals or urgent deadlines.'
    ],
    verificationSteps: [
      'Remember the legal rule: Indian law enforcement and courts never conduct arrests or bail settlements over video calls.',
      'Disconnect the call immediately and call a trusted family member or colleague.',
      'Visit your nearest police station physically if you genuinely wish to check whether any complaint exists.'
    ],
    emergencyActions: [
      'Call the National Cyber Crime Helpline 1930 immediately if any bank transfer occurred.',
      'File a report at cybercrime.gov.in with caller numbers, screenshots, and transaction UTR references.',
      'Contact your bank’s fraud helpline to freeze outgoing transfers and secure compromised accounts.'
    ]
  },
  {
    id: 'mod-phishing-urls',
    title: 'Dissecting Deceptive Phishing Links & SMS',
    category: 'Phishing',
    readTime: '5 min read',
    difficulty: 'Foundational',
    summary:
      'Learn to inspect domain hierarchy, punycode lookalikes, and artificial urgency triggers used in banking and delivery smishing.',
    imageUrl: PHISHING_IMAGE_PATH,
    realWorldAnatomy:
      'Attackers register inexpensive domains containing recognizable brand names as subdomains or hyphenated prefixes (for example, bank-kyc-update.secure-portal.xyz). Even when a link displays HTTPS with a padlock icon, the padlock only confirms encrypted transit to the attacker’s server—not legitimacy of the organization.',
    redFlags: [
      'Brand names placed inside subdomains or chained with hyphens (e.g., mybank-alert.verify-domain.top).',
      'URL shorteners (bit.ly, tinyurl, or obscure .cfd/.xyz/.top domains) used in banking or tax messages.',
      'Extreme urgency: "Account frozen in 2 hours", "Electricity cut tonight at 9:30 PM", or "Claim refund before midnight".',
      '10-digit personal mobile numbers sending official-sounding utility or bank warnings.'
    ],
    verificationSteps: [
      'Read the domain strictly right-to-left before the first single slash (/) to locate the true registered root domain.',
      'Never click login links inside SMS or email; open the official bookmarked URL or official mobile app instead.',
      'Cross-check sender headers against your bank’s verified DLT/shortcode format.'
    ],
    emergencyActions: [
      'If you entered credentials on a suspected link, change your password and PIN from a separate trusted device.',
      'Enable app-based or hardware MFA and review recent logged-in sessions.',
      'Forward phishing SMS messages to your carrier spam reporting line or cybercrime portal.'
    ]
  },
  {
    id: 'mod-malicious-apks',
    title: 'Recognizing Malicious APKs & Toxic Permissions',
    category: 'Malicious Apps',
    readTime: '5 min read',
    difficulty: 'Critical Alert',
    summary:
      'Identify banking trojans disguised as wedding invites, e-challan receipts, or KYC update APKs shared on messaging apps.',
    imageUrl: APP_SANDBOX_IMAGE_PATH,
    realWorldAnatomy:
      'Fraudsters frequently send Android APK files over WhatsApp disguised as "RTO Traffic Challan.apk", "Wedding Invitation.apk", or "Bank KYC Update.apk". Once sideloaded, the app requests Accessibility Service and Read SMS permissions, silently forwarding banking OTPs and hiding notifications while executing background transfers.',
    redFlags: [
      'Receiving an executable .apk file inside WhatsApp, Telegram, or SMS pretending to be a document, ticket, or invitation.',
      'A utility or document viewer requesting Accessibility Service, Device Administrator, or Read SMS permissions.',
      'Prompts asking you to enable "Allow from this source" / "Install unknown apps" in Android settings.'
    ],
    verificationSteps: [
      'Check the file extension carefully—official invitations, challans, and statements are never .apk installers.',
      'Install financial and utility apps exclusively from Google Play Store or Apple App Store.',
      'Inspect requested permissions before tapping Allow; deny SMS and Accessibility for any non-assistive app.'
    ],
    emergencyActions: [
      'Switch the phone to Airplane Mode immediately if a suspicious APK was installed and started behaving erratically.',
      'Boot into Safe Mode to revoke Device Admin / Accessibility privileges and uninstall the unknown package.',
      'Call your bank from another phone to temporarily freeze netbanking and UPI until the device is cleaned.'
    ]
  },
  {
    id: 'mod-screen-share',
    title: 'Screen-Sharing & Remote Support Social Engineering',
    category: 'Malicious Apps',
    readTime: '4 min read',
    difficulty: 'Intermediate',
    summary:
      'How fake customer care agents abuse legitimate remote desktop apps to watch OTPs and approve silent transactions.',
    imageUrl: APP_SANDBOX_IMAGE_PATH,
    realWorldAnatomy:
      'Victims searching online for a bank, courier, or airline helpline number often encounter SEO-poisoned fake support numbers. The fraudster asks the caller to install a screen-sharing app to "process a Rs 10 refund" or "verify KYC", then observes every digit typed—including UPI PINs and SMS OTPs.',
    redFlags: [
      'Support agents asking you to install AnyDesk, TeamViewer, RustDesk, or screen-mirroring utilities.',
      'Requests to share a 9-digit remote session code or scan a QR code to "receive" a refund.',
      'Asking you to open your banking app while screen sharing is active.'
    ],
    verificationSteps: [
      'Obtain customer care numbers only from the back of your physical card or the official app/website.',
      'Remember: receiving money via UPI or cards never requires entering your UPI PIN or sharing your screen.'
    ],
    emergencyActions: [
      'Force-close the remote support app and revoke screen-casting permissions immediately.',
      'Uninstall the remote tool and notify your bank if any financial app was opened during the session.'
    ]
  },
  {
    id: 'mod-account-hygiene',
    title: 'Zero-Trust Account & OTP Hygiene',
    category: 'Account Hygiene',
    readTime: '4 min read',
    difficulty: 'Foundational',
    summary:
      'Practical daily safeguards for SIM-lock protection, passkeys, UPI limits, and multi-device session audits.',
    imageUrl: HERO_IMAGE_PATH,
    realWorldAnatomy:
      'Many account takeovers succeed not through complex exploits, but through reused passwords, unmonitored email forwarding rules, or weak SIM-PIN settings. Layered account hygiene dramatically reduces blast radius even if one credential leaks.',
    redFlags: [
      'Unexpected "SIM swapped" or sudden loss of mobile network bars during banking alerts.',
      'Unrecognized email forwarding rules or newly registered trusted devices.',
      'Using identical passwords across primary email, social media, and banking logins.'
    ],
    verificationSteps: [
      'Use unique passphrases via a password manager and enable app-based TOTP or passkeys on primary email.',
      'Set daily transaction caps on UPI and netbanking accounts matching typical spending.',
      'Enable SIM PIN lock and biometric lock on financial applications.'
    ],
    emergencyActions: [
      'Contact your telecom provider immediately if your SIM unexpectedly loses signal ("No Service").',
      'Revoke active sessions across Google/Apple/Microsoft accounts and rotate master email passwords.'
    ]
  },
  {
    id: 'mod-upi-qr',
    title: 'UPI Collect Requests & QR Code Scams',
    category: 'Phishing',
    readTime: '4 min read',
    difficulty: 'Foundational',
    summary:
      'Spot deceptive "collect" prompts and marketplace buyer tricks that reverse payment flows.',
    imageUrl: PHISHING_IMAGE_PATH,
    realWorldAnatomy:
      'On online classifieds, buyers claim they want to pay an advance by sending a QR code or a UPI Collect request, telling the seller to enter their UPI PIN to "receive" the amount. Entering a UPI PIN always authorizes an outgoing debit, never an incoming credit.',
    redFlags: [
      'Receiving a QR code or "Pay" notification when someone claims they are sending you money.',
      'Labels reading "Accept to Receive Rs 5,000" masked inside a merchant collect prompt.'
    ],
    verificationSteps: [
      'Pause and read whether the screen says "Paying" or "Receiving" before entering a UPI PIN.',
      'Never scan a QR code or enter a PIN to receive funds.'
    ],
    emergencyActions: [
      'Decline unknown collect requests and block the sender inside the UPI app.',
      'Report unauthorized debits immediately to your bank and helpline 1930.'
    ]
  }
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    category: 'Digital Arrest',
    scenario:
      'You receive a WhatsApp video call from someone in a police uniform claiming a parcel with your Aadhaar contains contraband, and warns you are under "Digital Arrest" until you transfer a security deposit.',
    question: 'What is the safest and legally accurate response?',
    options: [
      'Stay on video call so they know you are innocent and negotiate a smaller verification deposit',
      'Hang up immediately, do not transfer any money, and verify independently with local police or 1930',
      'Share a photo of your Aadhaar and bank statement to speed up clearance',
      'Install the verification app they send to prove your phone is clean'
    ],
    correctIndex: 1,
    explanation:
      'Law enforcement agencies never conduct "digital arrests" over WhatsApp/Skype or demand money transfers for verification. Hanging up immediately breaks the social-engineering coercion.'
  },
  {
    id: 'q2',
    category: 'Phishing',
    scenario:
      'An SMS reads: "Dear Customer, your bank KYC expires in 2 hours. Update immediately at https://mybank-kyc.secure-portal-update.xyz/login to avoid freeze."',
    question: 'Which detail most clearly reveals this URL is a phishing link?',
    options: [
      'It uses HTTPS instead of HTTP',
      'The true root domain is secure-portal-update.xyz rather than the bank’s official domain',
      'It contains the word "login" in the URL path',
      'The SMS mentions KYC verification'
    ],
    correctIndex: 1,
    explanation:
      'Attackers place trusted brand words ("mybank-kyc") as a subdomain or prefix before a disposable root domain (.xyz). HTTPS only encrypts traffic to the attacker’s server.'
  },
  {
    id: 'q3',
    category: 'Malicious Apps',
    scenario:
      'A friend’s compromised WhatsApp account sends a file named "Marriage_Invitation_Card.apk" (4.2 MB) and asks you to open it to see the venue.',
    question: 'Why should you refuse to open this file?',
    options: [
      'Wedding cards are always larger than 10 MB',
      'An .apk file is an Android application installer, not a document or image, and can silently steal SMS OTPs',
      'WhatsApp compresses .apk files and corrupts the venue map',
      'Only iPhones can safely open .apk wedding invitations'
    ],
    correctIndex: 1,
    explanation:
      'Real invitations or traffic challans are PDFs or images, never .apk files. Sideloading disguised APKs is a major vector for banking trojans and OTP-stealing malware.'
  },
  {
    id: 'q4',
    category: 'Malicious Apps',
    scenario:
      'You download a "PDF Bill Viewer" from a third-party website. Upon launch, it asks for Accessibility Service and Read SMS permissions.',
    question: 'Why is granting Accessibility Service + Read SMS to an unverified utility extremely dangerous?',
    options: [
      'It slows down your screen refresh rate',
      'It enables the app to read incoming OTPs, inspect screen content, and simulate taps inside banking apps',
      'It automatically deletes your Wi-Fi passwords',
      'It converts your PDF files into encrypted archives'
    ],
    correctIndex: 1,
    explanation:
      'Combining Accessibility Service with Read SMS lets malicious apps intercept one-time passcodes and perform automated overlay or tap-jacking attacks on financial apps.'
  },
  {
    id: 'q5',
    category: 'Digital Arrest',
    scenario:
      'An automated IVR call states: "Your mobile number will be disconnected in 2 hours due to illegal usage. Press 9 to speak with the Telecom Cyber Officer."',
    question: 'What tactic is this robocall employing?',
    options: [
      'Standard telecom billing reminder',
      'Fear-based authority impersonation designed to funnel victims into a scammer call center',
      'Mandatory annual SIM KYC renewal',
      'Network tower upgrade notification'
    ],
    correctIndex: 1,
    explanation:
      'Regulators do not threaten immediate whole-SIM disconnection via "Press 9" robocalls. This is the primary entry funnel used to hand victims off to fake police officers.'
  },
  {
    id: 'q6',
    category: 'Phishing',
    scenario:
      'A buyer on a marketplace claims they sent Rs 8,000 for your listing and sends a QR code saying "Scan and enter your UPI PIN to receive the money in your bank."',
    question: 'What happens if you scan the QR code and enter your UPI PIN?',
    options: [
      'The Rs 8,000 is credited instantly to your account',
      'Money is debited from your bank account because a UPI PIN only authorizes outgoing payments',
      'Your UPI ID gets verified for higher limits',
      'Nothing happens unless you tap "Pay" twice'
    ],
    correctIndex: 1,
    explanation:
      'Entering a UPI PIN is strictly required to authorize money leaving your account—never to receive incoming funds.'
  },
  {
    id: 'q7',
    category: 'Phishing',
    scenario:
      'You get an email warning that your corporate cloud password will expire tonight, with a button linking to http://198.51.100.42/owa/login.',
    question: 'What is the primary red flag in the destination link?',
    options: [
      'It uses a raw IPv4 address instead of your organization’s verified domain name',
      'It mentions "owa" in the path',
      'Password expiration notices are never sent by IT teams',
      'The port number is omitted'
    ],
    correctIndex: 0,
    explanation:
      'Legitimate enterprise login portals use verified organization domains with TLS certificates, not raw IPv4 host addresses over unencrypted HTTP.'
  },
  {
    id: 'q8',
    category: 'Digital Arrest',
    scenario:
      'During a fake enforcement call, the caller instructs you: "Lock your room door, keep your camera facing you, and do not message your spouse because this is a confidential national security probe."',
    question: 'Why do digital arrest scammers insist on strict isolation?',
    options: [
      'To improve video call audio bandwidth',
      'To prevent a calm third party from spotting the scam and interrupting panic-driven compliance',
      'Because court rules ban family members from watching video calls',
      'To verify your home Wi-Fi IP address'
    ],
    correctIndex: 1,
    explanation:
      'Isolation prevents victims from consulting family, friends, or real authorities who would immediately recognize that "digital arrest" is a fabrication.'
  },
  {
    id: 'q9',
    category: 'Malicious Apps',
    scenario:
      'A "bank refund agent" you found via search engine asks you to install a remote screen-sharing tool and read out the 9-digit session code.',
    question: 'Why must you decline screen-sharing requests during financial support calls?',
    options: [
      'Remote apps drain mobile battery rapidly',
      'The caller can watch your screen, view OTP notifications, and guide you into approving unauthorized transfers',
      'Screen sharing disables your mobile carrier voice network',
      'It voids your smartphone hardware warranty'
    ],
    correctIndex: 1,
    explanation:
      'Legitimate banks never require remote screen control over your personal phone to process refunds or KYC updates.'
  },
  {
    id: 'q10',
    category: 'Phishing',
    scenario:
      'Your friend accidentally clicked a phishing link and entered their bank login and OTP, then noticed an unauthorized UPI debit 2 minutes later.',
    question: 'What is the highest-priority immediate step?',
    options: [
      'Wait 24 hours to see if the bank reverses it automatically',
      'Call your bank fraud helpline and National Cyber Crime Helpline 1930 immediately to freeze funds, then secure the account',
      'Reply to the phishing SMS asking them to refund the amount',
      'Factory reset the router before contacting the bank'
    ],
    correctIndex: 1,
    explanation:
      'Speed is critical during the "golden hour" of financial fraud. Calling 1930 and your bank immediately maximizes the chance of placing a hold on transferred funds.'
  }
];
