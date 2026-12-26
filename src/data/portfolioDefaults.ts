export interface TechStackItem {
  label: string;
  iconName: string;
}

export interface StatItem {
  label: string;
  iconName: string;
  note: string;
}

export interface SkillCategory {
  title: string;
  iconName: string;
  items: string[];
}

export interface RoadmapStep {
  n: string;
  title: string;
  text: string;
}

// Wireframe illustration shown on the project card ("auto" picks one by position)
export type ProjectVisual = "auto" | "dashboard" | "modules" | "mobile" | "landing";

export interface ProjectItem {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  tech: string[];
  liveUrl: string;
  githubUrl: string;
  images: string[];
  role: string;
  visual: ProjectVisual;
  steps: RoadmapStep[];
}

export interface PortfolioData {
  hero: {
    greeting: string[];
    name: string;
    role: string;
    badgeText: string;
    avatarUrl?: string;
    avatarCutoutUrl?: string;
    avatarSecondaryUrl?: string;
    badgeColor?: string;
    badgePulse?: boolean;
    bio: string;
    tagline: string;
    stack: TechStackItem[];
  };
  about: {
    kicker: string;
    heading: string;
    paragraphs: string[];
    stats: StatItem[];
  };
  skills: {
    kicker: string;
    heading: string;
    groups: SkillCategory[];
  };
  project: {
    kicker: string;
    heading: string;
    items: ProjectItem[];
  };
  activity: {
    kicker: string;
    heading: string;
    leetcodeUsername: string;
    githubUsername: string;
  };
  certification: {
    kicker: string;
    heading: string;
    certTitle: string;
    meta: string;
    topics: string[];
    mindsetKicker: string;
    quote: string;
    mantra: string;
  };
  contact: {
    kicker: string;
    heading: string;
    message: string;
    email: string;
    phone: string;
    location: string;
    socials: {
      github: string;
      linkedin: string;
      instagram: string;
      twitter: string;
      peerlist: string;
      leetcode?: string;
    };
  };
}

export const defaultPortfolioData: PortfolioData = {
  hero: {
    greeting: ["Hello,", "I'm", "Harsh."],
    name: "Harsh",
    role: ".NET Developer",
    badgeText: "Available to build",
    avatarUrl: "/harsh-portrait.webp",
    avatarCutoutUrl: "/harsh-portrait.webp",
    badgeColor: "emerald",
    badgePulse: true,
    bio: "Passionate .NET Developer building clean, high-performance web applications with C#, .NET, MySQL and Next.js.",
    tagline: "Building. Learning. Improving.",
    stack: [
      { label: "C#", iconName: "Braces" },
      { label: ".NET", iconName: "Layers" },
      { label: "MySQL", iconName: "Database" },
      { label: "Next.js", iconName: "Code2" },
      { label: "HTML", iconName: "FileCode2" },
      { label: "CSS", iconName: "Palette" },
      { label: "Git / GitHub", iconName: "GitBranch" },
    ],
  },
  about: {
    kicker: "01 — Profile",
    heading: "About me",
    paragraphs: [
      "I'm a passionate .NET Developer focused on creating clean, efficient and scalable web applications. My development journey revolves around C#, .NET, MySQL and modern frontend technologies such as Next.js.",
      "I enjoy working on real-world projects, solving technical problems and creating interfaces that are not only functional but also intuitive and engaging.",
      "I'm continuously learning, experimenting with new technologies and improving my development skills.",
    ],
    stats: [
      { label: ".NET Developer", iconName: "Code2", note: "C# · .NET · MySQL" },
      { label: "Full Stack Projects", iconName: "Rocket", note: "Frontend to database" },
      { label: "Continuous Learner", iconName: "TrendingUp", note: "Always improving" },
    ],
  },
  skills: {
    kicker: "02 — Toolkit",
    heading: "What I work with",
    groups: [
      { title: "Programming", iconName: "Braces", items: ["C#", "Object-Oriented Programming"] },
      { title: "Backend", iconName: "Layers", items: [".NET", "Web Application Development"] },
      { title: "Frontend", iconName: "MonitorSmartphone", items: ["Next.js", "HTML", "CSS"] },
      { title: "Database", iconName: "Database", items: ["MySQL", "Database Design"] },
      { title: "Soft Skills", iconName: "MessageSquare", items: ["Communication", "Leadership"] },
    ],
  },
  project: {
    kicker: "04 — Projects",
    heading: "Selected work",
    items: [
      {
        id: "foodeat",
        title: "FoodEat",
        subtitle: "Food Ordering Web Application",
        description:
          "FoodEat is a modern and responsive food ordering web application designed with an attractive animated interface and interactive food cards. The platform includes core e-commerce functionality such as shopping cart management and an end-to-end ordering flow.",
        tech: ["Next.js", ".NET", "MySQL"],
        liveUrl: "https://foodeatwebsite.vercel.app",
        githubUrl: "https://github.com/Harsharma96/ReadytoEatWebsite",
        images: ["/foodeat.webp"],
        role: "Full-stack developer",
        visual: "landing",
        steps: [
          { n: "01", title: "Concept", text: "Modern food ordering experience." },
          { n: "02", title: "Frontend", text: "Built using Next.js with responsive and interactive UI." },
          { n: "03", title: "Backend", text: "Developed using .NET." },
          { n: "04", title: "Database", text: "MySQL used for data storage and management." },
          { n: "05", title: "UX", text: "Focused on responsiveness, performance and user engagement." },
        ],
      },
      {
        id: "invitima",
        title: "invitima",
        subtitle: "Digital web Wedding Invitation",
        description:
          "INVITIMA – Your Wedding, Your Story, Your Own Domain.\nMake your special moments unforgettable with beautiful digital invitations.\nWith INVITIMA, create stunning animated wedding invitation websites in just 2 minutes. Choose your favourite template, add your wedding details, and get your very own invitation webpage with a unique domain.\n\nShare your invitation with family and friends through a simple link and let everyone experience your celebration in a beautiful new way.",
        tech: ["Next.js", "Node.js"],
        liveUrl: "https://invitima.com/",
        githubUrl: "",
        images: [],
        role: "Backend developer",
        visual: "mobile",
        steps: [
          { n: "01", title: "Templates", text: "Animated digital wedding invitation templates." },
          { n: "02", title: "Custom Domain", text: "Personal invitation webpage with a unique domain." },
          { n: "03", title: "Backend", text: "Scalable Node.js backend powering live invitations." },
          { n: "04", title: "Sharing", text: "Instant shareable link for family and friends." },
        ],
      },
      {
        id: "samarth-kappa",
        title: "samarth-kappa",
        subtitle: "Masala Web Page",
        description:
          "SAMARTH SPICES & PREMIXES – Authentic Taste, Pure Flavours.\nBringing home the magic of authentic Indian spices and ready premixes.",
        tech: ["HTML", "CSS"],
        liveUrl: "https://samarth-kappa.vercel.app",
        githubUrl: "",
        images: [],
        role: "Frontend",
        visual: "landing",
        steps: [
          { n: "01", title: "Showcase", text: "Authentic Indian spices & premixes presentation." },
          { n: "02", title: "UI", text: "Clean responsive landing page design." },
          { n: "03", title: "Deploy", text: "Live hosted on Vercel." },
        ],
      },
      {
        id: "organic-dhoop",
        title: "Organic",
        subtitle: "Premium Natural Dhoop Sticks Made With Pure Ingredients",
        description:
          "🪔 Premium Natural Dhoop Sticks\n🌿 Bamboo-Free | Charcoal-Free\n🌸 Pure Fragrance, Sacred Traditions\n🇮🇳 Proudly Made in Bharat",
        tech: ["HTML", "CSS"],
        liveUrl: "https://punditji.vercel.app/",
        githubUrl: "",
        images: [],
        role: "Frontend",
        visual: "landing",
        steps: [
          { n: "01", title: "Branding", text: "Warm natural & traditional product storytelling." },
          { n: "02", title: "Design", text: "Clean responsive landing page layout." },
        ],
      },
      {
        id: "nutrition-page",
        title: "Nutrition Page",
        subtitle: "Premium Sports Nutrition, Clean Formula",
        description:
          "Take your fitness journey to the next level with Everest Nutrition – your destination for premium sports nutrition and performance supplements.",
        tech: ["HTML", "CSS"],
        liveUrl: "https://everest-nutritions.vercel.app/",
        githubUrl: "",
        images: [],
        role: "Frontend",
        visual: "landing",
        steps: [
          { n: "01", title: "Products", text: "Structured sports nutrition & supplement showcase." },
          { n: "02", title: "UI", text: "Responsive performance-focused web page." },
        ],
      },
    ],
  },
  activity: {
    kicker: "03 — Activity",
    heading: "Code Frequency & Problem Solving",
    leetcodeUsername: "Harsharma9675",
    githubUsername: "Harsharma96",
  },
  certification: {
    kicker: "05 — Credentials",
    heading: "Certification",
    certTitle: "Artificial Intelligence for Intermediate",
    meta: "IBM SkillsBuild / 3C · July 2026",
    topics: [
      "Machine Learning with Python",
      "Building Chatbots",
      "Linear Regression with PyTorch",
      "Reinforcement Learning",
      "Deep Learning Essentials",
      "Game-playing AI with TensorFlow",
    ],
    mindsetKicker: "05 — Developer mindset",
    quote: "Code is not just about making things work. It's about making them work better.",
    mantra: "Learn → Build → Improve → Repeat",
  },
  contact: {
    kicker: "06 — Contact",
    heading: "Let's build something.",
    message: "Have an idea, project or opportunity? Let's connect.",
    email: "hs9675873737@gmail.com",
    phone: "+91 9675873737",
    location: "Rampur, Uttar Pradesh, India",
    socials: {
      github: "https://github.com/Harsharma96",
      linkedin: "https://www.linkedin.com/in/harsh-sharma-65382a24a/",
      instagram: "https://www.instagram.com/haarsh_s._0001/?hl=en",
      twitter: "https://x.com/HarshDot_",
      peerlist: "https://peerlist.io/harsharma",
    },
  },
};

export function createProjectItem(overrides: Partial<ProjectItem> = {}): ProjectItem {
  return {
    id: overrides.id || `p_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`,
    title: overrides.title ?? "New Project",
    subtitle: overrides.subtitle ?? "Project Category",
    description: overrides.description ?? "",
    tech: Array.isArray(overrides.tech) ? overrides.tech : [],
    liveUrl: overrides.liveUrl ?? "",
    githubUrl: overrides.githubUrl ?? "",
    images: Array.isArray(overrides.images) ? overrides.images : [],
    role: overrides.role ?? "",
    visual: overrides.visual ?? "auto",
    steps: Array.isArray(overrides.steps) ? overrides.steps : [],
  };
}

// Accepts both the current `{ kicker, heading, items }` shape and the legacy
// single-project shape (`{ title, subtitle, ..., steps }`) saved by older versions.
export function normalizeProjectSection(raw: unknown): PortfolioData["project"] {
  const defaults = defaultPortfolioData.project;
  if (!raw || typeof raw !== "object") return defaults;
  const r = raw as Record<string, unknown>;

  let items: ProjectItem[];
  if (Array.isArray(r.items)) {
    items = r.items.map((it) => createProjectItem(it as Partial<ProjectItem>));
  } else if (typeof r.title === "string") {
    const legacy = r as Partial<ProjectItem>;
    items = [
      createProjectItem({
        ...defaults.items[0],
        id: "foodeat",
        title: legacy.title,
        subtitle: legacy.subtitle ?? defaults.items[0].subtitle,
        description: legacy.description ?? defaults.items[0].description,
        tech: legacy.tech ?? defaults.items[0].tech,
        liveUrl: legacy.liveUrl ?? defaults.items[0].liveUrl,
        githubUrl: legacy.githubUrl ?? defaults.items[0].githubUrl,
        steps: legacy.steps ?? defaults.items[0].steps,
      }),
    ];
  } else {
    items = defaults.items;
  }

  return {
    kicker: typeof r.kicker === "string" ? r.kicker : defaults.kicker,
    heading: typeof r.heading === "string" ? r.heading : defaults.heading,
    items,
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function mergeWithDefaults(parsed: any): PortfolioData {
  if (!parsed || typeof parsed !== "object") return defaultPortfolioData;

  const legacyAvatars = new Set([
    "/harsh-avatar.jpg",
    "/harsh-avatar.png",
    "/harsh-frame.png",
    "/white-wall-bg.png",
    "/harsh-3d-model.png",
    "/harsh-3d-model.webp",
  ]);
  const legacyCutouts = new Set([
    "/harsh-avatar-man.png",
    "/harsh-3d-character.png",
    "/harsh-3d-model.png",
    "/harsh-3d-model.webp",
  ]);

  const legacyLiveUrls: Record<string, string> = {
    "https://shri-ram-rho.vercel.app": "https://punditji.vercel.app/",
    "https://shri-ram-rho.vercel.app/": "https://punditji.vercel.app/",
    "https://chirag-nutritions.vercel.app": "https://everest-nutritions.vercel.app/",
    "https://chirag-nutritions.vercel.app/": "https://everest-nutritions.vercel.app/",
  };

  const project = normalizeProjectSection(parsed.project);
  project.items = project.items.map((item) => ({
    ...item,
    liveUrl: legacyLiveUrls[item.liveUrl] ?? item.liveUrl,
    images: item.images.map((img) => (img === "/foodeat.jpg" ? "/foodeat.webp" : img)),
  }));

  return {
    hero: {
      ...defaultPortfolioData.hero,
      ...parsed.hero,
      avatarUrl:
        !parsed.hero?.avatarUrl || legacyAvatars.has(parsed.hero.avatarUrl)
          ? defaultPortfolioData.hero.avatarUrl
          : parsed.hero.avatarUrl,
      avatarCutoutUrl:
        !parsed.hero?.avatarCutoutUrl || legacyCutouts.has(parsed.hero.avatarCutoutUrl)
          ? defaultPortfolioData.hero.avatarCutoutUrl
          : parsed.hero.avatarCutoutUrl,
      bio:
        !parsed.hero?.bio ||
        parsed.hero?.bio.includes("Motivated and detail-oriented .NET Developer passionate about building")
          ? defaultPortfolioData.hero.bio
          : parsed.hero.bio,
    },
    about: { ...defaultPortfolioData.about, ...parsed.about },
    skills: { ...defaultPortfolioData.skills, ...parsed.skills },
    project,
    activity: {
      ...defaultPortfolioData.activity,
      ...(parsed.activity || {}),
      leetcodeUsername:
        !parsed.activity?.leetcodeUsername || parsed.activity?.leetcodeUsername === "Harsh200509"
          ? defaultPortfolioData.activity.leetcodeUsername
          : parsed.activity.leetcodeUsername,
      githubUsername: !parsed.activity?.githubUsername
        ? defaultPortfolioData.activity.githubUsername
        : parsed.activity.githubUsername,
    },
    certification: { ...defaultPortfolioData.certification, ...parsed.certification },
    contact: {
      ...defaultPortfolioData.contact,
      ...parsed.contact,
      socials: { ...defaultPortfolioData.contact.socials, ...(parsed.contact?.socials || {}) },
    },
  };
}
