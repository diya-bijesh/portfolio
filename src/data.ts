// Everything the site says lives here. Text in [square brackets] is still to be filled in by Diya.
export type NodeT = { code: string; name: string; x: number; y: number; does?: string; sits?: string };
export type Project = {
  id: string; title: string; sub: string; from: string; tech: string[]; line: string;
  problem: string[]; hint: string; steps: [string, string][]; links: [string, string][];
  nodes: NodeT[]; edges: [number, number][]; credits: [string, string][];
  /** Optional plain-language version, used instead of the numbered steps, the three problem columns and the node graph. */
  story?: string[]; pitch?: string; note?: string; features?: Feature[];
  /** For projects that run in order: steps before the models, the models side by side, then the steps after. */
  flow?: { before: Step[]; models: Step[]; after: Step[] };
  /** Names for the middle box and the input on the feature map. */
  map?: { hub: string; hubSub: string; icon: string; src: string; srcSub: string };
};
/** One thing the product does: short line for the map, longer line for the solution, and what is behind it. */
export type Step = { icon?: string; code?: string; name: string; sub?: string; points: string[]; tech: string[] };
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
    map: { hub: "ShiftMate", hubSub: "AI assistant in the cab", icon: "digger", src: "The machine", srcSub: "Camera and sensors" },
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
    id: "insider-threat", title: "Adaptive & Explainable Insider Threat Detection", sub: "Research project", from: "projects",
    tech: ["Python", "Logistic Regression", "Random Forest", "XGBoost", "MLP", "1D-CNN", "LSTM", "SHAP", "LIME"],
    line: "Machine learning, SHAP, LIME", problem: [], hint: "Not every threat comes from outside",
    story: [
      "Companies worry a lot about hackers from outside. But sometimes the risk is someone who already has access, like an employee copying files they shouldn’t.",
      "Most security tools follow fixed rules, like flagging every late-night login. But that’s normal for someone on a night shift, and strange for someone who always leaves at six. We wanted something that looks at behaviour, and can also tell you why it flagged someone.",
    ],
    pitch: "A system that spots unusual behaviour at work, and explains why it raised the flag.",
    note: "A flag is a reason to look closer, not proof. We used CMU CERT, a public dataset of simulated employee activity.",
    flow: {
      before: [
        { icon: "data", name: "CMU CERT r4.2", sub: "The dataset", points: ["A public dataset of simulated employee activity.", "1,000 users and about 384,000 sessions.", "Has logins, USB use, web visits, emails and files.", "Only 0.43% of it is a threat, so rare cases count for more in training."], tech: ["CMU CERT r4.2"] },
        { icon: "pulse", name: "Behaviour signals", sub: "18 signals", points: ["Cleans the raw activity and groups it into sessions.", "Turns each session into 18 signals about behaviour.", "For example: late logins, extra USB use, or a sudden jump in web visits."], tech: ["Python"] },
        { icon: "filter", name: "Feature selection", sub: "Keeps what helps", points: ["Checks how closely each signal is linked to a threat.", "Checks how much it helps a model decide.", "Drops signals that say the same thing twice."], tech: ["Mutual Information", "Random Forest", "Pearson Correlation"] },
      ],
      models: [
        { code: "LR", name: "Logistic Regression", points: ["Our simple starting point.", "Shows if the bigger models are really doing better.", "Easy to see how it makes a decision."], tech: ["Machine learning"] },
        { code: "RF", name: "Random Forest", points: ["Asks many small decision trees and combines their answers.", "Works well with table-style data like ours.", "Less likely to be thrown off by one odd detail."], tech: ["Machine learning"] },
        { code: "XG", name: "XGBoost", points: ["Builds trees one after another, each fixing the last one’s mistakes.", "Very strong on table-style data.", "Can give rare threats more importance."], tech: ["Machine learning"] },
        { code: "ML", name: "MLP", points: ["A basic neural network.", "Finds links between signals that simpler models can miss.", "Lets us compare neural networks with tree models."], tech: ["Deep learning"] },
        { code: "CN", name: "1D-CNN", points: ["Scans the data for small, local patterns.", "Learns which patterns matter by itself.", "Sees the data differently from an MLP."], tech: ["Deep learning"] },
        { code: "LS", name: "LSTM", points: ["Made to remember what came before.", "Threats can build up slowly over time.", "Helps catch behaviour that changes bit by bit."], tech: ["Deep learning"] },
      ],
      after: [
        { icon: "sliders", name: "Adaptive weighting", sub: "Six into one", points: ["Combines all six predictions into one score.", "Models that perform better get a bigger say.", "The final answer is normal or suspicious."], tech: ["Weighted ensemble"] },
        { icon: "search", name: "Explainable AI", sub: "SHAP and LIME", points: ["SHAP shows which signals raised or lowered the risk.", "LIME explains why one particular case was flagged.", "So a person can check the reason before doing anything."], tech: ["SHAP", "LIME"] },
      ],
    },
    features: [
      { icon: "pulse", name: "Behaviour Tracking", tag: "Behaviour", short: "Turns daily activity into signals", long: "It turns everyday activity like logins, USB use and web visits into 18 signals.",
        points: ["Reads logins, USB use, web visits, emails and file activity.", "Groups everything into sessions, about 384,000 of them.", "Turns each session into 18 signals, like late logins or extra USB use."], tech: ["Python"] },
      { icon: "filter", name: "Smart Feature Selection", tag: "Selection", short: "Keeps only the useful signals", long: "Three different checks decide which signals really help, and drop the ones that repeat.",
        points: ["Checks how closely each signal is linked to a threat.", "Checks how much it helps a model decide.", "Spots signals that say the same thing twice."], tech: ["Mutual Information", "Random Forest", "Pearson Correlation"] },
      { icon: "layers", name: "Six Models", tag: "Models", short: "Six different ways of looking", long: "Six models study the same behaviour, because each one is good at catching different patterns.",
        points: ["Logistic Regression is the simple starting point.", "Random Forest and XGBoost find patterns in the signals.", "MLP, 1D-CNN and LSTM are neural networks that look for deeper patterns."], tech: ["Logistic Regression", "Random Forest", "XGBoost", "MLP", "1D-CNN", "LSTM"] },
      { icon: "sliders", name: "Adaptive Ensemble", tag: "Ensemble", short: "Stronger models get a bigger say", long: "The six answers are combined into one, and the models that do better count for more.",
        points: ["Combines all six predictions into one score.", "Models that perform better get more weight.", "So no single model decides alone."], tech: ["Weighted ensemble"] },
      { icon: "search", name: "Rare Case Handling", tag: "Rare cases", short: "Threats are only 0.43% of the data", long: "Real threats are very rare, so the models are trained to take them seriously.",
        points: ["Only 0.43% of the data is a threat, so it’s easy to miss.", "Rare threat cases count for more during training.", "Tested on people the models had never seen before."], tech: ["Class weighting", "User-level split"] },
      { icon: "chart", name: "SHAP", tag: "SHAP", short: "Shows what matters most", long: "It shows which signals push a prediction up or down.",
        points: ["Shows which signals matter most overall.", "Shows if a signal raised or lowered the risk.", "Helps us see what the model is really looking at."], tech: ["SHAP"] },
      { icon: "user", name: "LIME", tag: "LIME", short: "Explains one flag at a time", long: "It explains why one particular person was flagged.",
        points: ["Looks at one flagged case at a time.", "Changes small things and watches how the answer moves.", "Gives a simple reason someone can check."], tech: ["LIME"] },
    ],
    links: [], steps: [], nodes: [], edges: [],
    credits: [["Diya Bijesh", "[Your part]"], ["Team of three", "College research project"]],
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
