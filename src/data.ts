// Everything the site says lives here. Text in [square brackets] is still to be filled in by Diya.
export type NodeT = { code: string; name: string; x: number; y: number; does?: string; sits?: string };
export type Project = {
  id: string; title: string; sub: string; from: string; tech: string[]; line: string;
  problem: string[]; hint: string; steps: [string, string][]; links: [string, string, string?][];
  nodes: NodeT[]; edges: [number, number][]; credits: [string, string][];
  /** Optional plain-language version, used instead of the numbered steps, the three problem columns and the node graph. */
  story?: string[]; pitch?: string; note?: string; features?: Feature[]; shots?: [string, string][];
};
/** One thing the product does: short line for the map, longer line for the solution, and what is behind it. */
export type Feature = { icon: string; name: string; short: string; long: string; how: string; tech: string[] };

const todoLinks: [string, string, string?][] = [
  ["[Paper or article]", "[Author, year]"],
  ["[Dataset or documentation]", "[Source]"],
  ["[Demo or repository]", "[Link]"],
];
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
    note: "No signal on site? The main features keep working offline.",
    features: [
      { icon: "camera", name: "Safety", short: "Warns when someone gets close", long: "A camera spots anyone who comes too close and warns the operator right away.",
        how: "The camera looks for people and works out how far away they are. If someone is too close, the whole screen says stop.", tech: ["MediaPipe", "React"] },
      { icon: "truck", name: "Delays", short: "Finds the reason, never blames", long: "If the machine is sitting idle, it finds out why, like a late truck. It never just blames the operator.",
        how: "It checks what was going on, such as no truck, a warm-up or a break, and names the real reason. It also notices when something looks unusual.", tech: ["Python", "Isolation Forest"] },
      { icon: "clock", name: "Job time", short: "Guesses how long a job will take", long: "It gives a time range for each job, based on things like heat and wet ground.",
        how: "It learned from sample job data, and gives a range instead of one exact number, with the reasons next to it.", tech: ["LightGBM"] },
      { icon: "book", name: "Learning", short: "Quick lessons in quiet moments", long: "Short lessons show up during breaks, never while the operator is working.",
        how: "It picks a lesson that fits what happened that day, and waits for a pause to offer it.", tech: ["React", "FastAPI"] },
      { icon: "chat", name: "Ask Cat", short: "Answers questions out loud", long: "Operators can just ask a question and get an answer from the machine guides.",
        how: "It finds the right part of the guide first, then writes a short answer from it, so it sticks to what the guide says.", tech: ["RAG", "LLM"] },
      { icon: "offline", name: "Offline", short: "Works without internet", long: "The main features keep working with no signal.",
        how: "The important parts run right there on the machine. When the signal is back, it syncs with the cloud.", tech: ["Edge + cloud", "FastAPI"] },
    ],
    shots: [["shift-stop", "Someone is too close"], ["shift-tasks", "Today’s jobs, with time ranges"]],
    links: [["ShiftMate on GitHub", "The full code", "https://github.com/vanujxyz/Shiftmate"]],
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
    links: todoLinks,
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
    links: todoLinks,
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
