export type Project = {
  slug: string;
  title: string;
  category: string;
  stack: string[];
  difficulty: "Beginner" | "Intermediate";
  duration: string;
  summary: string;
  tasks: string[];
};

export const projects: Project[] = [
  {
    slug: "food-delivery-app",
    title: "Food Delivery App",
    category: "Mobile Development",
    stack: ["Flutter", "Dart", "Firebase"],
    difficulty: "Beginner",
    duration: "2–3 weeks",
    summary:
      "Build a mobile ordering experience with restaurant listings, a cart and live order status, backed by Firebase.",
    tasks: [
      "Set up the Flutter project and navigation",
      "Build restaurant and menu screens",
      "Implement the cart and checkout flow",
      "Connect Firebase Auth and Firestore",
      "Show live order status updates",
      "Polish, test and submit for mentor review",
    ],
  },
  {
    slug: "e-commerce-website",
    title: "E-commerce Website",
    category: "Web Development",
    stack: ["HTML", "CSS", "JavaScript", "React"],
    difficulty: "Intermediate",
    duration: "3–4 weeks",
    summary:
      "Create a responsive storefront with product browsing, filtering, a persistent cart and a checkout form.",
    tasks: [
      "Structure the layout with semantic HTML and CSS",
      "Build the product grid and detail pages in React",
      "Add search, filters and sorting",
      "Implement cart state and persistence",
      "Build and validate the checkout form",
      "Review accessibility and performance, then submit",
    ],
  },
  {
    slug: "task-management-system",
    title: "Task Management System",
    category: "Web Development",
    stack: ["React", "Node.js", "MongoDB"],
    difficulty: "Intermediate",
    duration: "3 weeks",
    summary:
      "Ship a full-stack task board with authentication, a REST API and a drag-friendly React interface.",
    tasks: [
      "Set up the repository and README",
      "Design the MongoDB schema for tasks and users",
      "Build the REST API with Node.js",
      "Implement JWT authentication",
      "Create the React task board UI",
      "Write API tests and deploy",
    ],
  },
];

export const steps = [
  {
    key: "learn",
    title: "Learn",
    short: "Choose a project matching your stack",
    detail:
      "Browse projects by category, tech stack and difficulty. Pick one that fits what you already know and stretches you a little further.",
  },
  {
    key: "build",
    title: "Build",
    short: "Complete structured real-world tasks",
    detail:
      "Each project is broken into clear tasks, the way work is planned on a real team. Finish them one by one and submit as you go.",
  },
  {
    key: "improve",
    title: "Improve",
    short: "Receive actionable mentor feedback",
    detail:
      "A mentor reviews your submissions and tells you exactly what to fix and why, so every round makes your work stronger.",
  },
  {
    key: "show",
    title: "Show",
    short: "Publish verified work to your portfolio",
    detail:
      "Approved projects are added to your portfolio as verified work, with the skills you demonstrated attached.",
  },
  {
    key: "connect",
    title: "Connect",
    short: "Share your portfolio with employers",
    detail:
      "Send employers a single link that shows what you built, how it was reviewed and what you can do.",
  },
] as const;

export const benefits = [
  {
    key: "experience",
    title: "Real-world project experience",
    text: "Work on briefs shaped like real client and product work, not toy exercises.",
  },
  {
    key: "mentorship",
    title: "Professional mentorship",
    text: "Learn from people who build software for a living and know what teams expect.",
  },
  {
    key: "feedback",
    title: "Structured feedback",
    text: "Get specific, task-by-task reviews you can act on straight away.",
  },
  {
    key: "portfolio",
    title: "Verified Skill Portfolio",
    text: "Every approved project becomes verified proof of what you can do.",
  },
  {
    key: "employers",
    title: "Employer connections",
    text: "Share one link that lets employers see your work and how it was reviewed.",
  },
] as const;

export const mentors = [
  {
    name: "Rauf Mammadov",
    role: "Senior Mobile Engineer",
    focus: ["Flutter", "Dart", "Firebase"],
    bio: "Reviews mobile projects with a focus on app structure, state management and release readiness.",
  },
  {
    name: "Leyla Hasanova",
    role: "Frontend Lead",
    focus: ["React", "JavaScript", "CSS"],
    bio: "Helps students write clean, accessible interfaces and explains the reasoning behind every comment.",
  },
  {
    name: "Kamran Aliyev",
    role: "Backend Engineer",
    focus: ["Node.js", "MongoDB", "REST"],
    bio: "Guides API design, data modelling and the habits that make backend code easy to maintain.",
  },
  {
    name: "Nigar Huseynova",
    role: "QA & Delivery Lead",
    focus: ["Testing", "Code review", "CI/CD"],
    bio: "Teaches how to test, document and hand over work the way professional teams do.",
  },
];

export type DemoTask = {
  id: string;
  title: string;
  tag: string;
  status: "done" | "review" | "todo";
};

export const demoStudent = {
  name: "Aysel",
  project: "Task Management System",
  mentor: "Kamran Aliyev",
};

export const demoTasks: DemoTask[] = [
  { id: "t1", title: "Set up the repository and README", tag: "Git", status: "done" },
  { id: "t2", title: "Design the MongoDB schema", tag: "MongoDB", status: "done" },
  { id: "t3", title: "Build the REST API", tag: "Node.js", status: "done" },
  { id: "t4", title: "Implement JWT authentication", tag: "Node.js", status: "review" },
  { id: "t5", title: "Create the React task board UI", tag: "React", status: "todo" },
  { id: "t6", title: "Write API tests and deploy", tag: "Testing", status: "todo" },
];

export const demoFeedback = [
  {
    id: "f1",
    task: "Build the REST API",
    mentor: "Kamran Aliyev",
    when: "2 days ago",
    text: "Clean route structure. Move validation into middleware and return consistent error shapes before you move on.",
  },
  {
    id: "f2",
    task: "Design the MongoDB schema",
    mentor: "Kamran Aliyev",
    when: "5 days ago",
    text: "Good use of references between users and tasks. Add an index on the assignee field for the board queries.",
  },
];

export const demoPortfolio = [
  { id: "p1", title: "Personal Blog API", stack: ["Node.js", "MongoDB"], status: "Verified" },
];
