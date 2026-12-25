// Everything the site says lives here. Text in [square brackets] is still to be filled in by Diya.
export type NodeT = { code: string; name: string; x: number; y: number; does?: string; sits?: string };
export type Project = {
  id: string; title: string; sub: string; from: string; tech: string[]; line: string;
  problem: string[]; hint: string; steps: [string, string][]; links: [string, string][];
  nodes: NodeT[]; edges: [number, number][]; credits: [string, string][];
  /** Optional plain-language version, used instead of the numbered steps, the three problem columns and the node graph. */
  story?: string[]; pitch?: string; note?: string; features?: Feature[];
};
/** One thing the product does: short line for the map, longer line for the solution, and what is behind it. */
export type Feature = { icon: string; name: string; tag: string; short: string; long: string; points: string[]; tech: string[] };

const blankProblem = ["[Who does this affect?]", "[What goes wrong for them today?]", "[Why was it worth solving?]"];

export const PROJECTS: Project[] = [
  {
    id: "shiftmate", title: "ShiftMate", sub: "Caterpillar Hackathon runner-up", from: "projects",
    tech: ["React", "TypeScript", "Python", "FastAPI", "MediaPipe", "LightGBM", "Isolation Forest", "RAG + LLM"],
    line: "AI, Full stack", problem: [], hint: "The data never reaches the operator",
    story: [
      "This one started as a hackathon challenge, and the problem was simple. Excavators and other heavy machines collect a lot of data, but it usually goes to a manager who isn’t even in the machine.",
      "The person who could really use it is the operator sitting inside. So we turned that data into something that helps them.",
    ],
    pitch: "An AI assistant built into the machine, made for the person driving it.",
    note: "It’s a working prototype, tested on simulated site data.",
    features: [
      { icon: "camera", name: "Safety & Risk Monitoring", tag: "Safety", short: "Watches the risk and warns early", long: "A live risk level, seatbelt reminders, and a camera that warns when someone gets too close.",
        points: ["Shows a live risk level: green, amber or red.", "Checks if the seatbelt is on.", "The camera spots people and warns when someone gets too close."], tech: ["MediaPipe", "Python", "React"] },
      { icon: "truck", name: "Delay Intelligence", tag: "Delays", short: "Finds the reason, never blames", long: "If the machine is sitting idle, it finds out why, like a late truck. It never just blames the operator.",
        points: ["Notices when the machine is sitting idle.", "Sorts it into six reasons: waiting for a truck, warm-up, break, left running, habit, or not sure.", "Explains the delay without blaming the operator.", "Also flags anything unusual in how the machine is running."], tech: ["Python", "Isolation Forest"] },
      { icon: "clock", name: "Job Time Prediction", tag: "Job time", short: "Guesses how long a job will take", long: "It gives a time range for each job, based on things like heat and wet ground.",
        points: ["Estimates how long each job will take.", "Gives a time range, not one exact number.", "Shows what is adding time, like heat or wet ground."], tech: ["LightGBM"] },
      { icon: "book", name: "Learn & Grow", tag: "Learning", short: "Quick lessons in quiet moments", long: "Short lessons, quizzes and a hazard drill, offered in quiet moments.",
        points: ["12 short activities: narrated lessons, quizzes and a hazard drill.", "Offered in quiet moments, never while working.", "Tracks the habits each lesson is meant to improve."], tech: ["React", "FastAPI"] },
      { icon: "chat", name: "Ask Cat", tag: "Ask Cat", short: "Answers questions out loud", long: "Operators can ask about the machine in English, Hindi or Tamil and hear the answer.",
        points: ["Answers machine questions from our knowledge base.", "Works in English, Hindi and Tamil.", "Reads the answer out loud."], tech: ["RAG", "LLM"] },
      { icon: "offline", name: "Offline Mode", tag: "Offline", short: "Works without internet", long: "The core features keep working with no signal, then sync later.",
        points: ["Core features keep working without internet.", "Saves data right there on the machine.", "Queues reports and syncs them when the signal is back."], tech: ["Edge + cloud", "IndexedDB"] },
      { icon: "tools", name: "Operator Tools", tag: "Operator", short: "Checks, reports, daily summary", long: "A quick check before the shift, spoken reports, and a summary of the day.",
        points: ["A seven-item machine check before the shift.", "Quick Report: say what happened and it fills in the report.", "My Day: a private summary of the operator’s own shift."], tech: ["React", "FastAPI"] },
      { icon: "chart", name: "Supervisor Dashboard", tag: "Supervisor", short: "The whole site at a glance", long: "Supervisors see the site, the machines and where time is being lost.",
        points: ["A live site map, plus an overview of the whole fleet.", "Shows where time was lost and why.", "Shows each machine’s progress and risk level."], tech: ["React", "FastAPI"] },
    ],
    links: [],
    steps: [], nodes: [], edges: [],
    credits: [["Diya Bijesh", "Person detection, learning modules"], ["Team of three", "Caterpillar Hackathon"]],
  },
  {
    id: "invoice", title: "AI Invoice Extraction Agent", sub: "Built at eBay", from: "ebay",
    tech: ["Glean agent", "FastAPI", "LLM extraction", "Pydantic", "cXML", "SAP Ariba"],
    line: "Agents, FastAPI, Pydantic", problem: blankProblem, hint: "Why did invoices need this?",
    steps: [
      ["Read", "The agent picks up an invoice."],
      ["Extract", "A language model pulls out the fields."],
      ["Validate", "A Python layer checks every field before it moves on."],
    ],
    links: [],
    nodes: [
      { code: "Gl", name: "Glean agent", x: 14, y: 24, does: "Starts the job and passes the invoice along.", sits: "The entry point." },
      { code: "Fa", name: "FastAPI", x: 48, y: 24, does: "Receives the invoice and runs each step in order.", sits: "Between the agent and the model." },
      { code: "AI", name: "LLM extraction", x: 83, y: 24, does: "Reads the invoice text and returns named fields.", sits: "After the API, before any checks." },
      { code: "Pd", name: "Pydantic validation", x: 83, y: 72, does: "Checks each field against a strict schema and rejects what doesn’t fit.", sits: "The gate between extraction and output." },
      { code: "cX", name: "cXML for SAP Ariba", x: 40, y: 72, does: "Packages the checked data in the format the purchasing system reads.", sits: "The final output." },
    ],
    edges: [[0, 1], [1, 2], [2, 3], [3, 4]],
    credits: [["Diya Bijesh", "AI Engineering Intern"]],
  },
  {
    id: "insider-threat", title: "Adaptive & Explainable Insider Threat Detection", sub: "[One-line result]", from: "projects",
    tech: ["Python", "SHAP", "LIME", "[Model names]"],
    line: "AI, SHAP, LIME", problem: blankProblem, hint: "What goes unnoticed today?",
    steps: [
      ["Learn", "Models learn what normal activity looks like."],
      ["Flag", "Unusual behaviour gets raised."],
      ["Explain", "SHAP and LIME show why it was raised."],
    ],
    links: [],
    nodes: [
      { code: "Da", name: "Activity data", x: 13, y: 50, does: "Records of what people do on a system.", sits: "The input." },
      { code: "ML", name: "Detection model", x: 46, y: 50, does: "Scores how unusual an action is. [Add model names]", sits: "The centre of the system." },
      { code: "SH", name: "SHAP", x: 82, y: 22, does: "Shows how much each feature pushed a prediction up or down.", sits: "After the model, for explanations." },
      { code: "LI", name: "LIME", x: 82, y: 76, does: "Explains one prediction with a simple local model.", sits: "After the model, for explanations." },
    ],
    edges: [[0, 1], [1, 2], [1, 3]],
    credits: [["Diya Bijesh", "[Your role]"], ["[Teammates]", "[Roles]"]],
  },
];
export const project = (id: string) => PROJECTS.find((p) => p.id === id);

// `inside` items live in their parent album. They show up there and in search, never as separate albums.
export type LibItem = { id: string; title: string; sub: string; kind: "Albums" | "Playlists" | "Artist"; inside?: string };
export const LIBRARY: LibItem[] = [
  { id: "projects", title: "Projects", sub: "Album • Diya", kind: "Albums" },
  { id: "experience", title: "Work Experience", sub: "Album • Diya", kind: "Albums" },
  { id: "achievements", title: "Achievements", sub: "Album • Diya", kind: "Albums" },
  { id: "skills", title: "Skills", sub: "Playlist • Diya", kind: "Playlists" },
  { id: "liked", title: "Liked Projects", sub: "Playlist", kind: "Playlists" },
  { id: "profile", title: "Diya Bijesh", sub: "Artist", kind: "Artist" },
  { id: "shiftmate", title: "ShiftMate", sub: "In Projects", kind: "Albums", inside: "projects" },
  { id: "insider-threat", title: "Adaptive & Explainable Insider Threat Detection", sub: "In Projects", kind: "Albums", inside: "projects" },
  { id: "ebay", title: "eBay", sub: "In Work Experience", kind: "Albums", inside: "experience" },
  { id: "upsmart", title: "UpSmart Solutions", sub: "In Work Experience", kind: "Albums", inside: "experience" },
  { id: "invoice", title: "AI Invoice Extraction Agent", sub: "In Work Experience, eBay", kind: "Albums", inside: "experience" },
];
export const albumOf = (id: string) => LIBRARY.find((l) => l.id === id)?.inside ?? id;

export type Skill = { code: string; name: string; used: string[] };
export const SKILLS: [string, Skill[]][] = [
  ["Build", [
    { code: "Re", name: "React", used: ["shiftmate"] }, { code: "TS", name: "TypeScript", used: ["shiftmate"] },
    { code: "Py", name: "Python", used: ["shiftmate", "invoice", "insider-threat"] }, { code: "Fa", name: "FastAPI", used: ["shiftmate", "invoice"] },
  ]],
  ["Predict", [
    { code: "MP", name: "MediaPipe", used: ["shiftmate"] }, { code: "LG", name: "LightGBM", used: ["shiftmate"] },
    { code: "IF", name: "Isolation Forest", used: ["shiftmate"] }, { code: "AI", name: "LLM + RAG", used: ["shiftmate"] },
  ]],
  ["Trust", [
    { code: "SH", name: "SHAP", used: ["insider-threat"] }, { code: "LI", name: "LIME", used: ["insider-threat"] },
    { code: "Pd", name: "Pydantic", used: ["invoice"] },
  ]],
];
export const GITHUB = "https://github.com/diya-bijesh";
