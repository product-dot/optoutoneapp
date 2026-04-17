/**
 * DIY DMCA notice helpers — templates follow common U.S. DMCA (17 U.S.C. Section 512(c)) form structure.
 * Not legal advice; users should review with counsel for their situation.
 */

export type DmcaField = {
  id: string;
  label: string;
  placeholder: string;
  multiline?: boolean;
  required?: boolean;
};

export type DmcaPlatform = {
  id: string;
  name: string;
  shortName: string;
  /** Shown in letter + optional help URL */
  agentNote: string;
  supportUrl?: string;
};

export const DMCA_PLATFORMS: DmcaPlatform[] = [
  {
    id: "youtube",
    name: "YouTube",
    shortName: "YouTube",
    agentNote: "Google LLC / YouTube",
    supportUrl: "https://support.google.com/youtube/answer/2807622",
  },
  {
    id: "instagram",
    name: "Instagram",
    shortName: "Instagram",
    agentNote: "Meta Platforms, Inc. / Instagram",
    supportUrl: "https://help.instagram.com/contact/372592679366036",
  },
  {
    id: "facebook",
    name: "Facebook",
    shortName: "Facebook",
    agentNote: "Meta Platforms, Inc. / Facebook",
    supportUrl: "https://www.facebook.com/help/instagram/contact/372592679366036",
  },
  {
    id: "x",
    name: "X (Twitter)",
    shortName: "X",
    agentNote: "X Corp.",
    supportUrl: "https://help.x.com/en/forms/dmca",
  },
  {
    id: "tiktok",
    name: "TikTok",
    shortName: "TikTok",
    agentNote: "TikTok Inc.",
    supportUrl: "https://www.tiktok.com/legal/copyright-policy",
  },
  {
    id: "reddit",
    name: "Reddit",
    shortName: "Reddit",
    agentNote: "Reddit, Inc.",
    supportUrl: "https://www.redditinc.com/policies/copyright-infringement-notice",
  },
  {
    id: "linkedin",
    name: "LinkedIn",
    shortName: "LinkedIn",
    agentNote: "LinkedIn Corporation",
    supportUrl: "https://www.linkedin.com/legal/copyright-policy",
  },
  {
    id: "pinterest",
    name: "Pinterest",
    shortName: "Pinterest",
    agentNote: "Pinterest Inc.",
    supportUrl: "https://policy.pinterest.com/en/copyright",
  },
  {
    id: "amazon",
    name: "Amazon",
    shortName: "Amazon",
    agentNote: "Amazon.com, Inc.",
    supportUrl: "https://www.amazon.com/gp/help/customer/display.html?nodeId=201014600",
  },
  {
    id: "etsy",
    name: "Etsy",
    shortName: "Etsy",
    agentNote: "Etsy, Inc.",
    supportUrl: "https://www.etsy.com/legal/ip-reporting",
  },
  {
    id: "google-search",
    name: "Google Search / Web",
    shortName: "Google Search",
    agentNote: "Google LLC (Search / web results)",
    supportUrl: "https://support.google.com/legal/troubleshooter/1114905",
  },
  {
    id: "other",
    name: "Other / Generic",
    shortName: "service provider",
    agentNote: "the service provider / website operator",
  },
];

/** Shared fields shown one section at a time in the wizard (step 3). */
export const DMCA_FIELD_STEPS: { title: string; fields: DmcaField[] }[] = [
  {
    title: "Your contact details",
    fields: [
      {
        id: "legal_name",
        label: "Full legal name (copyright owner or exclusive licensee)",
        placeholder: "Jane Q. Public",
        required: true,
      },
      {
        id: "email",
        label: "Email address",
        placeholder: "you@example.com",
        required: true,
      },
      {
        id: "phone",
        label: "Phone number",
        placeholder: "+1 555 123 4567",
        required: true,
      },
      {
        id: "address",
        label: "Mailing address",
        placeholder: "Street, city, state/province, postal code, country",
        multiline: true,
        required: true,
      },
    ],
  },
  {
    title: "Copyrighted work",
    fields: [
      {
        id: "work_description",
        label: "Description of the copyrighted work",
        placeholder:
          "Describe the original work (e.g. photo titled “…”, video published on …, article “…”).",
        multiline: true,
        required: true,
      },
      {
        id: "original_urls",
        label: "URL(s) of the authorized original (if published online)",
        placeholder: "https://…  (one per line or comma-separated)",
        multiline: true,
      },
    ],
  },
  {
    title: "Infringement location",
    fields: [
      {
        id: "infringing_urls",
        label: "URL(s) of the material you believe infringes your copyright",
        placeholder: "https://…  (one per line)",
        multiline: true,
        required: true,
      },
      {
        id: "additional_notes",
        label: "Additional context (optional)",
        placeholder: "e.g. account username, date noticed, relationship to work",
        multiline: true,
      },
    ],
  },
];

function line(name: string, value: string): string {
  return value.trim() ? `${name}: ${value.trim()}\n` : "";
}

export function buildDmcaNotice(platform: DmcaPlatform, values: Record<string, string>): string {
  const legalName = values.legal_name?.trim() || "[YOUR LEGAL NAME]";
  const email = values.email?.trim() || "[EMAIL]";
  const phone = values.phone?.trim() || "[PHONE]";
  const address = values.address?.trim() || "[MAILING ADDRESS]";
  const workDescription = values.work_description?.trim() || "[DESCRIPTION OF COPYRIGHTED WORK]";
  const originalUrls = values.original_urls?.trim();
  const infringingUrls = values.infringing_urls?.trim() || "[INFRINGING URL(S)]";
  const notes = values.additional_notes?.trim();

  const supportLine = platform.supportUrl
    ? `Reference: ${platform.name} copyright / DMCA information: ${platform.supportUrl}\n`
    : "";

  return [
    `DMCA TAKEDOWN NOTICE`,
    ``,
    `Date: ${new Date().toLocaleDateString("en-US", { dateStyle: "long" })}`,
    ``,
    `To: Designated copyright agent for ${platform.agentNote}`,
    ``,
    supportLine,
    `Dear Sir or Madam,`,
    ``,
    `I am the owner (or an agent authorized to act on behalf of the owner) of certain exclusive rights under copyright, pursuant to Title 17, United States Code, including the Digital Millennium Copyright Act, 17 U.S.C. Section 512 (“DMCA”).`,
    ``,
    `This letter constitutes notification under Section 512(c)(3) that the following material residing on your system or network infringes my exclusive copyrights.`,
    ``,
    `---`,
    `1. IDENTIFICATION OF THE COPYRIGHTED WORK`,
    ``,
    workDescription,
    ``,
    originalUrls ? `Location(s) of authorized copy(ies) (if online):\n${originalUrls}\n` : ``,
    `---`,
    `2. IDENTIFICATION OF THE INFRINGING MATERIAL`,
    ``,
    `The material that I believe infringes the copyrighted work described above is located at the following URL(s):`,
    ``,
    infringingUrls,
    ``,
    notes ? `Additional information:\n${notes}\n` : ``,
    `---`,
    `3. CONTACT INFORMATION OF THE COMPLAINANT`,
    ``,
    line("Name", legalName),
    line("Email", email),
    line("Phone", phone),
    `Address:\n${address}`,
    ``,
    `---`,
    `4. GOOD FAITH AND ACCURACY STATEMENTS`,
    ``,
    `I have a good faith belief that use of the copyrighted material described above on the allegedly infringing pages is not authorized by the copyright owner, its agent, or the law.`,
    ``,
    `I swear, under penalty of perjury, that the information in this notification is accurate and that I am the copyright owner or am authorized to act on behalf of the owner of an exclusive right that is allegedly infringed.`,
    ``,
    `---`,
    `Signature: ${legalName}`,
    ``,
    `---`,
    `Note: This notice was generated using OptOutOne’s DIY DMCA tool. It does not constitute legal advice. You may wish to consult an attorney before submitting.`,
  ]
    .filter(Boolean)
    .join("\n");
}
