export type ProjectTask = { title: string; detail: string };

export type Project = {
  slug: string;
  title: string;
  category: "Web" | "Mobile" | "UI/UX" | "Data" | "Backend" | "Frontend";
  stack: string[];
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  /** Shown to the student, e.g. "3 weeks". */
  duration: string;
  weeks: number;
  summary: string;
  description: string;
  goal: string;
  skills: string[];
  /** Always five: they are both the project roadmap and the tasks a student submits. */
  tasks: ProjectTask[];
  /** Name of a mentor in `mentors`. */
  mentor: string;
};

export const categories = ["Web", "Mobile", "UI/UX", "Data", "Backend", "Frontend"] as const;
export const difficulties = ["Beginner", "Intermediate", "Advanced"] as const;
export const durations = [
  { id: "short", label: "Up to 2 weeks", match: (weeks: number) => weeks <= 2 },
  { id: "medium", label: "3–4 weeks", match: (weeks: number) => weeks >= 3 && weeks <= 4 },
  { id: "long", label: "5+ weeks", match: (weeks: number) => weeks >= 5 },
] as const;

export const projects: Project[] = [
  {
    slug: "food-delivery-app",
    title: "Food Delivery App",
    category: "Mobile",
    stack: ["Flutter", "Dart", "Firebase"],
    difficulty: "Beginner",
    duration: "3 weeks",
    weeks: 3,
    summary:
      "Build a mobile ordering experience with restaurant listings, a cart and live order status, backed by Firebase.",
    description:
      "You'll build a small but complete food ordering app: a home screen, a list of restaurants with menus, a cart and an order that moves from placed to delivered. The brief mirrors what a junior mobile developer is given in their first sprint.",
    goal: "Ship an installable app where a customer can browse restaurants, place an order and follow its status.",
    skills: ["Mobile UI layout", "State management", "Working with a cloud database", "Testing on a device"],
    tasks: [
      { title: "Create project structure", detail: "Set up the Flutter project, folders, navigation and a README." },
      { title: "Design homepage", detail: "Build the home screen with search, categories and featured restaurants." },
      { title: "Create restaurant listing", detail: "Load restaurants and menus from Firestore and show them in a list." },
      { title: "Develop ordering system", detail: "Add the cart, checkout and an order with live status updates." },
      { title: "Test and submit the project", detail: "Test the full flow on a device, fix issues and hand it over." },
    ],
    mentor: "Rauf Mammadov",
  },
  {
    slug: "e-commerce-website",
    title: "E-commerce Website",
    category: "Web",
    stack: ["HTML", "CSS", "JavaScript", "React"],
    difficulty: "Intermediate",
    duration: "4 weeks",
    weeks: 4,
    summary:
      "Create a responsive storefront with product browsing, filtering, a persistent cart and a checkout form.",
    description:
      "You'll build a storefront a small shop could launch with: product pages, search and filters, a cart that survives a refresh and a validated checkout. Reviews focus on structure, accessibility and how the site behaves on a phone.",
    goal: "Deliver a storefront where a shopper can find a product, add it to the cart and complete checkout on any screen size.",
    skills: ["Semantic HTML and CSS", "React components", "Client-side state", "Form validation"],
    tasks: [
      { title: "Set up the project and layout", detail: "Create the React app, page layout and shared header and footer." },
      { title: "Build the product catalog", detail: "Show the product grid and a detail page for each product." },
      { title: "Add search and filters", detail: "Let shoppers search, filter by category and sort by price." },
      { title: "Build the cart and checkout", detail: "Keep the cart between visits and validate the checkout form." },
      { title: "Test and submit the project", detail: "Check accessibility and performance, then hand it over." },
    ],
    mentor: "Leyla Hasanova",
  },
  {
    slug: "task-management-system",
    title: "Task Management System",
    category: "Backend",
    stack: ["React", "Node.js", "MongoDB"],
    difficulty: "Advanced",
    duration: "5 weeks",
    weeks: 5,
    summary:
      "Ship a full-stack task board with authentication, a REST API and a drag-friendly React interface.",
    description:
      "You'll design and build the service behind a team task board: the data model, a REST API, sign-in with tokens and a React board that talks to it. It's the closest project here to a real backend ticket queue.",
    goal: "Run a deployed task board where signed-in users create, assign and move tasks through an API you wrote.",
    skills: ["Data modelling", "REST API design", "Authentication", "API testing and deployment"],
    tasks: [
      { title: "Set up the repository and data model", detail: "Create the repo and design the MongoDB schema for users and tasks." },
      { title: "Build the REST API", detail: "Add endpoints to create, read, update and delete tasks." },
      { title: "Implement authentication", detail: "Add sign-up, login and token-protected routes." },
      { title: "Create the task board interface", detail: "Build the React board and connect it to the API." },
      { title: "Test, deploy and submit the project", detail: "Write API tests, deploy the service and hand it over." },
    ],
    mentor: "Kamran Aliyev",
  },
  {
    slug: "banking-app-redesign",
    title: "Banking App Redesign",
    category: "UI/UX",
    stack: ["Figma", "Design Systems", "Prototyping"],
    difficulty: "Beginner",
    duration: "2 weeks",
    weeks: 2,
    summary:
      "Redesign the key screens of a mobile banking app, from research notes to a clickable prototype.",
    description:
      "You'll take a dated mobile banking app and redesign its most used flows: checking a balance, sending money and reviewing transactions. The work goes from a short audit to wireframes, a small component library and a prototype you can test.",
    goal: "Present a tested, clickable prototype with a clear before-and-after for three core banking flows.",
    skills: ["UX audit", "Wireframing", "Component libraries", "Usability testing"],
    tasks: [
      { title: "Audit the current app", detail: "Document the main flows and list the usability problems you find." },
      { title: "Sketch user flows and wireframes", detail: "Map the new flows and draw low-fidelity wireframes." },
      { title: "Build the component library", detail: "Define colors, type and reusable components in Figma." },
      { title: "Design the high-fidelity screens", detail: "Design the final screens and link them into a prototype." },
      { title: "Test and submit the project", detail: "Run a short usability test, refine and hand over the file." },
    ],
    mentor: "Sabina Karimova",
  },
  {
    slug: "sales-analytics-dashboard",
    title: "Sales Analytics Dashboard",
    category: "Data",
    stack: ["Python", "Pandas", "SQL"],
    difficulty: "Intermediate",
    duration: "3 weeks",
    weeks: 3,
    summary:
      "Clean a year of retail sales data and turn it into a dashboard that answers real business questions.",
    description:
      "You'll receive a messy retail sales export and make it useful: clean it, query it, and build a dashboard a sales manager could read in two minutes. Reviews look at how sound your numbers are as much as how the charts look.",
    goal: "Publish a dashboard and a short written summary that explain what sold, where and why it changed.",
    skills: ["Data cleaning", "SQL queries", "Exploratory analysis", "Data visualisation"],
    tasks: [
      { title: "Explore and clean the dataset", detail: "Load the export, fix missing and duplicated rows and document changes." },
      { title: "Write the SQL queries", detail: "Answer the core questions: revenue by month, region and product." },
      { title: "Analyse trends with Pandas", detail: "Find seasonality, best sellers and unusual changes." },
      { title: "Build the dashboard", detail: "Turn the findings into clear charts with filters." },
      { title: "Test and submit the project", detail: "Verify the numbers, write the summary and hand it over." },
    ],
    mentor: "Farid Guliyev",
  },
  {
    slug: "developer-portfolio-site",
    title: "Developer Portfolio Site",
    category: "Frontend",
    stack: ["React", "TypeScript", "Tailwind CSS"],
    difficulty: "Beginner",
    duration: "2 weeks",
    weeks: 2,
    summary:
      "Build a fast, accessible personal site with a projects section, a contact form and a clean deploy.",
    description:
      "You'll build the site every developer needs, and build it properly: typed components, responsive layout, keyboard-friendly navigation and a deploy you can share. A good first project if you're new to React.",
    goal: "Launch a live personal site that loads fast, works on a phone and passes an accessibility check.",
    skills: ["React with TypeScript", "Responsive layout", "Accessibility", "Deployment"],
    tasks: [
      { title: "Set up the project and design tokens", detail: "Create the app and define colors, type and spacing." },
      { title: "Build the hero and about sections", detail: "Build the first screen and a short introduction." },
      { title: "Create the projects section", detail: "Show your work as reusable, typed project cards." },
      { title: "Add the contact form and navigation", detail: "Validate the form and make navigation keyboard-friendly." },
      { title: "Test, deploy and submit the project", detail: "Run accessibility and speed checks, deploy and hand it over." },
    ],
    mentor: "Leyla Hasanova",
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
    name: "Sabina Karimova",
    role: "Senior Product Designer",
    focus: ["Figma", "Design Systems", "UX research"],
    bio: "Reviews design work for clarity of flow, consistency and how well each decision is explained.",
  },
  {
    name: "Farid Guliyev",
    role: "Senior Data Analyst",
    focus: ["Python", "SQL", "Data visualisation"],
    bio: "Checks that the numbers hold up first, then helps you present them so a manager can act on them.",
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

export const opportunities = [
  { id: "o1", title: "Junior Flutter Developer", company: "Baku Eats", type: "Internship", location: "Baku · Hybrid", skills: ["Flutter", "Dart", "Firebase"] },
  { id: "o2", title: "Frontend Developer Intern", company: "Nar Studio", type: "Internship", location: "Remote", skills: ["React", "TypeScript", "CSS"] },
  { id: "o3", title: "Junior Backend Engineer", company: "Caspian Logistics", type: "Full-time", location: "Baku · On-site", skills: ["Node.js", "MongoDB", "REST"] },
  { id: "o4", title: "Junior Data Analyst", company: "Retail Insight", type: "Full-time", location: "Remote", skills: ["Python", "SQL", "Pandas"] },
  { id: "o5", title: "UI/UX Design Trainee", company: "Fintech Lab", type: "Trainee programme", location: "Baku · Hybrid", skills: ["Figma", "Prototyping", "Design Systems"] },
];

export const fieldsOfStudy = [
  "Computer Science",
  "Software Engineering",
  "Information Technology",
  "Information Security",
  "Data Science",
  "Other",
];
export const levels = ["Final-year student", "Recent graduate", "Other"];
