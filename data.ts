// Everything the site says lives here. Text in [square brackets] is still to be filled in by Diya.
export type NodeT = { code: string; name: string; x: number; y: number; does?: string; sits?: string };
export type Project = {
  id: string; title: string; sub: string; from: string; tech: string[]; line: string;
  problem: string[]; hint: string; steps: [string, string][]; links: [string, string][];
  nodes: NodeT[]; edges: [number, number][]; credits: [string, string][];
};

const todoLinks: [string, string][] = [
  ["[Paper or article]", "[Author, year]"],
  ["[Dataset or documentation]", "[Source]"],
  ["[Demo or repository]", "[Link]"],
];
const blankProblem = ["[Who does this affect?]", "[What goes wrong for them today?]", "[Why was it worth solving?]"];

export const PROJECTS: Project[] = [
  {
    id: "shiftmate", title: "ShiftMate", sub: "Caterpillar Hackathon runner-up", from: "projects",
    tech: ["React", "TypeScript", "Python", "FastAPI", "YOLO", "LightGBM", "Isolation Forest", "LLM + RAG"],
    line: "AI, Full stack", problem: blankProblem, hint: "What was going wrong on site?",
    steps: [
      ["Works offline first", "The app keeps working without a connection."],
      ["Sees people nearby", "Camera-based person detection. This was my part."],
      ["Teaches the operator", "Learning modules inside the app. Also my part."],
    ],
    links: todoLinks,
    // Draft wiring: confirm against the real build.
    nodes: [
      { code: "Re", name: "React + TypeScript", x: 11, y: 50, does: "Draws the screens the operator sees and taps.", sits: "The front of the app." },
      { code: "Fa", name: "Python + FastAPI", x: 38, y: 50, does: "Receives requests from the app and calls the right model.", sits: "The middle. Everything passes through it." },
      { code: "Yo", name: "YOLO", x: 62, y: 8, does: "Finds objects in a camera image, such as a person, and marks where they are.", sits: "Behind the API, on the camera side." },
      { code: "LG", name: "LightGBM", x: 90, y: 28, does: "Learns patterns from tables of data and makes fast predictions.", sits: "Behind the API. [Confirm what it predicts]" },
      { code: "IF", name: "Isolation Forest", x: 84, y: 66, does: "Flags readings that look unlike the rest.", sits: "Behind the API. [Confirm which signals it watches]" },
      { code: "AI", name: "LLM + RAG", x: 60, y: 92, does: "Looks up relevant documents first, then writes an answer from them.", sits: "Behind the API. [Confirm which documents it reads]" },
    ],
    edges: [[0, 1], [1, 2], [1, 3], [1, 4], [1, 5]],
    credits: [["Diya Bijesh", "Person detection, learning modules"], ["[Teammate]", "[Role]"], ["[Teammate]", "[Role]"]],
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
  {
    id: "forkd", title: "Forkd", sub: "[One-line description]", from: "projects",
    tech: ["[Tech one]", "[Tech two]", "[Tech three]"], line: "[Tech used]", problem: blankProblem, hint: "What does it solve?",
    steps: [["[Step one]", "[One short sentence]"], ["[Step two]", "[One short sentence]"], ["[Step three]", "[One short sentence]"]],
    links: todoLinks,
    nodes: [
      { code: "1", name: "[Tech one]", x: 15, y: 50 }, { code: "2", name: "[Tech two]", x: 50, y: 50 }, { code: "3", name: "[Tech three]", x: 85, y: 50 },
    ],
    edges: [[0, 1], [1, 2]],
    credits: [["Diya Bijesh", "[Your role]"]],
  },
];
export const project = (id: string) => PROJECTS.find((p) => p.id === id);

// sidebar library, also used by search
export type LibItem = { id: string; title: string; sub: string; kind: "Albums" | "Playlists" | "Projects" | "Artist" };
export const LIBRARY: LibItem[] = [
  { id: "liked", title: "Liked Projects", sub: "Playlist", kind: "Playlists" },
  { id: "projects", title: "Projects", sub: "Album • Diya", kind: "Albums" },
  { id: "experience", title: "Work Experience", sub: "Album • Diya", kind: "Albums" },
  { id: "achievements", title: "Achievements", sub: "Album • Diya", kind: "Albums" },
  { id: "skills", title: "Skills", sub: "Playlist • Diya", kind: "Playlists" },
  { id: "profile", title: "Diya Bijesh", sub: "Artist", kind: "Artist" },
  { id: "shiftmate", title: "ShiftMate", sub: "Project • Hackathon runner-up", kind: "Projects" },
  { id: "ebay", title: "eBay", sub: "Album • AI Engineering Intern", kind: "Albums" },
  { id: "invoice", title: "AI Invoice Extraction Agent", sub: "Project • eBay", kind: "Projects" },
  { id: "insider-threat", title: "Insider Threat Detection", sub: "Project • SHAP, LIME", kind: "Projects" },
  { id: "upsmart", title: "UpSmart Solutions", sub: "Album • Full Stack Intern", kind: "Albums" },
  { id: "forkd", title: "Forkd", sub: "Project", kind: "Projects" },
];

export type Skill = { code: string; name: string; used: string[] };
export const SKILLS: [string, Skill[]][] = [
  ["Build", [
    { code: "Re", name: "React", used: ["shiftmate"] }, { code: "TS", name: "TypeScript", used: ["shiftmate"] },
    { code: "Py", name: "Python", used: ["shiftmate", "invoice", "insider-threat"] }, { code: "Fa", name: "FastAPI", used: ["shiftmate", "invoice"] },
  ]],
  ["Predict", [
    { code: "Yo", name: "YOLO", used: ["shiftmate"] }, { code: "LG", name: "LightGBM", used: ["shiftmate"] },
    { code: "IF", name: "Isolation Forest", used: ["shiftmate"] }, { code: "AI", name: "LLM + RAG", used: ["shiftmate"] },
  ]],
  ["Trust", [
    { code: "SH", name: "SHAP", used: ["insider-threat"] }, { code: "LI", name: "LIME", used: ["insider-threat"] },
    { code: "Pd", name: "Pydantic", used: ["invoice"] },
  ]],
];
export const GITHUB = "https://github.com/diya-bijesh";
