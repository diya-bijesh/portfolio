// Everything the site says lives here. Text in [square brackets] is still to be filled in by Diya.
export type NodeT = { code: string; name: string; x: number; y: number; does?: string; sits?: string };
export type Project = {
  id: string; title: string; sub: string; from: string; tech: string[]; line: string;
  problem: string[]; hint: string; steps: [string, string][]; links: [string, string][];
  nodes: NodeT[]; edges: [number, number][]; credits: [string, string][];
  /** Optional plain-language version, used instead of the numbered steps, the three problem columns and the node graph. */
  story?: string[]; pitch?: string; note?: string; features?: Feature[];
  /** For projects that run in order: steps before the models, the models side by side, then the steps after. */
  flow?: { before: Step[]; models: Step[]; after: Step[]; why?: string };
  /** Loop: out along the top and back along the bottom (7 steps). Fork: 3 steps, a yes/no split, then 1 step or 3 steps. Meet: 5 steps in a row that meet in the middle, then 3 below. Grow: 2 steps, 3 branches (the third is the winner and carries on), then 2 more. */
  path?: { kind: "loop" | "fork" | "meet" | "grow"; steps: Step[]; yes?: string; no?: string };
  /** Link to a live version anyone can try. */
  app?: string;
  /** Names for the middle box and the input on the feature map. */
  map?: { hub: string; hubSub: string; icon: string; src: string; srcSub: string };
};
/** One thing the product does: short line for the map, longer line for the solution, and what is behind it. */
export type Step = { icon?: string; code?: string; name: string; sub?: string; points: string[]; tech: string[] };
export type Feature = { icon: string; name: string; tag: string; short: string; long: string; points: string[]; tech: string[] };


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
    tech: ["Glean Enterprise AI", "LLM", "Python", "FastAPI", "Pydantic", "XML"],
    line: "Glean, FastAPI, Pydantic", problem: [], hint: "Can an AI agent read any invoice?",
    story: [
      "A company gets a lot of invoices every day, and pulling the details out of them usually means paying for expensive software.",
      "That software mostly works when an invoice follows a set format with the right words. Our goal was to see if an AI agent built in Glean could do the same job, and also handle unstructured and multilingual invoices.",
    ],
    pitch: "An AI agent that reads an invoice, finds the important details, and checks them before passing them on.",
    note: "It starts and ends with the Glean agent.",
    path: {
      kind: "loop",
      steps: [
        { icon: "file", name: "Invoice", sub: "Any format", points: ["Someone gives the agent an invoice.", "It can be unstructured, or in another language."], tech: ["PDF"] },
        { icon: "robot", name: "Glean agent", sub: "Reads it", points: ["This is where the invoice comes in.", "Glean’s own reader pulls the text out of it, right inside the agent.", "Then the text is sent on to the backend."], tech: ["Glean Enterprise AI", "Glean reader"] },
        { icon: "link", name: "FastAPI", sub: "Passes it on", points: ["Connects the Glean agent to the Python side.", "Takes the text and sends it to the LLM."], tech: ["Python", "FastAPI"] },
        { icon: "search", name: "LLM", sub: "Understands it", points: ["Works out what each part of the invoice means.", "Finds details like the invoice number, vendor, date and total."], tech: ["LLM"] },
        { icon: "tools", name: "Pydantic", sub: "Checks it", points: ["Checks that the details are all there and in the right form.", "Catches things like a missing field or a wrong date.", "This is also where the XML is generated."], tech: ["Python", "Pydantic", "XML"] },
        { icon: "robot", name: "Back to Glean", sub: "Gets the result", points: ["The checked details go back to the same Glean agent.", "The agent then gives the final result."], tech: ["Glean Enterprise AI"] },
        { icon: "layout", name: "XML", sub: "Final output", points: ["The agent gives back the XML that was made in the Pydantic step.", "Every invoice comes out in the same shape."], tech: ["XML"] },
      ],
    },
    features: [
      { icon: "layout", name: "Handles messy invoices", tag: "Handles messy invoices", short: "Unstructured and multilingual", long: "It works with unstructured invoices in different languages, instead of expecting one fixed format.", points: [], tech: [] },
      { icon: "search", name: "Finds what matters", tag: "Finds what matters", short: "Number, vendor, date and total", long: "An LLM picks out the important details, even when each vendor words them differently.", points: [], tech: [] },
      { icon: "tools", name: "Checks the AI", tag: "Checks the AI", short: "Pydantic looks for mistakes", long: "A Python layer checks every detail, so missing fields or wrong dates get caught.", points: [], tech: [] },
      { icon: "file", name: "Clean output", tag: "Clean output", short: "XML every time", long: "The checked details come back as one clean XML structure.", points: [], tech: [] },
    ],
    links: [], steps: [], nodes: [], edges: [],
    credits: [["Diya Bijesh", "AI Engineering Intern"]],
  },
  {
    id: "hub-page", title: "Hub Page Draft Automation Agent", sub: "Built at eBay", from: "ebay",
    tech: ["Glean Enterprise AI", "AI agents", "API", "Google Sheets", "HTML"],
    line: "Glean, Google Sheets, HTML", problem: [], hint: "Every new product needs a page",
    story: [
      "eBay has Hub Pages that show the details of the products available on it. Whenever a new product comes in, someone has to go and build a new page for it by hand.",
      "So we made an AI agent to do that part.",
    ],
    pitch: "You type a product name. If it already has a Hub Page, you get the link. If not, the agent makes a draft page for it.",
    note: "This is a two-agent project. I built the draft agent.",
    path: {
      kind: "fork", yes: "Already there", no: "New product",
      steps: [
        { icon: "tag", name: "Product name", sub: "You type it in", points: ["You go to the agent and type the name of a product.", "That’s all it needs."], tech: ["Glean Enterprise AI"] },
        { icon: "robot", name: "Draft agent", sub: "The part I built", points: ["Takes the product name and runs all the steps.", "It’s one of two agents in this project."], tech: ["Glean Enterprise AI"] },
        { icon: "data", name: "Sheet check", sub: "Does it exist?", points: ["Looks in a Google Sheet to see if the product already has a Hub Page.", "What happens next depends on the answer."], tech: ["Google Sheets"] },
        { icon: "link", name: "Page link", sub: "Done", points: ["The product already has a page, so the agent just gives you the link.", "No duplicate page gets made."], tech: ["Google Sheets"] },
        { icon: "sliders", name: "API", sub: "Builds HTML", points: ["The product is new, so the agent calls an API.", "It puts together the basic HTML for the page."], tech: ["API", "HTML"] },
        { icon: "layout", name: "Draft page", sub: "Basic HTML", points: ["A simple draft page is created for the product.", "It’s a starting point, not the finished page."], tech: ["HTML"] },
        { icon: "tools", name: "Sheet update", sub: "ID and URL", points: ["The new Hub Page ID and URL are added to the Google Sheet.", "The next agent picks it up from there."], tech: ["Google Sheets"] },
      ],
    },
    features: [
      { icon: "tag", name: "Just type a name", tag: "Just type a name", short: "No page building by hand", long: "You type a product name, and the agent takes care of the rest.", points: [], tech: [] },
      { icon: "data", name: "Checks before building", tag: "Checks before building", short: "No duplicate pages", long: "It looks in a Google Sheet first. If the page already exists, you just get the link.", points: [], tech: [] },
      { icon: "layout", name: "Makes a draft page", tag: "Makes a draft page", short: "For new products", long: "If the product is new, it creates a draft page with the basic HTML.", points: [], tech: [] },
      { icon: "tools", name: "Keeps the sheet updated", tag: "Keeps the sheet updated", short: "Saves the ID and URL", long: "The new page’s ID and URL go back into the Google Sheet.", points: [], tech: [] },
      { icon: "user", name: "Human in the loop", tag: "Human in the loop", short: "Someone approves it first", long: "It makes a draft on purpose, so a person, like a manager, can approve it before the agent is allowed to publish the page.", points: [], tech: [] },
      { icon: "robot", name: "A two-agent project", tag: "A two-agent project", short: "I built the draft agent", long: "Two agents work together here. I built the one that makes the draft.", points: [], tech: [] },
    ],
    links: [], steps: [], nodes: [], edges: [],
    credits: [["Diya Bijesh", "Draft agent"]],
  },
  {
    id: "forkd", title: "Forkd", sub: "Built at UpSmart Solutions", from: "upsmart",
    tech: ["React Native", "JavaScript", "Supabase", "Razorpay", "REST APIs"],
    line: "React Native, Supabase, Razorpay", problem: [], hint: "Home food, minus the cooking",
    story: [
      "Right now, so many working people crave a home-cooked meal but don’t have the time to make one. At the same time, there are a lot of home chefs who could be making money from their food, but don’t have a place to sell it.",
      "Forkd is the app that solves both. Home chefs get to earn from what they already love cooking, and busy people get real home food without stepping into the kitchen.",
    ],
    pitch: "A mobile app where home chefs can sell their food, and busy people can order home-cooked meals.",
    note: "Chefs come in from one side, customers from the other, and the app connects them.",
    path: {
      kind: "meet",
      steps: [
        { icon: "hat", name: "Home chefs", sub: "They cook", points: ["People who cook really well at home.", "Forkd gives them a way to earn from it."], tech: ["React Native"] },
        { icon: "layout", name: "Show meals", sub: "What’s cooking", points: ["Chefs put up the meals they make.", "Customers can then find them in the app."], tech: ["React Native", "Supabase"] },
        { icon: "phone", name: "Forkd app", sub: "Where they meet", points: ["One mobile app for both chefs and customers.", "I built screens for it and connected them to the backend."], tech: ["React Native", "JavaScript"] },
        { icon: "tag", name: "Pick a meal", sub: "And a time", points: ["Customers look through the meals and choose one.", "They can schedule the order for when they need it."], tech: ["React Native", "Supabase"] },
        { icon: "user", name: "Customers", sub: "They order", points: ["Mostly working people who don’t have time to cook.", "They get home-cooked food without making it themselves."], tech: ["React Native"] },
        { icon: "data", name: "Supabase", sub: "Keeps the data", points: ["The backend of the app.", "It stores things like meals and orders.", "The app talks to it through REST APIs."], tech: ["Supabase", "REST APIs"] },
        { icon: "card", name: "Razorpay", sub: "Takes payments", points: ["Customers pay for their order online.", "Adding Razorpay to the app was one of my main parts.", "The app shows if a payment went through or failed."], tech: ["Razorpay", "React Native"] },
        { icon: "truck", name: "Order tracking", sub: "Where’s my food", points: ["Once the order is placed, customers can follow how it’s going."], tech: ["React Native", "Supabase"] },
      ],
    },
    features: [
      { icon: "hat", name: "For home chefs", tag: "For home chefs", short: "Earn from cooking", long: "Home chefs can show their meals, get orders and earn from their cooking.", points: [], tech: [] },
      { icon: "user", name: "For busy people", tag: "For busy people", short: "Home food, no cooking", long: "Customers can find home-cooked meals without having to make them.", points: [], tech: [] },
      { icon: "clock", name: "Order ahead", tag: "Order ahead", short: "Pick a time that works", long: "Customers can schedule an order for when they need it.", points: [], tech: [] },
      { icon: "card", name: "Online payment", tag: "Online payment", short: "Razorpay, one of my main parts", long: "I added Razorpay to the app, so customers can pay for their orders online.", points: [], tech: [] },
      { icon: "truck", name: "Order tracking", tag: "Order tracking", short: "Follow the order", long: "Customers can see how their order is going after they place it.", points: [], tech: [] },
    ],
    links: [], steps: [], nodes: [], edges: [],
    credits: [["Diya Bijesh", "Full Stack Developer Intern"]],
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
      why: "Why we used it",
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
  {
    id: "plant-disease", title: "Plant Leaf Disease Detection", sub: "Deep learning project", from: "projects",
    tech: ["Python", "TensorFlow", "Keras", "ResNet50", "MobileNetV2", "CNN", "Grad-CAM", "scikit-learn", "Streamlit"],
    line: "Deep learning, Grad-CAM, Streamlit", problem: [], hint: "What if a photo could spot the disease?",
    app: "https://plant-disease-diya.streamlit.app",
    story: [
      "Pests and diseases ruin an estimated 17 to 30% of the world’s major crops every year. Most plant diseases can be treated if they’re caught early, but a lot of them look the same, and most farmers don’t have an expert nearby to ask.",
      "What almost everyone does have is a phone with a camera. So we wanted to see if one photo of a leaf could be enough to find out what’s wrong with it.",
    ],
    pitch: "A web app where you upload a photo of a leaf. It tells you the plant, the disease, and shows where on the leaf it looked.",
    note: "It was trained and tested on clean photos of single leaves. Photos from a real field would be harder.",
    path: {
      kind: "grow",
      steps: [
        { icon: "leaf", name: "Leaf photos", sub: "The dataset", points: ["More than 54,000 leaf photos from PlantVillage, a public dataset.", "38 classes across 14 crops, both sick and healthy.", "80% to learn from, 10% to check along the way, and 10% kept aside for the final test."], tech: ["PlantVillage"] },
        { icon: "sliders", name: "Preparation", sub: "Resize and vary", points: ["Every photo is made the same size.", "Training photos are flipped, turned and zoomed a little.", "So the models learn the disease, not just the photos."], tech: ["TensorFlow", "tf.data"] },
        { code: "CN", name: "Custom CNN", sub: "91.09%", points: ["A small model we built from scratch.", "Shows how far we could get without any help.", "Good for its size, but slower and less steady to train."], tech: ["Keras", "CNN"] },
        { code: "MN", name: "MobileNetV2", sub: "92.08%", points: ["Already knows how to see, from millions of everyday photos.", "We only taught it the last part: leaves.", "About 10 times smaller than ResNet50, so it would suit a phone app."], tech: ["Keras", "Transfer learning"] },
        { code: "RN", name: "ResNet50", sub: "94.55%, the winner", points: ["Also starts with what it learned from everyday photos.", "The most accurate of the three: 94.55% on 5,431 photos it had never seen.", "So this is the one that runs in the app."], tech: ["Keras", "Transfer learning"] },
        { icon: "search", name: "Grad-CAM", sub: "Shows why", points: ["Makes a heatmap of where the model looked.", "The bright parts mattered most.", "So you can check it looked at the sick part of the leaf, not the background."], tech: ["Grad-CAM", "TensorFlow"] },
        { icon: "phone", name: "Web app", sub: "Try it yourself", points: ["Upload a leaf photo from your phone or laptop.", "You get the plant, the disease and how sure the model is.", "Also shows the top three guesses and the heatmap.", "The app sleeps when nobody is using it, so it can take a minute to wake up."], tech: ["Streamlit"] },
      ],
    },
    features: [
      { icon: "leaf", name: "Names the disease", tag: "Names the disease", short: "From just one photo", long: "Upload a photo of a leaf and it tells you the plant and the disease, or that it’s healthy.", points: [], tech: [] },
      { icon: "layers", name: "Best of three models", tag: "Best of three models", short: "The winner got 94.55%", long: "We trained three models and compared them. ResNet50 did best, with 94.55% on photos it had never seen.", points: [], tech: [] },
      { icon: "search", name: "Shows where it looked", tag: "Shows where it looked", short: "A heatmap on the leaf", long: "A heatmap shows which part of the leaf led to the answer, so you don’t have to just trust it.", points: [], tech: [] },
      { icon: "chart", name: "Top three guesses", tag: "Top three guesses", short: "And how sure it is", long: "Some diseases look alike, so it shows the three most likely ones and how sure it is.", points: [], tech: [] },
      { icon: "phone", name: "Works in the browser", tag: "Works in the browser", short: "Nothing to install", long: "It’s a live web app, so it opens from a link on a phone or a laptop.", points: [], tech: [] },
    ],
    links: [], steps: [], nodes: [], edges: [],
    credits: [["Diya Bijesh", "Deep learning project"], ["Team of two", "College project"]],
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
  { id: "plant-disease", title: "Plant Leaf Disease Detection", sub: "In Projects", kind: "Albums", inside: "projects" },
  { id: "harvard", title: "Data Science: Visualization", sub: "HarvardX course, in Achievements", kind: "Albums", inside: "achievements" },
  { id: "ebay", title: "eBay", sub: "In Work Experience", kind: "Albums", inside: "experience" },
  { id: "upsmart", title: "UpSmart Solutions", sub: "In Work Experience", kind: "Albums", inside: "experience" },
  { id: "invoice", title: "AI Invoice Extraction Agent", sub: "In Work Experience, eBay", kind: "Albums", inside: "experience" },
  { id: "hub-page", title: "Hub Page Draft Automation Agent", sub: "In Work Experience, eBay", kind: "Albums", inside: "experience" },
  { id: "forkd", title: "Forkd", sub: "In Work Experience, UpSmart", kind: "Albums", inside: "experience" },
];
export const albumOf = (id: string) => LIBRARY.find((l) => l.id === id)?.inside ?? id;

/** `note` is how I used it. `used` lists the pages it links to. `course` is a plain line for things with no page of their own. */
export type Skill = { code: string; name: string; note: string; used: string[]; course?: string };
export const SKILLS: [string, string, Skill[]][] = [
  ["Build", "Apps and backends", [
    { code: "Py", name: "Python", note: "Runs the backend in ShiftMate, the invoice checks at eBay, and the models in my research and deep learning projects.", used: ["shiftmate", "invoice", "insider-threat", "plant-disease"] },
    { code: "Re", name: "React", note: "The operator screens and the supervisor dashboard in ShiftMate are built with it.", used: ["shiftmate"] },
    { code: "TS", name: "TypeScript", note: "The whole ShiftMate frontend is written in it.", used: ["shiftmate"] },
    { code: "JS", name: "JavaScript", note: "Used with React Native to build the Forkd app.", used: ["forkd"] },
    { code: "RN", name: "React Native", note: "Built mobile screens for Forkd and connected them to the backend.", used: ["forkd"] },
    { code: "Ht", name: "HTML", note: "The Hub Page agent creates its draft pages in HTML.", used: ["hub-page"] },
    { code: "Fa", name: "FastAPI", note: "Connects the Glean agent to the Python side at eBay, and runs the ShiftMate backend.", used: ["invoice", "shiftmate"] },
    { code: "AP", name: "REST APIs", note: "How the Forkd app talks to its backend, and how the invoice agent passes its data along.", used: ["forkd", "invoice"] },
    { code: "St", name: "Streamlit", note: "Turned the plant disease model into a web app anyone can open.", used: ["plant-disease"] },
    { code: "Su", name: "Supabase", note: "The backend of Forkd. It keeps things like meals and orders.", used: ["forkd"] },
    { code: "Rz", name: "Razorpay", note: "Added online payments to Forkd. This was one of my main parts.", used: ["forkd"] },
  ]],
  ["Predict", "AI, machine learning and data", [
    { code: "Gl", name: "Glean Enterprise AI", note: "Built AI agents with it at eBay: one that reads invoices, and one that drafts Hub Pages.", used: ["invoice", "hub-page"] },
    { code: "AI", name: "LLM + RAG", note: "Ask Cat uses it to answer machine questions from our knowledge base. At eBay, an LLM works out what each part of an invoice means.", used: ["shiftmate", "invoice"] },
    { code: "MP", name: "MediaPipe", note: "Person detection for ShiftMate, so the camera can warn when someone gets too close to the machine.", used: ["shiftmate"] },
    { code: "LG", name: "LightGBM", note: "Predicts how long a job will take in ShiftMate, as a time range.", used: ["shiftmate"] },
    { code: "XG", name: "XGBoost", note: "One of the six models that look for suspicious behaviour. Very strong on table-style data.", used: ["insider-threat"] },
    { code: "RF", name: "Random Forest", note: "Used twice: as one of the six models, and to check which behaviour signals really matter.", used: ["insider-threat"] },
    { code: "LR", name: "Logistic Regression", note: "Our simple starting point, to see if the bigger models were really doing better.", used: ["insider-threat"] },
    { code: "LS", name: "LSTM", note: "Looks at behaviour over time, since threats can build up slowly.", used: ["insider-threat"] },
    { code: "CN", name: "1D-CNN", note: "Scans the behaviour signals for small, local patterns.", used: ["insider-threat"] },
    { code: "ML", name: "MLP", note: "A basic neural network, used to compare deep learning with the tree models.", used: ["insider-threat"] },
    { code: "TF", name: "TensorFlow and Keras", note: "Used to build and train the models that recognise plant diseases.", used: ["plant-disease"] },
    { code: "Cv", name: "CNN", note: "Built a small image model from scratch to recognise plant diseases, and compared it with bigger ready-made ones.", used: ["plant-disease"] },
    { code: "TL", name: "Transfer Learning", note: "Took MobileNetV2 and ResNet50, which already know everyday photos, and taught them leaves.", used: ["plant-disease"] },
    { code: "Fe", name: "Feature Engineering", note: "Turned raw logins, USB use and web visits into 18 behaviour signals, then kept the ones that help.", used: ["insider-threat"] },
    { code: "Np", name: "NumPy", note: "Used to shuffle and split the leaf photos, and to work with the model’s predictions.", used: ["plant-disease"] },
    { code: "Pa", name: "Pandas", note: "Put the results of the three plant disease models in one table to compare them.", used: ["plant-disease"] },
    { code: "Mp", name: "Matplotlib", note: "Drew the training charts and the heatmaps on the leaves.", used: ["plant-disease"] },
    { code: "R", name: "R and ggplot2", note: "Explored data and made visualizations with them in my HarvardX course.", used: ["harvard"] },
  ]],
  ["Trust", "Checking and explaining", [
    { code: "SH", name: "SHAP", note: "Shows which signals raised or lowered the risk in a prediction.", used: ["insider-threat"] },
    { code: "LI", name: "LIME", note: "Explains why one particular case was flagged.", used: ["insider-threat"] },
    { code: "GC", name: "Grad-CAM", note: "Makes a heatmap that shows which part of the leaf the model looked at.", used: ["plant-disease"] },
    { code: "IF", name: "Isolation Forest", note: "Flags anything unusual in how the machine is running.", used: ["shiftmate"] },
    { code: "Sk", name: "scikit-learn", note: "Measured how well the plant disease model does on each of the 38 classes.", used: ["plant-disease"] },
    { code: "Pd", name: "Pydantic", note: "Checks every invoice detail, and catches things like a missing field or a wrong date.", used: ["invoice"] },
    { code: "Px", name: "Pydantic-XML", note: "Turns the checked invoice details into XML, so every invoice comes out in the same shape.", used: ["invoice"] },
    { code: "Me", name: "Model Evaluation", note: "Compared the models using precision, recall and F1-score, plus ROC-AUC for insider threats.", used: ["insider-threat", "plant-disease"] },
  ]],
  ["Tools", "Cloud, databases and design", [
    { code: "Gi", name: "Git and GitHub", note: "Where I keep my code and its history.", used: [], course: "My development projects" },
    { code: "Fi", name: "Figma", note: "For UI and UX design, and for planning this portfolio.", used: [], course: "This portfolio" },
    { code: "Co", name: "Google Colab", note: "Trained the plant disease models here, on a free GPU.", used: ["plant-disease"] },
    { code: "Gr", name: "Gradio", note: "Made a quick demo to test the plant disease model before building the real app.", used: ["plant-disease"] },
    { code: "My", name: "MySQL", note: "Relational databases and SQL queries.", used: [], course: "Database coursework" },
    { code: "Rd", name: "AWS RDS", note: "Managed relational databases on AWS.", used: [], course: "AWS cloud coursework" },
    { code: "Dy", name: "AWS DynamoDB", note: "AWS’s NoSQL database.", used: [], course: "AWS cloud coursework" },
    { code: "Vp", name: "AWS VPC", note: "Private networks on AWS.", used: [], course: "AWS cloud coursework" },
    { code: "Cf", name: "AWS CloudFront", note: "Delivers content faster by serving it close to the user.", used: [], course: "AWS cloud coursework" },
    { code: "Cw", name: "AWS CloudWatch", note: "Monitoring and logs for things running on AWS.", used: [], course: "AWS cloud coursework" },
  ]],
];
export const GITHUB = "https://github.com/diya-bijesh";
export const EMAIL = "diyabijesh05@gmail.com";
export const LINKEDIN = "https://www.linkedin.com/in/diyarb";
/** The PDF lives in public/. This copy has no phone number, because anyone can open it. */
export const RESUME = "/Diya-Bijesh-Resume.pdf";
export const CERTIFICATE = "https://courses.edx.org/certificates/3b240024000c4716976e8d2344731669";
