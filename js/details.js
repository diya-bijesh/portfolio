/* All the text in the panels. This is the file to edit.
   Taken from Agathian's résumé. The problem statements are a first draft in plain words. */

/* Every skill, by group. "tech" in an entry below must use these exact names:
   that is how the Skills page knows where each one was used.
   [icon, name, one line about it] */
const TECH = {
  'Languages': [
    ['code', 'Python', 'Main language for the AI and backend work.'], ['code', 'Java', 'General-purpose programming.'], ['data', 'SQL', 'Querying databases.']
  ],
  'AI and language models': [
    ['book', 'RAG', 'Getting a language model to answer from real documents.'], ['link', 'LangChain', 'Connects search, tools and language models.'], ['link', 'LangGraph', 'Builds AI agents as a graph of steps.'],
    ['chip', 'Ollama', 'Runs language models locally.'], ['chip', 'Cohere', 'Hosted language models.'], ['rank', 'Risk-Greedy planning', 'Picks the most urgent safe action at each step.']
  ],
  'Search and retrieval': [
    ['find', 'Semantic search', 'Searches by meaning instead of exact words.'], ['find', 'Hybrid retrieval', 'Combines more than one way of searching.'], ['rank', 'Reranking', 'Puts the best search results on top.'],
    ['data', 'Embeddings', 'Turns text into numbers that capture its meaning.'], ['find', 'BM25', 'Ranks results by matching keywords.'], ['gear', 'Document processing', 'Automated pipelines that prepare documents.']
  ],
  'Deep learning and vision': [
    ['chip', 'PyTorch', 'Builds and trains neural networks.'], ['eye', 'Vision Transformers', 'Transformer models that read images.'], ['eye', 'U-Net', 'Outlines regions in an image.'], ['eye', 'MedSAM', 'Segment Anything, tuned for medical images.'],
    ['eye', 'Image segmentation', 'Marks exactly which pixels belong to a region.'], ['eye', 'MONAI', 'Deep learning toolkit for medical imaging.'], ['eye', 'OpenCV', 'Image processing.']
  ],
  'Backend': [
    ['plug', 'FastAPI', 'Python framework for building APIs.'], ['plug', 'Node.js', 'Runs JavaScript on the server.'], ['plug', 'Express', 'Web framework for Node.js.'], ['link', 'REST APIs', 'Lets apps talk to each other.'], ['key', 'JWT', 'Secure logins with signed tokens.']
  ],
  'Databases and data': [
    ['data', 'PostgreSQL', 'Relational database.'], ['data', 'pgvector', 'Vector search inside PostgreSQL.'], ['data', 'MongoDB', 'Document database.'], ['map', 'OpenStreetMap', 'Open map and road data.']
  ]
};

/* Each entry is one box, and opens into four rows.
   art   : net, flood, shield, brain or ball
   stack : the diagram. Lanes of boxes, three to a row; null leaves a gap.
           shape is doc, box, store or end. "to" names the boxes each one feeds, in the same row or column.
           about (optional): what the box does. It makes the box clickable.
   where : (optional) for each name in tech, where this project uses it. */
const WORK = [
  {
    name: 'RITES Ltd', role: 'Chatbot Developer Intern', when: 'May 2026 to June 2026', art: 'net',
    problem: 'Vacancies, eligibility rules and selection schedules were spread across recruitment PDFs. Finding one answer meant searching them by hand.',
    solution: 'A chatbot that answers recruitment questions straight from those PDFs. It finds the right passages with semantic search and reranking, then a local Ollama model replies.',
    stack: [
      { title: 'Preparing the documents', tone: 'blue', nodes: [
        { id: 'scrape', shape: 'box', name: 'Web scraper', note: 'RITES Career page', to: ['read'], about: 'Opens the RITES Career page in a headless browser with Playwright, reads the vacancy table and downloads each advertisement PDF. Selection schedules and results are collected too.' },
        { id: 'read', shape: 'box', name: 'Text extraction', note: 'PDF text and OCR', to: ['chunk'], about: 'Pulls the text out of each PDF with pdfplumber, and falls back to PyMuPDF if that fails. Scanned PDFs with no text go through EasyOCR, which keeps table columns apart.' },
        { id: 'chunk', shape: 'box', name: 'Chunks, embeddings', note: 'Split, then encoded', to: ['store'], about: 'Splits each PDF by headings, tables and bullet lists. Every piece is tagged with its vacancy number, section and page, then turned into a 768-number vector by a BGE model.' },
        { id: 'watch', shape: 'box', name: 'Daily monitor', note: 'Runs at 8 am', to: ['scrape'], about: 'A scheduled task runs the scraper every morning and compares the site with the last run, so new vacancies, schedules and results are spotted.' },
        null,
        { id: 'store', shape: 'store', name: 'PostgreSQL', note: 'With pgvector', to: ['filter'], about: 'Holds the vacancy records, schedules, results and every text chunk with its vector, so normal queries and vector search run in the same database.' }
      ] },
      { title: 'Answering a question', tone: 'green', nodes: [
        { id: 'ask', shape: 'end', name: 'Question', note: 'From the user', to: ['api'], about: 'A question in plain English, such as the qualification needed for a post or how to apply for it.' },
        { id: 'api', shape: 'box', name: 'FastAPI', note: 'Backend API', to: ['filter'], about: 'The backend of the chatbot. It takes the question in and sends the finished answer back.' },
        { id: 'filter', shape: 'box', name: 'Vacancy filter', note: 'Finds the right post', to: ['search'], about: 'Looks for a vacancy number or post name in the question and keeps only the chunks for that vacancy, so details from two different posts are not mixed up.' },
        { id: 'llm', shape: 'box', name: 'Ollama', note: 'Local LLM', to: ['check'], about: 'Runs a Qwen 2.5 model locally. It is told to answer only from the retrieved chunks, for one vacancy at a time.' },
        { id: 'rank', shape: 'box', name: 'Reranking', note: 'Best match first', to: ['llm'], about: 'A BGE cross-encoder reads the question together with each result and scores the match. Sections on salary, eligibility or how to apply get a boost when the question is about them.' },
        { id: 'search', shape: 'box', name: 'Hybrid search', note: 'Meaning and keywords', to: ['rank'], about: 'Runs two searches: pgvector finds the 20 closest chunks by meaning, and BM25 finds the top 20 by keyword. Both sets are merged for reranking.' },
        { id: 'check', shape: 'box', name: 'Fact check', note: 'Compares with source', to: ['reply'], about: 'Checks the dates, amounts and deadlines in the draft against the retrieved text. If too few match, the bot says it could not find the information instead of guessing.' },
        { id: 'reply', shape: 'end', name: 'Answer', note: 'With source PDF', to: [], about: 'A formatted reply with the vacancy number and a link to the source PDF, so the user can verify it.' },
        null
      ] }
    ],
    tech: ['Python', 'FastAPI', 'LangChain', 'RAG', 'Hybrid retrieval', 'Semantic search', 'BM25', 'Embeddings', 'Reranking', 'PostgreSQL', 'pgvector', 'SQL', 'Ollama', 'Document processing'],
    where: {
      'Python': 'The whole system: the scrapers, PDF processing, retrieval and the chatbot agent.',
      'FastAPI': 'The backend that receives questions and returns the answers.',
      'LangChain': 'Connects the parts. The custom retriever, the Ollama chat model and the embedding model all plug in through it.',
      'RAG': 'The core of the chatbot. It retrieves the matching parts of the recruitment PDFs first, and the model answers only from those.',
      'Hybrid retrieval': 'Merges the vector search and keyword search results before reranking, so exact vacancy numbers and loosely worded questions both work.',
      'Semantic search': 'Finds the 20 chunks closest in meaning to the question, even when the PDF uses different words.',
      'BM25': 'The keyword half of the search. It finds the 20 chunks that best match the exact words in the question.',
      'Embeddings': 'The BGE base model turns every PDF chunk, and every question, into a vector of 768 numbers.',
      'Reranking': 'The BGE reranker rescores the merged results. Usually the best 3 chunks go to the model, and up to 18 for questions on how to apply.',
      'PostgreSQL': 'Stores vacancies, selection schedules, results, text chunks and a log of each scrape.',
      'pgvector': 'Stores the chunk vectors inside PostgreSQL and compares them with the question by cosine distance.',
      'SQL': 'The query that ranks chunks by vector similarity, limited to the vacancy being asked about.',
      'Ollama': 'Runs the Qwen 2.5 model that writes the answers, on a local machine instead of a paid API.',
      'Document processing': 'Downloads the PDFs, extracts text and tables, runs OCR on scans, and pulls out fields such as qualification, salary and dates.'
    }
  }
];

const PROJECTS = [
  {
    name: 'Sentinel-Agent', role: 'Flood evacuation decision support', art: 'flood',
    problem: 'During a flood, water levels, road closures and shelter space keep changing. Someone still has to decide who to move first, where to send them and which roads are safe.',
    solution: 'A decision support system that simulates the flood and uses a Risk-Greedy planner to recommend safe, feasible dispatches. A human operator approves or overrides each one, and every decision can be audited.',
    stack: [
      { title: 'Modelling the flood', tone: 'blue', nodes: [
        { id: 'osm', shape: 'store', name: 'OpenStreetMap', note: 'Road data', to: ['route'], about: 'Supplies the real road network. Evacuation routes are planned on actual roads instead of straight lines on a map.' },
        { id: 'route', shape: 'box', name: 'Safe routing', note: 'Avoids hazards', to: ['plan'], about: 'Finds routes that keep away from flooded areas and closed roads. The travel cost of each route goes to the planner, so a longer safe road can be compared with a shorter risky one.' },
        { id: 'sim', shape: 'box', name: 'Flood simulator', note: 'People, shelters, roads', to: ['route'], about: 'A dynamic model of the emergency. It simulates how the flood spreads, how people move, how full each shelter is and which roads close, so the plan works from a changing situation.' }
      ] },
      { title: 'Deciding what to do', tone: 'green', nodes: [
        { id: 'rules', shape: 'box', name: 'Safety rules', note: 'Fixed limits', to: ['plan'], about: 'Deterministic safety constraints that every plan has to satisfy. They are fixed rules, not learned ones, so the same unsafe or infeasible dispatch is ruled out every time.' },
        { id: 'plan', shape: 'box', name: 'Risk-Greedy planner', note: 'Picks dispatches', to: ['human'], about: 'The agent that makes the recommendations. It weighs four things for each possible dispatch: hazard level, travel cost, urgency and shelter availability. It then recommends the feasible ones that matter most.' },
        null,
        { id: 'rag', shape: 'box', name: 'RAG guidance', note: 'Disaster advice', to: ['human'], about: 'Retrieves disaster guidance related to the situation and shows it in the same interface, so the operator has something to check the recommendation against.' },
        { id: 'human', shape: 'end', name: 'Operator', note: 'Approve or override', to: ['log'], about: 'A person makes the final call. In the interface, the operator reviews each recommended dispatch and either approves it or overrides it.' },
        { id: 'log', shape: 'store', name: 'Decision log', note: 'Can be audited', to: [], about: 'Records the recommendations, approvals and overrides, so every decision can be traced and reviewed afterwards.' }
      ] }
    ],
    tech: ['Python', 'Risk-Greedy planning', 'RAG', 'OpenStreetMap'],
    where: {
      'Python': 'The simulator, the planner, the routing and the guidance system are all built in Python.',
      'Risk-Greedy planning': 'The decision-making agent. It ranks possible dispatches by hazard level, travel cost, urgency and shelter space, within the fixed safety rules.',
      'RAG': 'Powers the disaster guidance. Relevant advice is retrieved and shown to the operator next to each recommendation.',
      'OpenStreetMap': 'Provides the road network for hazard-aware routing, so routes can avoid flooded and closed roads.'
    }
  },
  {
    name: 'AI Agent Firewall', role: 'Security platform for AI agents', art: 'shield',
    problem: 'AI agents can be tricked into misusing their tools or leaking sensitive data, for example through prompt injection.',
    solution: 'A security layer that checks an agent\'s tool calls while it runs. It scores the risk, then allows the call, blocks it or asks a human, and keeps an audit trail.',
    stack: [
      { title: 'Checking the tool call', tone: 'blue', nodes: [
        { id: 'agent', shape: 'end', name: 'AI agent', note: 'Wants to use a tool', to: ['auth'] },
        { id: 'auth', shape: 'box', name: 'Authorization', note: 'Intent, role, context', to: ['risk'] },
        { id: 'risk', shape: 'box', name: 'Risk scoring', note: 'Behaviour patterns', to: ['policy'] }
      ] },
      { title: 'Making the decision', tone: 'green', nodes: [
        { id: 'audit', shape: 'store', name: 'Audit trail', note: 'Explains why', to: [] },
        { id: 'verdict', shape: 'end', name: 'Decision', note: 'Allow, block or ask', to: ['audit'] },
        { id: 'policy', shape: 'box', name: 'Policy engine', note: 'Applies the rules', to: ['verdict'] }
      ] }
    ],
    tech: ['Python', 'LangGraph', 'FastAPI']
  },
  {
    name: 'MedVision AI', role: 'Brain tumor detection and segmentation', art: 'brain',
    problem: 'Reading a brain MRI means spotting a tumor, working out its type and marking exactly where it is.',
    solution: 'An AI system that helps with all three. Vision Transformers detect and classify the tumor, and U-Net and MedSAM outline the affected region.',
    stack: [
      { title: 'Classification', tone: 'blue', nodes: [
        { id: 'mri', shape: 'doc', name: 'MRI scan', note: 'Input image', to: ['vit', 'seg'] },
        { id: 'vit', shape: 'box', name: 'Vision Transformer', note: 'PyTorch', to: ['type'] },
        { id: 'type', shape: 'end', name: 'Tumor type', note: 'Detected class', to: ['eval'] }
      ] },
      { title: 'Segmentation', tone: 'green', nodes: [
        { id: 'seg', shape: 'box', name: 'U-Net, MedSAM', note: 'Outline the tumor', to: ['mask'] },
        { id: 'mask', shape: 'end', name: 'Tumor region', note: 'Marked on the scan', to: ['eval'] },
        { id: 'eval', shape: 'box', name: 'Evaluation', note: 'F1, Dice, IoU', to: [] }
      ] }
    ],
    tech: ['Python', 'PyTorch', 'Vision Transformers', 'U-Net', 'MedSAM', 'Image segmentation']
  },
  {
    name: 'Sports Club Management', role: 'Club system with an AI assistant', art: 'ball',
    problem: 'A sports club has player records, injuries and daily operations to keep track of, and not everyone should have the same access.',
    solution: 'A full-stack club system with role-based logins. A built-in AI assistant answers everyday questions about player statistics and injury histories.',
    stack: [
      { title: 'Club system', tone: 'blue', nodes: [
        { id: 'jwt', shape: 'box', name: 'JWT login', note: 'Signs users in', to: ['role'], about: 'Checks the password against its bcrypt hash, then issues two signed tokens: a short-lived access token and a refresh token that lasts a day.' },
        { id: 'role', shape: 'box', name: 'Role check', note: 'Who can do what', to: ['api'], about: 'Middleware that verifies the token on every player request and reads the role inside it. Coaches and managers can add players, and only managers can delete them.' },
        { id: 'api', shape: 'box', name: 'Player API', note: 'Node.js, Express', to: ['mongo'], about: 'REST endpoints to view, add, update and delete players by jersey number. Passwords are hashed before they are saved.' },
        null,
        { id: 'embed', shape: 'box', name: 'Player summaries', note: 'Made searchable', to: ['mongo'], about: 'A script writes a one-line summary of each player (name, age, position, nationality, jersey number), turns it into a vector with Cohere and saves both on the player record.' },
        { id: 'mongo', shape: 'store', name: 'MongoDB', note: 'Club records', to: ['find'], about: 'Stores players, their details and their injuries in separate collections. The summary vectors sit on the player records.' }
      ] },
      { title: 'AI assistant', tone: 'green', nodes: [
        { id: 'ask', shape: 'end', name: 'Question', note: 'In plain English', to: ['agent'], about: 'A normal question about the club, such as a player\'s position or injury history.' },
        { id: 'agent', shape: 'box', name: 'LangGraph agent', note: 'Decides the next step', to: ['find'], about: 'Runs the conversation as a loop. It asks the model what to do, and calls the player lookup tool whenever club data is needed.' },
        { id: 'find', shape: 'box', name: 'Player lookup', note: 'Vector search', to: ['join'], about: 'Turns the question into a vector and uses MongoDB Atlas Vector Search to find the closest players, 10 by default.' },
        { id: 'out', shape: 'end', name: 'Answer', note: 'To the user', to: [], about: 'A short, direct reply in plain language.' },
        { id: 'llm', shape: 'box', name: 'Cohere model', note: 'Writes the reply', to: ['out'], about: 'Cohere\'s Command R+ reads the question and the looked-up records, then writes the answer. The temperature is 0 to keep replies consistent.' },
        { id: 'join', shape: 'box', name: 'Details, injuries', note: 'Added to each player', to: ['llm'], about: 'Adds each matching player\'s details and injury records to the search result, so the model sees the full picture.' }
      ] }
    ],
    tech: ['Node.js', 'Express', 'REST APIs', 'MongoDB', 'JWT', 'LangChain', 'LangGraph', 'Cohere', 'Embeddings', 'Semantic search'],
    where: {
      'Node.js': 'Runs the whole backend: the server, the embedding script and the AI agent.',
      'Express': 'Handles the routes for registering, logging in and managing players, with the token check placed in front of the player routes.',
      'REST APIs': 'Player records are read, added, updated and deleted through GET, POST, PUT and DELETE requests.',
      'MongoDB': 'Stores players, details and injuries. Its Atlas Vector Search also powers the assistant\'s player lookup.',
      'JWT': 'Carries the username and role after login, so each request can be checked without logging in again.',
      'LangChain': 'Connects the Cohere models and MongoDB vector search, and defines the player lookup tool the agent can call.',
      'LangGraph': 'Controls the agent\'s loop between the model and the lookup tool until it has an answer.',
      'Cohere': 'Used twice: Command R+ writes the replies, and an Embed v3 model creates the vectors.',
      'Embeddings': 'Each player\'s summary is stored as a vector, and each question is turned into one to compare against them.',
      'Semantic search': 'Finds players that match the meaning of a question, not only an exact name.'
    }
  }
];

const EDUCATION = [
  { title: 'B.Tech in Computer Science', lines: ['Specialization in Blockchain', 'VIT Vellore', 'August 2023 to present'], score: '8.15', unit: 'CGPA out of 10' },
  { heading: 'School', title: 'OOHS Al Warqa\'a', lines: ['CBSE, Dubai'], scores: [['82%', 'Grade 12'], ['84%', 'Grade 10']] },
  { heading: 'Additional course', title: 'Prompt Engineering for GenAI', lines: ['Internshala Trainings, online'], score: '95%', unit: 'Score' }
];

/* About me. Add paragraphs as text in the list. A link with no url shows as "Coming soon". */
const ABOUT = {
  hello: 'Hi, I\'m Agathian.',
  paragraphs: [
    'I\'m a Computer Science student at VIT Vellore. I\'m looking for roles where I can build AI agents, or work with data to make changes and solve real-world problems.',
    'Outside of tech, I\'m passionate about filming and sports.'
  ],
  links: [
    { icon: 'mail', name: 'Gmail', text: 'agasidequests005@gmail.com', url: 'mailto:agasidequests005@gmail.com' },
    { icon: 'in', name: 'LinkedIn', text: 'linkedin.com/in/agathian05', url: 'https://www.linkedin.com/in/agathian05' },
    { icon: 'git', name: 'GitHub', text: 'github.com/Agathian005', url: 'https://github.com/Agathian005' },
    { icon: 'doc', name: 'Résumé', text: 'Open the PDF', url: 'https://agathian.vercel.app/resume/Agathian-Balasubramanian-Resume.pdf' }
  ]
};
