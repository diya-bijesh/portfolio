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
    ['chip', 'Ollama', 'Runs language models locally.'], ['chip', 'Cohere', 'Hosted language models.'], ['chip', 'MaskablePPO', 'Reinforcement learning that rules out invalid actions.']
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
           shape is doc, box, store or end. "to" names the boxes each one feeds, in the same row or column. */
const WORK = [
  {
    name: 'RITES Ltd', role: 'Chatbot Developer Intern', when: 'May 2026 to June 2026', art: 'net',
    problem: 'Vacancies, eligibility rules and selection schedules were spread across recruitment PDFs. Finding one answer meant searching them by hand.',
    solution: 'A chatbot that answers recruitment questions straight from those PDFs. It finds the right passages with semantic search and reranking, then a local Ollama model replies.',
    stack: [
      { title: 'Preparing documents', tone: 'blue', nodes: [
        { id: 'pdf', shape: 'doc', name: 'Recruitment PDFs', note: 'Source files', to: ['pipe'] },
        { id: 'pipe', shape: 'box', name: 'Processing pipeline', note: 'Automated', to: ['store'] },
        { id: 'store', shape: 'store', name: 'pgvector', note: 'Vector store', to: ['search'] }
      ] },
      { title: 'Answering questions, with LangChain', tone: 'green', nodes: [
        { id: 'ask', shape: 'end', name: 'Question', note: 'From the user', to: ['api'] },
        { id: 'api', shape: 'box', name: 'FastAPI', note: 'Backend API', to: ['search'] },
        { id: 'search', shape: 'box', name: 'Semantic search', note: 'Dense retrieval', to: ['rank'] },
        { id: 'reply', shape: 'end', name: 'Answer', note: 'To the user', to: [] },
        { id: 'llm', shape: 'box', name: 'Ollama', note: 'Local LLM', to: ['reply'] },
        { id: 'rank', shape: 'box', name: 'Reranking', note: 'Best match first', to: ['llm'] }
      ] }
    ],
    tech: ['Python', 'FastAPI', 'LangChain', 'RAG', 'Hybrid retrieval', 'Semantic search', 'Embeddings', 'Reranking', 'PostgreSQL', 'pgvector', 'Ollama', 'Document processing']
  }
];

const PROJECTS = [
  {
    name: 'Sentinel-Agent', role: 'Flood evacuation decision support', art: 'flood',
    problem: 'During a flood, water levels, road closures and shelter space keep changing. Someone still has to decide who to move first, and where.',
    solution: 'A system that simulates the flood and recommends safe, feasible evacuations. A human operator can approve or override each one, and every decision can be audited.',
    stack: [
      { title: 'Modelling the flood', tone: 'blue', nodes: [
        { id: 'osm', shape: 'store', name: 'OpenStreetMap', note: 'Road data', to: ['route'] },
        { id: 'route', shape: 'box', name: 'Safe routing', note: 'Avoids hazards', to: ['plan'] },
        { id: 'sim', shape: 'box', name: 'Flood simulator', note: 'People, shelters, roads', to: ['route'] }
      ] },
      { title: 'Deciding what to do', tone: 'green', nodes: [
        { id: 'rules', shape: 'box', name: 'Safety rules', note: 'Fixed limits', to: ['plan'] },
        { id: 'plan', shape: 'box', name: 'Risk-Greedy planner', note: 'Picks dispatches', to: ['human'] },
        null,
        { id: 'rag', shape: 'box', name: 'RAG guidance', note: 'Disaster advice', to: ['human'] },
        { id: 'human', shape: 'end', name: 'Operator', note: 'Approve or override', to: ['log'] },
        { id: 'log', shape: 'store', name: 'Decision log', note: 'Can be audited', to: [] }
      ] }
    ],
    tech: ['Python', 'RAG', 'MaskablePPO', 'OpenStreetMap']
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
        { id: 'user', shape: 'end', name: 'User', note: 'Logs in', to: ['jwt'] },
        { id: 'jwt', shape: 'box', name: 'JWT login', note: 'Role-based access', to: ['node'] },
        { id: 'node', shape: 'box', name: 'Node.js, Express', note: 'Backend', to: ['mongo'] }
      ] },
      { title: 'AI assistant', tone: 'green', nodes: [
        { id: 'bot', shape: 'box', name: 'LangChain, Cohere', note: 'Writes the reply', to: ['out'] },
        { id: 'vec', shape: 'box', name: 'Vector search', note: 'Stats and injuries', to: ['bot'] },
        { id: 'mongo', shape: 'store', name: 'MongoDB', note: 'Club records', to: ['vec'] },
        { id: 'out', shape: 'end', name: 'Answer', note: 'To the user', to: [] }, null, null
      ] }
    ],
    tech: ['Node.js', 'Express', 'MongoDB', 'JWT', 'LangChain', 'Cohere', 'Semantic search']
  }
];

const EDUCATION = [
  { title: 'B.Tech in Computer Science', lines: ['Specialization in Blockchain', 'VIT Vellore', 'August 2023 to present'], score: '8.15', unit: 'CGPA out of 10' },
  { heading: 'Additional course', title: 'Prompt Engineering for GenAI', lines: ['Internshala Trainings, online'], score: '95%', unit: 'Score' }
];

/* About me. Add paragraphs as text in the list. A link with no url shows as "Coming soon". */
const ABOUT = {
  hello: 'Hi, I\'m Agathian.',
  paragraphs: [],
  links: [
    { icon: 'mail', name: 'Gmail', text: '', url: '' },
    { icon: 'in', name: 'LinkedIn', text: 'linkedin.com/in/agathian05', url: 'https://www.linkedin.com/in/agathian05' },
    { icon: 'git', name: 'GitHub', text: '', url: '' },
    { icon: 'doc', name: 'Résumé', text: '', url: '' }
  ]
};
