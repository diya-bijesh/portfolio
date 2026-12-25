/* What the menus say. Taken from Agathian's résumé.
   Each entry is one box on the first screen, and opens into a stack of rows. */
const WORK = [
  {
    name: 'RITES Ltd', role: 'Chatbot Developer Intern', when: 'May 2026 to June 2026',
    problem: 'Vacancies, eligibility rules and selection schedules were spread across recruitment PDFs. Finding one answer meant searching them by hand.',
    solution: 'A chatbot that answers recruitment questions straight from those PDFs. It finds the right passages with semantic search and reranking, then a local Ollama model replies.',
    /* the diagram: lanes of boxes, three to a row. shape: doc, box, store or end. "to" names the boxes each one feeds. */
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
    skills: [
      ['book', 'RAG', 'Getting a language model to answer from real documents.'],
      ['find', 'Semantic search', 'Searching by meaning instead of exact words.'],
      ['rank', 'Reranking', 'Putting the best search results on top before the model reads them.'],
      ['gear', 'Document processing', 'Building automated pipelines for recruitment PDFs.'],
      ['link', 'LangChain', 'Connecting the search and the language model.'],
      ['plug', 'FastAPI', 'Building the backend that serves the chatbot.'],
      ['data', 'pgvector', 'Vector search inside PostgreSQL.'],
      ['chip', 'Ollama', 'Running language models locally.']
    ]
  }
];
