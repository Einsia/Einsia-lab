import frontier3dPaper from '../data/frontier3d-paper.json';

export interface LabSeo {
  title: string;
  ogTitle: string;
  description: string;
  canonical: string;
  image: string;
  imageAlt: string;
  ogType: "website" | "article";
  schemaTypes: readonly string[];
}

export const LAB_SITE_URL = "https://lab.einsia.ai";
export const LAB_SITE_NAME = "Navers Lab - Einsia";
export const INDEX_ROBOTS =
  "index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1";

export const LAB_SEO_ROUTES: Record<string, LabSeo> = {
  "/programbench-pro": {
    title: "ProgramBench Pro: Can Coding Agents Rebuild Real-World GUI Applications?",
    ogTitle: "ProgramBench Pro",
    description: "Coding agents rebuild 37 mature applications from black-box observation in eight hours. The best of 21 configurations scores 69.1.",
    canonical: `${LAB_SITE_URL}/programbench-pro/`,
    image: `${LAB_SITE_URL}/programbench-pro/og.jpg`,
    imageAlt: "ProgramBench Pro: a wall of the 37 reference applications behind the question, can coding agents rebuild real-world applications?",
    ogType: "article",
    schemaTypes: ["ResearchProject"],
  },
  "/visual-cipher-bench": {
    title: "Visual Cipher Bench | Long-Horizon Visual Reasoning",
    ogTitle: "Visual Cipher Bench",
    description: "Can coding agents discover the rules hidden in images? On 40 original visual puzzles, the best model solves 26.7%.",
    canonical: `${LAB_SITE_URL}/visual-cipher-bench/`,
    image: `${LAB_SITE_URL}/visual-cipher-bench/og.png`,
    imageAlt: "Visual Cipher Bench: 40 original puzzles, 67 images, and a rule-discovery bottleneck",
    ogType: "article",
    schemaTypes: ["ResearchProject"],
  },
  "/frontier3d": {
    title: frontier3dPaper.title,
    ogTitle: frontier3dPaper.title,
    description: `${frontier3dPaper.title}. ${frontier3dPaper.tasks} tasks, ${frontier3dPaper.categories} categories, and 3 levels.`,
    canonical: `${LAB_SITE_URL}/frontier3dbench/`,
    image: `${LAB_SITE_URL}/frontier3d/og.jpg`,
    imageAlt: "Frontier3DBench: 145 tasks across objects, scenes, and interactive open worlds",
    ogType: "article",
    schemaTypes: ["ResearchProject"],
  },
  "/frontier3dbench/evaluation": {
    title: "Frontier3DBench — Evaluation",
    ogTitle: "Frontier3DBench — Evaluation",
    description: "Visual fidelity, structural consistency, and task fulfillment across objects, scenes, and interactive worlds.",
    canonical: `${LAB_SITE_URL}/frontier3dbench/evaluation/`,
    image: `${LAB_SITE_URL}/frontier3d/og.jpg`,
    imageAlt: "Frontier3DBench evaluation",
    ogType: "article",
    schemaTypes: ["TechArticle"],
  },
  "/phys-last-exam": {
    title: "World Models’ Last Exam in Physics | Physical Consistency in Video World Models",
    ogTitle: "World Models’ Last Exam in Physics — Main Results",
    description:
      "Compare eight video models across 40 controlled tasks and nine physical categories, with measurable scores and side-by-side evaluation videos.",
    canonical: `${LAB_SITE_URL}/phys-last-exam/`,
    image: `${LAB_SITE_URL}/og/phys-last-exam.png`,
    imageAlt: "World Models’ Last Exam in Physics: benchmarking physical consistency in video world models.",
    ogType: "article",
    schemaTypes: ["ResearchProject"],
  },
  "/": {
    title: "Frontier AI Research & Benchmarks | Navers Lab - Einsia",
    ogTitle: "Frontier AI Research & Benchmarks",
    description:
      "Navers Lab - Einsia benchmarks frontier AI agents, builds open tools and frameworks, and studies what it takes for agents to do real work.",
    canonical: `${LAB_SITE_URL}/`,
    image: `${LAB_SITE_URL}/og/home.png`,
    imageAlt:
      "Navers Lab - Einsia: benchmark, build, and break frontier AI agents",
    ogType: "website",
    schemaTypes: ["Organization"],
  },
  "/research": {
    title: "AI Agent Benchmarks & Research | Navers Lab - Einsia",
    ogTitle: "AI Agent Benchmarks & Research",
    description:
      "Explore Navers Lab - Einsia research on real-world AI agent evaluation, software engineering, browser use, algorithmic design, and engineering optimization.",
    canonical: `${LAB_SITE_URL}/research/`,
    image: `${LAB_SITE_URL}/og/research.png`,
    imageAlt:
      "Navers Lab - Einsia research projects and AI agent benchmarks",
    ogType: "website",
    schemaTypes: ["CollectionPage"],
  },
  "/about": {
    title: "About Navers Lab - Einsia | Real-World AI Agent Research",
    ogTitle: "About Navers Lab - Einsia | Real-World AI Agent Research",
    description:
      "Navers Lab - Einsia studies the limits of AI agents on real work, building rigorous benchmarks, agent systems, and open research infrastructure.",
    canonical: `${LAB_SITE_URL}/about/`,
    image: `${LAB_SITE_URL}/og/about.png`,
    imageAlt: "About Navers Lab - Einsia and real-world AI agent research",
    ogType: "website",
    schemaTypes: ["AboutPage"],
  },
  "/swe-refactor-bench": {
    title: "SWE Refactor Bench | AI Code Migration Benchmark",
    ogTitle: "SWE Refactor Bench | AI Code Migration Benchmark",
    description:
      "Evaluate coding agents on 20 whole-repository migrations with audits, behavioral tests, and adversarial verification—not just passing tests.",
    canonical: `${LAB_SITE_URL}/swe-refactor-bench/`,
    image: `${LAB_SITE_URL}/og/swe-refactor-bench.png`,
    imageAlt:
      "SWE Refactor Bench three-stage software migration evaluation",
    ogType: "article",
    schemaTypes: ["Dataset", "ScholarlyArticle"],
  },
  "/swe-refactor-bench/leaderboard": {
    title: "SWE Refactor Bench Leaderboard | Coding Agents",
    ogTitle: "SWE Refactor Bench Leaderboard | Coding Agents",
    description:
      "Compare coding agents on SWE Refactor Bench: 20 whole-repository migrations evaluated for real migration, behavior preservation, and verification.",
    canonical: `${LAB_SITE_URL}/swe-refactor-bench/leaderboard/`,
    image: `${LAB_SITE_URL}/og/swe-refactor-bench-leaderboard.png`,
    imageAlt: "SWE Refactor Bench coding agent leaderboard",
    ogType: "website",
    schemaTypes: ["Dataset"],
  },
  "/swe-refactor-bench/tasks": {
    title: "SWE Refactor Bench Tasks | 20 Software Migrations",
    ogTitle: "SWE Refactor Bench Tasks | 20 Software Migrations",
    description:
      "Browse 20 real software stack-migration tasks for evaluating long-horizon coding agents across language, framework, platform, and toolchain rewrites.",
    canonical: `${LAB_SITE_URL}/swe-refactor-bench/tasks/`,
    image: `${LAB_SITE_URL}/og/swe-refactor-bench-tasks.png`,
    imageAlt:
      "Twenty whole-repository software migration tasks in SWE Refactor Bench",
    ogType: "website",
    schemaTypes: ["CollectionPage", "Dataset"],
  },
  "/ai4ai": {
    title: "AI4AI-Bench | AI Agent Algorithm Design Benchmark",
    ogTitle: "AI4AI-Bench | AI Agent Algorithm Design Benchmark",
    description:
      "AI4AI-Bench evaluates whether coding agents can improve real AI training methods across ten frozen research codebases and sealed evaluations.",
    canonical: `${LAB_SITE_URL}/ai4ai/`,
    image: `${LAB_SITE_URL}/og/ai4ai.png`,
    imageAlt: "AI4AI-Bench: agents improving AI training methods",
    ogType: "article",
    schemaTypes: ["Dataset", "ScholarlyArticle"],
  },
  "/ai4ai/tasks": {
    title: "AI4AI-Bench Task Gallery | Algorithm Design Tasks",
    ogTitle: "AI4AI-Bench Task Gallery | Algorithm Design Tasks",
    description:
      "Browse ten frozen research-codebase tasks that test whether AI agents can improve training methods under sealed, held-out evaluation.",
    canonical: `${LAB_SITE_URL}/ai4ai/tasks/`,
    image: `${LAB_SITE_URL}/og/ai4ai-tasks.png`,
    imageAlt: "AI4AI-Bench algorithm-design task gallery",
    ogType: "website",
    schemaTypes: ["CollectionPage", "Dataset"],
  },
  "/ai4ai/trajectories": {
    title: "AI4AI-Bench Trajectories | Agent Experiment Explorer",
    ogTitle: "AI4AI-Bench Trajectories | Agent Experiment Explorer",
    description:
      "Explore 290 redacted AI4AI-Bench agent trajectories, including candidate methods, proxy evidence, formal replays, and audit records.",
    canonical: `${LAB_SITE_URL}/ai4ai/trajectories/`,
    image: `${LAB_SITE_URL}/og/ai4ai-trajectories.png`,
    imageAlt: "AI4AI-Bench agent trajectory explorer",
    ogType: "website",
    schemaTypes: ["Dataset"],
  },
  "/browserbc": {
    title: "BrowserBC | Browser Agent Skill Distillation",
    ogTitle: "BrowserBC | Browser Agent Skill Distillation",
    description:
      "BrowserBC distills human browser trajectories into reusable skills to improve browser-agent success rates and interaction efficiency.",
    canonical: `${LAB_SITE_URL}/browserbc/`,
    image: `${LAB_SITE_URL}/og/browserbc.png`,
    imageAlt:
      "BrowserBC workflow: human browser trajectories distilled into reusable agent skills",
    ogType: "article",
    schemaTypes: ["ScholarlyArticle", "ResearchProject"],
  },
  "/browserbc/cases": {
    title: "BrowserBC Live Demos | Browser Agent Skills",
    ogTitle: "BrowserBC Live Demos | Browser Agent Skills",
    description:
      "Watch BrowserBC skill-guided agents complete real browser tasks with fewer actions, from public-data research to shopping and travel workflows.",
    canonical: `${LAB_SITE_URL}/browserbc/cases/`,
    image: `${LAB_SITE_URL}/og/browserbc-cases.png`,
    imageAlt: "BrowserBC live browser-agent task demonstrations",
    ogType: "website",
    schemaTypes: ["CollectionPage"],
  },
  "/openchronicle": {
    title: "OpenChronicle | Open-Source Local-First Agent Memory",
    ogTitle: "OpenChronicle | Open-Source Local-First Agent Memory",
    description:
      "OpenChronicle is open-source, local-first memory for tool-using AI agents—private by default, model-agnostic, inspectable, and hackable.",
    canonical: `${LAB_SITE_URL}/openchronicle/`,
    image: `${LAB_SITE_URL}/og/openchronicle.png`,
    imageAlt: "OpenChronicle local-first, open-source memory for AI agents",
    ogType: "website",
    schemaTypes: ["SoftwareApplication", "SoftwareSourceCode"],
  },
  "/frontier-eng": {
    title: "Frontier-Engineering | AI Agent Optimization Benchmark",
    ogTitle: "Frontier-Engineering | AI Agent Optimization Benchmark",
    description:
      "Frontier-Engineering evaluates AI agents on 47 real engineering optimization tasks with frozen domain verifiers and iterative feedback.",
    canonical: `${LAB_SITE_URL}/frontier-eng/`,
    image: `${LAB_SITE_URL}/og/frontier-eng.png`,
    imageAlt: "Frontier-Engineering benchmark for AI agent optimization",
    ogType: "article",
    schemaTypes: ["Dataset", "ScholarlyArticle"],
  },
  "/frontier-eng/leaderboard": {
    title: "Frontier-Engineering Leaderboard | AI Agent Benchmark",
    ogTitle: "Frontier-Engineering Leaderboard | AI Agent Benchmark",
    description:
      "Compare eight frontier AI models by updated Medal Score across 47 engineering tasks, alongside historical results from the original paper.",
    canonical: `${LAB_SITE_URL}/frontier-eng/leaderboard/`,
    image: `${LAB_SITE_URL}/og/frontier-eng-leaderboard.png`,
    imageAlt: "Frontier-Engineering AI agent benchmark leaderboard",
    ogType: "website",
    schemaTypes: ["Dataset"],
  },
  "/frontier-eng/tasks": {
    title: "Frontier-Engineering Tasks | 47 Engineering Problems",
    ogTitle: "Frontier-Engineering Tasks | 47 Engineering Problems",
    description:
      "Browse 47 engineering optimization tasks across 18 subfields, each evaluated by a frozen domain verifier and per-task leaderboard.",
    canonical: `${LAB_SITE_URL}/frontier-eng/tasks/`,
    image: `${LAB_SITE_URL}/og/frontier-eng-tasks.png`,
    imageAlt:
      "Frontier-Engineering task directory across 18 engineering subfields",
    ogType: "website",
    schemaTypes: ["CollectionPage", "Dataset"],
  },
};

export function normalizeLabPath(pathname: string) {
  return pathname !== "/" ? pathname.replace(/\/+$/, "") : "/";
}

export function getLabSeo(pathname: string) {
  const path = normalizeLabPath(pathname);
  return LAB_SEO_ROUTES[path === "/frontier3dbench" ? "/frontier3d" : path];
}

export function getLabStructuredData(seo: LabSeo) {
  const organization = {
    "@type": "ResearchOrganization",
    "@id": `${LAB_SITE_URL}/#organization`,
    name: "Navers Lab",
    url: `${LAB_SITE_URL}/`,
    description:
      "Navers Lab is the research department of Einsia, focused on frontier AI research, benchmarks, evaluation systems, and agent capabilities. Its research contributes to the development of real-world AI systems and products.",
    parentOrganization: {
      "@type": "Organization",
      "@id": "https://einsia.ai/#organization",
      name: "Einsia",
      url: "https://einsia.ai/",
    },
    sameAs: ["https://github.com/Einsia"],
  };

  const graph: Record<string, unknown>[] = [organization];
  if (!seo.schemaTypes.includes("Organization")) {
    const entity: Record<string, unknown> = {
      "@type":
        seo.schemaTypes.length === 1 ? seo.schemaTypes[0] : seo.schemaTypes,
      "@id": `${seo.canonical}#entity`,
      name: seo.ogTitle,
      headline: seo.ogTitle,
      description: seo.description,
      url: seo.canonical,
      mainEntityOfPage: seo.canonical,
      publisher: { "@id": `${LAB_SITE_URL}/#organization` },
    };

    if (seo.schemaTypes.includes("SoftwareApplication")) {
      entity.applicationCategory = "DeveloperApplication";
      entity.operatingSystem = "Cross-platform";
    }
    if (seo.schemaTypes.includes("SoftwareSourceCode")) {
      entity.codeRepository = "https://github.com/Einsia/OpenChronicle";
      entity.license = "https://opensource.org/licenses/MIT";
    }

    graph.push(entity);
  }

  return {
    "@context": "https://schema.org",
    "@graph": graph,
  };
}
