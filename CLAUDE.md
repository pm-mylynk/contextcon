# ContextCon - Developer Instructions for Claude

## Project Overview

ContextCon is an AI-powered recruiting platform that matches candidates to company values using:
- **Next.js 15** with App Router and TypeScript
- **PostgreSQL** with Prisma ORM
- **shadcn/ui** for modern, minimalistic UI components
- **OpenAI GPT-4** for chat interface and value-based candidate scoring
- **Crust Data APIs** for candidate search, enrichment, and company data fetching

## Core Principles

1. **Modern, Minimalistic UI**: Every UI element must be clean, modern, and visually appealing. Use shadcn/ui components as the foundation.
2. **Value-First Matching**: The key differentiator is scoring candidates against company values, not just skills matching.
3. **AI-Native**: Leverage GPT-4 throughout - for chat-to-filters conversion and for value-based scoring.
4. **Top 5 Display**: Always highlight the top 5 best-matching candidates prominently.

## Key Workflows

### 1. Company Values Extraction
- **From URL**: Use Crust Data Web Fetch API → extract content → GPT-4 to identify values
- **From Document**: Parse PDF/DOCX → GPT-4 to extract values
- Store structured values in `CompanyValue` table

### 2. Candidate Search Pipeline
1. User types natural language query in chat
2. GPT-4 converts query to Crust Data search filters
3. Execute search (50 candidates max)
4. Enrich all 50 with Crust Enrichment API
5. Score each candidate against company values using GPT-4
6. Sort by value_score (descending)
7. Return top 5

### 3. Value Scoring (Critical)
For each candidate, GPT-4 evaluates:
- Alignment with company values (0-1 score)
- Specific reasons for the score
- Key value matches
- Any concerns

## Architecture Decisions

### UI Framework
- **Primary**: shadcn/ui for all components
- **Styling**: Tailwind CSS
- **Persistence**: Temporary **database-less mode** using `localStorage` for rapid prototyping.

### Database (Currently Bypassed)
- **ORM**: Prisma (Setup available but currently disabled/ditched)
- **Provider**: PostgreSQL
- **Note**: The app currently operates without a database. Search results are in-memory and company values are stored in browser `localStorage`.

### API Integration
- **Crust Data**:
  - People Search: `/person/search`
  - Enrichment: `/person/{id}/enrich`
  - Web Fetch: `/web/fetch`
- **OpenAI**:
  - GPT-4 for chat and scoring
  - Use structured outputs where possible

## File Structure Conventions

```
src/
├── app/
│   ├── api/
│   │   ├── chat/route.ts          # Chat to filters
│   │   ├── values/route.ts        # CRUD values
│   │   ├── values/extract/route.ts # Extract from URL/doc
│   │   └── search/route.ts        # Full search pipeline
│   ├── layout.tsx                 # Root layout with sidebar
│   ├── page.tsx                   # New Search / Chat interface
│   └── values/page.tsx            # Company values setup
├── components/
│   ├── ui/                        # shadcn components (DO NOT EDIT)
│   ├── chat-interface.tsx         # Main chat component
│   ├── candidate-card.tsx         # Individual candidate display
│   ├── candidate-list.tsx         # Top 5 candidates container
│   ├── sidebar.tsx                # Navigation sidebar
│   └── value-input.tsx            # Values URL/doc upload
└── lib/
    ├── prisma.ts                  # Prisma client
    ├── openai.ts                  # OpenAI service
    ├── crust-data.ts              # Crust Data service
    └── utils.ts                   # Utilities (cn, etc.)
```

## Coding Standards

1. **TypeScript**: Strict mode enabled, type everything
2. **Components**: Use Server Components by default, Client Components only when needed
3. **Styling**: Use `cn()` utility for class merging, keep class strings organized
4. **API Routes**: Handle errors gracefully, return proper status codes
5. **Database**: Always use transactions for multi-step operations

## Important: Update This File

As the project evolves, update this CLAUDE.md file with:
- New architectural decisions
- Changed workflows
- New API integrations
- Lessons learned
- Any conventions that emerge

## Current Focus

The project is in the planning/setup phase. Priority order:
1. Project initialization (Next.js, shadcn/ui, Prisma)
2. Database schema and migrations
3. Core UI structure (layout, sidebar)
4. Values extraction and storage
5. Chat interface and GPT-4 integration
6. Crust Data integration
7. Full search pipeline
8. Candidate display UI
9. Polish and testing

## Gotchas

- **Rate Limits**: Crust Data and OpenAI have rate limits - implement queuing for batch operations
- **Cost**: GPT-4 scoring × 50 candidates per search - cache results when possible
- **PII**: Emails and phone numbers are sensitive - handle securely
- **Async Operations**: The search pipeline is async - show progress to users
