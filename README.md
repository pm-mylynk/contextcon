# ContextCon

**AI-Powered Recruiting Platform that Matches Candidates to Company Values**

ContextCon helps recruiters and HR professionals find candidates who not only have the right skills but also align with their organization's core values. Using advanced AI, we analyze company values and score candidates based on cultural fit.

## 🎯 Key Features

- **AI-Powered Search**: Natural language chat interface to find candidates
- **Values-Based Matching**: Score candidates against your company's values using GPT-4
- **Smart Enrichment**: Automatically enrich candidate profiles with contact info, experience, and more
- **Modern UI**: Beautiful, minimalistic interface built with Next.js and shadcn/ui
- **Top 5 Recommendations**: Get the best matching candidates highlighted first

## 🚀 Tech Stack

- **Frontend**: Next.js 15 (App Router), TypeScript, Tailwind CSS
- **UI Components**: shadcn/ui
- **Database**: PostgreSQL with Prisma ORM
- **AI/ML**: OpenAI GPT-4 for chat and value scoring
- **Data API**: Crust Data for candidate search and enrichment
- **Document Parsing**: pdf-parse, mammoth for document processing

## 📋 Prerequisites

- Node.js 18+ installed
- PostgreSQL database running locally or accessible
- OpenAI API key
- Crust Data API key

## 🛠️ Installation

```bash
# Clone the repository
git clone https://github.com/pm-mylynk/contextcon.git
cd contextcon

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local
# Edit .env.local with your API keys

# Set up the database
npx prisma migrate dev --name init
npx prisma generate

# Run the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 🔑 Environment Variables

Create a `.env.local` file in the root directory:

```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/contextcon"

# OpenAI
OPENAI_API_KEY="your-openai-api-key"

# Crust Data
CRUST_DATA_API_KEY="your-crust-data-api-key"

# Application
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

## 📖 How It Works

### 1. Set Up Company Values
Navigate to the **Values** section and either:
- Paste your company's website URL (we'll extract values from it)
- Upload a document (PDF/DOCX) containing your values

### 2. Search for Candidates
Use the **New Search** chat interface to describe your ideal candidate in natural language:
> "Find me senior engineers with React experience in San Francisco who value work-life balance"

### 3. Review Top Matches
We'll search, enrich, and score 50 candidates, then show you the top 5 that best match your company values.

## 🏗️ Project Structure

```
src/
├── app/                 # Next.js app directory
│   ├── api/            # API routes
│   ├── values/         # Company values page
│   └── page.tsx        # Home/New Search page
├── components/         # React components
│   ├── ui/            # shadcn/ui components
│   ├── chat-interface.tsx
│   ├── candidate-card.tsx
│   └── sidebar.tsx
└── lib/               # Utility functions
    ├── prisma.ts
    ├── openai.ts
    └── crust-data.ts
```

## 🗄️ Database Schema

- **User**: Platform users (recruiters/HR)
- **CompanyValue**: Stored company values extracted from URLs or documents
- **Search**: Search history and queries
- **Candidate**: Enriched candidate profiles with value match scores

## 🤝 Contributing

This is a personal project. Contributions welcome via pull requests.

## 📄 License

MIT

## 🔗 Links

- [Crust Data Documentation](https://docs.crustdata.com)
- [OpenAI API Documentation](https://platform.openai.com/docs)
- [Next.js Documentation](https://nextjs.org/docs)
