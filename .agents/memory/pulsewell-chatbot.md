---
name: PulseWell chatbot architecture
description: Key decisions for the Health Coach feature — API key handling, FAB placement, coach screen structure, knowledge base loading.
---

## Groq API key handling
The `GROQ_API_KEY` secret lives only on the API server (`artifacts/api-server`). The mobile app **never** receives or stores it. The mobile app sends the user message + local health context to `/api/coach/chat`; the Express route calls Groq and returns the reply.

**Why:** Expo bundles ship to the client; any key in the mobile bundle is public. Server-side-only keeps the key safe.

**How to apply:** If the chat feature breaks, check the API server for the key, not the mobile app. Never add `EXPO_PUBLIC_GROQ_API_KEY` or similar.

## Chatbot FAB
The floating chat button uses the brand PNG at `artifacts/pulsewell/assets/images/brand/chatbot-logo.png` (2720×2080 RGBA, displays round via `borderRadius: SIZE/2`). It is rendered by `components/ChatbotFab.tsx`, which is mounted inside the `(tabs)/_layout.tsx` wrapper `<View style={{flex:1}}>`, so it overlays all 5 tab screens.

The FAB hides itself when `usePathname() === '/coach'` to avoid duplication on the coach screen. `Animated.loop` uses `useNativeDriver: Platform.OS !== 'web'` to avoid the web warning.

**Why:** Global overlay in tab layout avoids duplicating the FAB in every individual screen file.

## Coach screen structure (`app/coach.tsx`)
- Inverted FlatList for messages (newest visually at bottom = first in array)
- `KeyboardAvoidingView` from `react-native-keyboard-controller`, `behavior="padding"`
- Empty state: large avatar → welcome → category chips (horizontal scroll) → FAQ cards → hashtag pills
- Active chat state: FlatList replaces empty state; typing indicator rendered as a pseudo-message row
- Categories/FAQs/hashtags loaded from `GET /api/coach/content` via `useGetCoachContent()` React Query hook
- Mutation: `useSendCoachMessage()` from `@workspace/api-client-react`; passes `localContext: { readings, medications }` from PulseWellContext
- Client-side urgent-keyword pre-check fires before calling the server (same patterns as server, slightly different list)

## Knowledge base file
The grounding BRD knowledge base is loaded by `artifacts/api-server/src/lib/coachKnowledge.ts` at startup. It searches three root directories for the new filename first (`...-1785088175845.txt`), then falls back to the old filename, then falls back to the embedded FAQ records.

**How to apply:** If a newer KB file is uploaded, add its path at the top of the `filenames` array in `loadRecords()`.

## Care hub coach card
`app/(tabs)/care.tsx` shows a large navy "Health Coach" card with the chatbot PNG avatar as the hero entry. It is the most visually prominent item on the screen.

## API schema
`lib/api-spec/openapi.yaml` has `/coach/content` (GET) and `/coach/chat` (POST) with codegen already run. If the request/response shape changes, bump the spec then run `pnpm --filter @workspace/api-spec run generate` (or `pnpm codegen` from repo root).
