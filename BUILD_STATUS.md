# Build status and known follow-up work

The source has been committed, but it has **not** been compiled or tested on a physical Android device.

Before production use:
- Run npm install, Expo Doctor and TypeScript checks; resolve any dependency or SDK compatibility issues.
- Validate PDF.js Metro/native compatibility. If it fails, replace it with a React Native-compatible PDF text extraction module.
- Wire Android incoming share intents from WhatsApp to the import handler. This version currently provides the in-app PDF picker only.
- Add OCR for scanned/image-only PDFs if needed.
- Add parent-approved local video import and native offline playback.
- Improve completion tracking with a tested YouTube IFrame Player API bridge. This version uses a parent-controlled Mark as watched action.
- Add automated tests, accessibility checks and privacy review.

YouTube videos are embedded/streamed only; no YouTube downloading is implemented.
