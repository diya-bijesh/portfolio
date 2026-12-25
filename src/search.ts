import { LIBRARY, project, SKILLS, type LibItem } from "./data";

/** Extra words people might type that are not written on the page itself. Add more here any time. */
const WORDS: Record<string, string[]> = {
  shiftmate: ["Project", "Hackathon", "Caterpillar", "Runner-up", "Award", "AI", "ML", "Machine learning", "Computer vision", "Full stack", "Web app", "Chatbot", "Voice assistant", "Team project"],
  "insider-threat": ["Project", "AI", "ML", "Machine learning", "Deep learning", "Explainable AI", "XAI", "Neural networks", "Cybersecurity", "Security", "Anomaly detection", "Research", "Data science", "College project", "Team project"],
  "plant-disease": ["Project", "AI", "ML", "Machine learning", "Deep learning", "Computer vision", "Image classification", "Neural networks", "CNN", "Transfer learning", "Explainable AI", "XAI", "Agriculture", "Farming", "Crops", "Web app", "Data science", "College project", "Team project"],
  invoice: ["Project", "AI", "AI agent", "Generative AI", "GenAI", "Automation", "eBay", "Internship", "Document extraction", "Backend", "API"],
  "hub-page": ["Project", "AI", "AI agent", "Generative AI", "GenAI", "Automation", "eBay", "Internship", "Google Sheets"],
  forkd: ["Project", "Mobile app", "Android", "iOS", "Full stack", "Food delivery", "Payments", "UpSmart", "Internship", "Database", "Startup"],
  projects: ["Projects", "Portfolio", "ShiftMate", "Insider Threat Detection", "Plant Leaf Disease Detection"],
  experience: ["Work experience", "Internship", "Job", "Career", "eBay", "UpSmart", "AI Engineering Intern", "Full Stack Developer Intern"],
  harvard: ["Harvard", "HarvardX", "edX", "Course", "Certificate", "Certification", "Achievement", "R", "ggplot2", "Data visualization", "Data science", "Exploratory data analysis", "Statistics", "Charts", "Graphs", "Patterns", "Insights", "Critical evaluation", "Communicating insights", "Business decisions", "95%"],
  ebay: ["Internship", "Work experience", "AI Engineering Intern", "AI", "AI agents", "Glean Enterprise AI", "Prompt engineering", "LLMs", "Python", "FastAPI", "Pydantic", "XML", "HTML", "2026"],
  upsmart: ["Internship", "Work experience", "Full Stack Developer Intern", "Forkd", "React Native", "JavaScript", "Supabase", "Razorpay", "REST APIs", "Mobile app development", "Agile", "Time zones", "2025"],
  achievements: ["Hackathon", "Caterpillar", "Runner-up", "Award", "Prize", "Certificate", "Harvard", "HarvardX", "Course", "Data visualization", "ShiftMate"],
  skills: ["Skills", "Tech stack", "Tools", "Technologies", ...SKILLS.flatMap(([, , s]) => s.map((x) => x.name))],
  liked: ["Liked", "Saved", "Favourite", "Favorite"],
  profile: ["LinkedIn", "Gmail", "Email", "Mail", "Contact", "GitHub", "Resume", "CV", "About me", "Bio", "Education", "College", "University", "Degree", "VIT", "B.Tech", "Computer Science", "Data Science", "Student", "Hire", "HarvardX", "Certificate", "Dance", "Music"],
};
const SMALL = new Set("a an and any are at by did do does for from has have her in into is it me my of on or she show that the there to used using was which who with worked you your".split(" "));

const cut = (s: string) => s.toLowerCase().replace(/[’']/g, "").split(/[^a-z0-9]+/).filter(Boolean);
const single = (w: string) => (w.length > 4 && w.endsWith("s") && !w.endsWith("ss") ? w.slice(0, -1) : w);

type Entry = { item: LibItem; title: string[]; labels: { text: string; words: string[] }[]; body: string[] };
const INDEX: Entry[] = LIBRARY.map((item) => {
  const p = project(item.id);
  const steps = p ? [...(p.flow ? [...p.flow.before, ...p.flow.models, ...p.flow.after] : []), ...(p.path?.steps ?? [])] : [];
  const labels = [...(WORDS[item.id] ?? []), ...(p ? [...p.tech, ...steps.flatMap((s) => [s.name, ...s.tech]), ...(p.features ?? []).flatMap((f) => [f.name, ...f.tech])] : [])];
  const text = p ? [p.sub, p.line, p.hint, p.pitch ?? "", p.note ?? "", ...(p.story ?? []), ...p.credits.flat(), ...steps.flatMap((s) => [s.sub ?? "", ...s.points]), ...(p.features ?? []).flatMap((f) => [f.short, f.long, ...f.points])] : [item.sub];
  return { item, title: cut(item.title), labels: [...new Set(labels)].map((t) => ({ text: t, words: cut(t) })), body: cut(text.filter((t) => !t.startsWith("[")).join(" ")) };
});

/** Off by at most one letter, so small typos still find something. */
function near(a: string, b: string) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0; while (i < a.length && a[i] === b[i]) i++;
  const x = a.slice(i), y = b.slice(i);
  return x.slice(1) === y.slice(1) || x.slice(1) === y || x === y.slice(1) || (x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2));
}
/** 3 whole word, 2 start of a word, 1 inside a word (GBM in LightGBM). Very short searches such as AI only match whole words. */
const fit = (q: string, w: string, inside: boolean, loose: boolean) =>
  w === q || single(w) === q ? 3 : q.length > 2 && w.startsWith(q) ? 2 : inside && q.length > 2 && w.includes(q) ? 1 : loose && q.length > 4 && near(q, w) ? 1 : 0;

export type Hit = { item: LibItem; why?: string };
export function find(query: string): Hit[] {
  const all = cut(query).map(single), words = all.filter((w) => !SMALL.has(w)), q = words.length ? words : all;
  if (!q.length) return [];
  const run = (loose: boolean) => INDEX.map((e) => {
    let score = project(e.item.id) ? 1 : 0; const why = new Set<string>();
    for (const w of q) {
      const t = Math.max(0, ...e.title.map((x) => fit(w, x, true, loose)));
      let best = 0, label = "";
      for (const l of e.labels) { const f = Math.max(0, ...l.words.map((x) => fit(w, x, true, loose))); if (f > best || (f === best && f > 0 && l.text.length < label.length)) { best = f; label = l.text; } }
      // plain sentences need the whole word, or a long enough start of one, so SHAP does not find "shape"
      const b = Math.max(0, ...e.body.map((x) => (w.length > 4 || x === w || single(x) === w ? fit(w, x, false, loose) : 0)));
      if (!t && !best && !b) return null;
      if (e.labels.some((l) => l.words.join(" ") === q.join(" "))) score += 4; // the exact skill or topic
      score += t * 10 + best * 6 + b;
      if (!t && best) why.add(label);
    }
    return { item: e.item, why: [...why].join(", ") || undefined, score };
  }).filter((h) => h !== null).sort((a, b) => b.score - a.score);
  const hits = run(false);
  return hits.length ? hits : run(true);
}
