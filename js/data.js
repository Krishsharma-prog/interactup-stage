// Facts below come from interactup.in, read on 26 December 2026.
export const LINKS = {
  site: "https://interactup.in/",
  whatsapp: "https://chat.whatsapp.com/HrgxdxPQEn9DAlp4PFH6d0",
  linkedin: "https://www.linkedin.com/company/interactup",
  instagram: "https://www.instagram.com/interactup",
};

export const TOPICS = {
  en: [
    "Should attendance be optional in college?", "The best advice you ever ignored",
    "Is a group project ever fair?", "Convince us to visit your home town",
    "One rule you would add to the internet", "Marks or skills: which should open the door?",
    "A small failure that helped you", "Should every student work for a year first?",
    "Explain your hobby to a ten-year-old", "Is it better to be early or prepared?",
    "What would you fix on your campus tomorrow?", "Defend an unpopular food opinion",
  ],
  hi: [
    "क्या कॉलेज में हाज़िरी ज़रूरी होनी चाहिए?", "एक छोटी असफलता जिसने आपको कुछ सिखाया",
    "अपने शहर की एक खास बात बताइए", "अंक ज़रूरी हैं या हुनर?",
    "मोबाइल के बिना एक दिन", "आप अपने कैंपस में क्या बदलेंगे?",
    "एक सलाह जो आप सबको देना चाहेंगे", "क्या असली दोस्ती ऑनलाइन हो सकती है?",
  ],
};

// for: who it suits. want: what it helps with. how: the setting.
export const CIRCLES = [
  { name: "Fluency and weekend sessions", group: "Speaking", what: "Weekly fluency batches, impromptu debates and interpersonal-skill circles for getting past stage fear.", for: ["student", "pro", "founder"], want: ["speak"], how: ["small", "online"] },
  { name: "Mock interviews and contests", group: "Speaking", what: "Mock interviews, national speaking competitions and peer learning across every stream.", for: ["student"], want: ["speak", "career"], how: ["stage"] },
  { name: "Theatre group", group: "Speaking", what: "Stage acting, storytelling and scriptwriting that build voice projection and presence.", for: ["student", "pro"], want: ["speak", "friends"], how: ["stage", "small"] },
  { name: "InspireTalk", group: "Speaking", what: "Sessions where industry leaders and founders share how they work and what they learned.", for: ["student", "pro", "founder"], want: ["career", "build"], how: ["online"] },
  { name: "Mind Nutrients", group: "Career", what: "Invite-only peer sessions on valuation, AI tools and business strategy.", for: ["student", "pro"], want: ["career"], how: ["small", "online"] },
  { name: "Live Projects", group: "Career", what: "Stock audits, mystery audits, fixed-asset audits and market research in several cities.", for: ["student"], want: ["career", "project"], how: ["field"] },
  { name: "InteractUp Professionals", group: "Career", what: "Cross-industry meetups for sharing jobs, referrals and career moves.", for: ["pro"], want: ["career", "friends"], how: ["field", "small"] },
  { name: "LinkedIn personal branding", group: "Career", what: "Profile improvement, organic reach and CV reviews.", for: ["student", "pro", "founder"], want: ["career"], how: ["online"], paid: true },
  { name: "Blueprint Syndicate", group: "Building", what: "Design business models, prototype ideas and test them live with other builders.", for: ["student", "founder"], want: ["build", "project"], how: ["small"] },
  { name: "Start-up group", group: "Building", what: "Connects early founders with funding expos, pitch arenas and business exposure.", for: ["founder"], want: ["build"], how: ["stage", "field"] },
  { name: "Connect Circle", group: "People", what: "Supportive peer circles where strangers become friends and beat stress and loneliness.", for: ["student", "pro", "founder"], want: ["friends"], how: ["small", "online"] },
  { name: "InteractUp Social", group: "People", what: "Social welfare drives with schools and local communities.", for: ["student", "pro"], want: ["friends", "project"], how: ["field"] },
  { name: "InteractUp International", group: "People", what: "Monthly youth conferences with delegates from other countries.", for: ["student", "pro"], want: ["global", "speak"], how: ["online", "stage"] },
];

export const QUESTIONS = [
  { id: "for", q: "Who are you?", a: { student: "A student", pro: "A working professional", founder: "A founder" } },
  { id: "want", q: "What do you want most?", a: { speak: "To speak with confidence", career: "To get career-ready", project: "Real project work", friends: "To meet good people", build: "To build a venture", global: "International exposure" } },
  { id: "how", q: "Where are you comfortable?", a: { small: "In a small group", stage: "On a stage", online: "Online", field: "Out in the city" } },
];

export function match(ans) {
  return CIRCLES
    .map((c, i) => ({ c, i, score: (c.want.includes(ans.want) ? 10 : 0) + (c.want[0] === ans.want ? 2 : 0) + (c.for.includes(ans.for) ? 3 : -4) + (c.how.includes(ans.how) ? 2 : 0) - (c.paid ? 3 : 0) }))
    .sort((a, b) => b.score - a.score || a.i - b.i)
    .slice(0, 3)
    .map((x) => x.c);
}

export const EVENTS = [
  { name: "Be a Co-Founder", kind: "Entrepreneurship", what: "Design and plan a social-experiences venture. The strongest teams may join it as co-founders.", gain: "Up to ₹1,00,000 investment, subject to evaluation" },
  { name: "InteractUp Nexus", kind: "Technology", what: "Redesign, build and deploy InteractUp's website over three rounds.", gain: "₹50,000 prize pool and internships" },
  { name: "The Great Debate", kind: "Debate", what: "Delimitation and political representation, argued from an assigned side with surprise motions.", gain: "National-level debate" },
  { name: "Valuation Vanguard 2026", kind: "Finance", what: "Free live mentorship in financial modelling, then a company research report.", gain: "Mentorship included" },
];

export const PARTNER = {
  college: {
    title: "Bring a chapter to your campus",
    intro: "Pick what your students need. You get a proposal you can edit and forward.",
    org: "College name", person: "Your name and role", pick: "What should the chapter offer?",
    options: {
      "Campus competitions": "structured contests that build communication and leadership across every discipline",
      "Campus live projects": "industry projects shaped to campus requirements",
      "Internships": "internship pathways that follow the campus calendar and specialisations",
      "International delegations": "places for selected students at monthly global meets",
      "Immersion programmes": "structured cohorts, such as the New Delhi edition",
      "Student-support research": "joint work on new ways to build student skills",
    },
  },
  company: {
    title: "Brief a live project",
    intro: "Choose the work and the cities. You get a brief you can edit and forward.",
    org: "Company name", person: "Your name and role", pick: "What do you need done?",
    options: {
      "Mystery audit": "store, branch and customer-experience visits",
      "Fixed-asset audit": "asset verification, tagging and location checks",
      "Stock audit": "physical inventory checks in warehouses and shops",
      "Market and youth research": "field surveys, retail checks and consumer insights",
      "Campus activation": "product launches and awareness drives across campuses",
      "Competitions": "case leagues and contests run for your brand",
    },
    cities: ["Delhi NCR", "Mumbai", "Bengaluru", "Pune", "Kolkata", "Tier-2 and tier-3 cities"],
  },
};

const list = (a) => (a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a.at(-1));

export function proposal(mode, f) {
  const p = PARTNER[mode];
  const org = f.org.trim() || (mode === "college" ? "[college name]" : "[company name]");
  const who = f.person.trim() || "[your name and role]";
  const picks = f.picks.map((k) => `• ${k}: ${p.options[k]}`).join("\n") || "• [choose at least one]";
  if (mode === "college")
    return `Subject: InteractUp chapter at ${org}\n\nHello InteractUp team,\n\nWe would like to discuss opening an InteractUp chapter at ${org}. Our students would benefit most from:\n\n${picks}\n\nCould you share how a chapter is set up, what the campus needs to provide, and a suitable time to talk?\n\nRegards,\n${who}`;
  return `Subject: Live project with ${org}\n\nHello InteractUp team,\n\n${org} would like to discuss a live project with your student cohorts:\n\n${picks}\n\nLocations: ${list(f.cities) || "[choose cities]"}\n\nCould you share how teams are selected and trained, the likely timeline, and a suitable time to talk?\n\nRegards,\n${who}`;
}
