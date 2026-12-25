/* What the menus say. Taken from Agathian's résumé.
   Each entry is one block on the first screen, and opens into four tiles. */
const WORK = [
  {
    name: 'RITES Ltd', role: 'Chatbot Developer Intern', when: 'May 2026 to June 2026', icon: 'chat',
    problem: {
      text: 'The answers people wanted about jobs at RITES were buried inside recruitment PDFs. Finding one detail meant opening the documents and reading through them.',
      label: 'What people needed to find',
      list: [['case', 'Vacancies'], ['person', 'Eligibility'], ['date', 'Selection schedules']]
    },
    solution: {
      text: 'A Recruitment Intelligence Chatbot. Ask it a question, and it finds the answer in the recruitment PDFs for you.',
      label: 'How it works',
      steps: [
        ['doc', 'Reads the PDFs', 'An automated pipeline processes the recruitment documents.'],
        ['find', 'Finds the right part', 'Hybrid RAG retrieval: semantic search first, then reranking.'],
        ['chip', 'Writes the answer', 'Local Ollama models reply using what was found.']
      ]
    },
    /* a 3 by 3 board. The top row prepares the documents, the lower two rows answer a question. */
    stack: {
      key: ['Preparing documents', 'Answering questions'],
      nodes: [
        ['doc', 'Recruitment PDFs', 'The source: vacancies, eligibility rules and selection schedules.'],
        ['gear', 'Document pipeline', 'Processes the PDFs automatically, so they are ready to be searched.'],
        ['data', 'pgvector', 'Stores the processed text in PostgreSQL so it can be searched by meaning.'],
        ['person', 'Question', 'Someone asks about a vacancy, eligibility or a schedule.'],
        ['plug', 'FastAPI + LangChain', 'FastAPI takes the question in. LangChain connects the search to the language model.'],
        ['find', 'Semantic search', 'Looks for the passages closest in meaning to the question.'],
        ['chat', 'Answer', 'The chatbot replies, based on the recruitment documents.'],
        ['chip', 'Ollama', 'Runs the language model locally and writes the reply.'],
        ['rank', 'Reranking', 'Sorts the passages again so the most useful ones come first.']
      ]
    },
    skills: {
      list: [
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
  }
];
