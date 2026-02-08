 # Interactive Editing Design
 
 ## Summary
 Add inline editing to `PostPreviewCard` as a Tambo Interactable. Users edit text
 in-place (headline, subtitle, CTA, caption, hashtags), blur/enter triggers a
 re-score + adjust tool call, and the card updates scores and related fields
 inline without buttons.
 
 ## Requirements
 - Inline edit text fields in both Instagram and LinkedIn mockups.
 - Trigger re-score on blur or enter (no buttons).
 - Use a server tool for re-score + adjustments.
 - Show inline loading state while re-scoring.
 - Keep edits visible and stable if the tool fails.
 
 ## Architecture
 - Wrap `PostPreviewCard` with `withInteractable` so it registers itself when
   mounted.
 - Use `useTamboComponentState` for editable drafts, with `setFromProp` to sync
   changes from streamed props.
 - On blur/enter, call `useTamboThreadInput().submit()` with a short instruction.
 - The model calls a server tool to re-score and adjust related fields.
 - Tool output updates interactable props; component state syncs to props.
 
 ## Data Flow
 1. User edits inline text; draft state updates via `useTamboComponentState`.
 2. On blur/enter, submit a message: "Re-score and adjust related fields."
 3. Tambo calls the server tool; tool returns scores + adjusted fields.
 4. Tambo updates interactable props; drafts sync from props.
 5. Loading shimmer shows while pending, then resolves with new scores/values.
 
 ## Components
 - `PostPreviewCard` becomes `InteractablePostPreviewCard` with `withInteractable`.
 - New `EditableText` helper for inline editing across mockups.
 - Inline hashtag editing as a single text line (space-separated).
 - Score bar shows shimmer while re-score is pending.
 
 ## Tooling
 - Add a server tool (via `defineTool`) that accepts:
   - platform data and edited fields
   - current brand context (brand name, colors, voice/tone)
 - Returns:
   - updated scores (0-10)
   - adjusted fields (cta, hashtags, subtitles, captions)
 - Register tool in `TamboProvider` tools array.
 
 ## Error Handling
 - If tool fails, keep draft edits and show a small inline error under scores.
 - If tool returns partial updates, merge and keep unchanged fields.
 - Clamp scores to 0-10 before rendering.
 
 ## Testing (Manual)
 - Start dev server (`npm run dev`).
 - Generate a post preview.
 - Edit headline, CTA, caption, and hashtags on both platforms.
 - Confirm blur/enter triggers re-score + adjustments and updates inline.
 - Verify inline shimmer during pending state.
 - Induce tool failure and confirm inline error + edits preserved.
