# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

UIGen is an AI-powered React component generator with live preview.

## Tech Stack

- **Framework**: Next.js 15 (App Router) + React 19 + TypeScript
- **Styling**: Tailwind CSS v4
- **Database**: SQLite via Prisma (`prisma/schema.prisma`, generated client at `src/generated/prisma`)
- **AI**: Anthropic Claude via `@ai-sdk/anthropic` + Vercel AI SDK
- **Testing**: Vitest + jsdom + Testing Library (config: `vitest.config.mts`)
- **UI Components**: Radix UI primitives in `src/components/ui/`

## Commands

```bash
npm run dev          # Start dev server (turbopack + node-compat shim)
npm run build        # Production build
npm run lint         # Run ESLint
npm test             # Run all vitest tests
npx vitest run src/path/to/file.test.ts  # Run a single test file
npm run setup        # Install deps + prisma generate + migrate
npm run db:reset     # Reset database (destructive)
```

## Key Architecture

### Virtual File System
- `src/lib/file-system.ts` — `VirtualFileSystem` class, in-memory only, no files written to disk
- Projects store serialized FS state as JSON in the `data` column (SQLite)
- Import alias `@/` maps to `src/` for all non-library imports in generated components

### AI Chat API
- `src/app/api/chat/route.ts` — POST endpoint, streams responses via Vercel AI SDK
- Tools available to Claude: `str_replace_editor`, `file_manager`
- System prompt: `src/lib/prompts/generation.tsx`
- Falls back to mock provider if `ANTHROPIC_API_KEY` is not set

### Auth
- Custom JWT auth with bcrypt + jose
- `src/lib/auth.ts` — session management
- `src/middleware.ts` — route protection
- Projects support anonymous users (`userId` is optional)

### Key Paths

| Path | Purpose |
|------|---------|
| `src/app/page.tsx` | Home page |
| `src/app/[projectId]/page.tsx` | Project editor |
| `src/app/api/chat/route.ts` | Chat streaming API |
| `src/lib/file-system.ts` | Virtual FS |
| `src/lib/tools/str-replace.ts` | AI str_replace tool |
| `src/lib/tools/file-manager.ts` | AI file_manager tool |
| `src/lib/contexts/` | React contexts (chat, file-system) |
| `src/lib/transform/jsx-transformer.ts` | JSX transform for browser preview |
| `src/components/chat/` | Chat UI |
| `src/components/editor/` | Monaco code editor |
| `src/components/preview/PreviewFrame.tsx` | Live preview |
| `src/actions/` | Server actions (create/get projects) |

## Environment

- `ANTHROPIC_API_KEY` in `.env` — required for real AI generation (optional, mock fallback exists)

## Database

Schema is defined in `prisma/schema.prisma`. Reference it anytime you need to understand the structure of data stored in the database.

## Coding Conventions

- Use comments sparingly. Only comment complex code.

## Generated Component Rules (from system prompt)

- Every project must have `/App.jsx` as the root entrypoint with a default export
- Style with Tailwind, no hardcoded styles
- No HTML files — `App.jsx` is the entrypoint
- Non-library imports use `@/` alias (e.g., `@/components/Button`)
- Virtual FS root is `/`
