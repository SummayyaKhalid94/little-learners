# Little Learners

Android-first, private family homework organizer. Parents can import school PDF homework, extract YouTube links, organize assignments by date, avoid duplicate videos, track completion, and create a revision list.

## Features in this initial source

- React Native + Expo + TypeScript Android-first app.
- Local student profile and on-device persistence.
- Home, Homework, All videos and Revise tabs.
- Select a PDF using the in-app document picker.
- Extract selectable PDF text using PDF.js, then identify YouTube links.
- Deduplicate videos by YouTube video ID while retaining a new homework assignment for every imported PDF.
- Embedded YouTube playback.
- Parent-controlled Mark as watched action.
- Local notification after homework import.
- EAS Build configuration for a sideloadable Android APK.

## Important limitations

- **WhatsApp:** The current source uses the in-app PDF picker. Direct WhatsApp share-sheet receiving is not yet wired. The app does not log into WhatsApp or read group history; it should only receive files explicitly shared by the parent once share-intent support is added.
- **PDFs:** PDF text extraction is implemented using PDF.js but its Metro/React Native compatibility must be validated on the target Expo SDK. It handles selectable text, not scanned/image-only PDFs (OCR is not included).
- **YouTube:** Videos are embedded/streamed. The app does not download YouTube videos.
- **Offline files:** Parent-imported local video playback is not implemented yet.
- **Progress:** The parent marks a video watched. The app does not claim to verify attention or full viewing time.
- **Storage:** Local-only. No cloud sync or remote backup is included.
- This is an initial implementation and has not yet been compiled or device-tested. See BUILD_STATUS.md.

## Requirements

- Node.js LTS, npm and an Expo account at https://expo.dev/.

## Install and validate

```bash
npm install
npx expo-doctor
npx tsc --noEmit
```

PDF.js/native compatibility and the complete import workflow must be verified on a real Android device.

## Create an installable Android APK

1. Install EAS CLI: npm install --global eas-cli
2. Sign in: eas login
3. Configure the project: eas build:configure
4. Build an APK: eas build --platform android --profile preview
5. Open the EAS build URL on your Android phone, download the APK, and install it. Allow installs from the browser/file manager if Android asks.

The preview profile in eas.json uses internal distribution and requests an APK. It does not publish the app to Google Play. The production profile is configured for an Android App Bundle.

## Suggested manual device tests

- Create a student profile and restart the app; confirm it persists.
- Import a selectable-text PDF containing YouTube links.
- Import the same PDF again; verify a second assignment is created without duplicate library videos.
- Test youtu.be, youtube.com/watch, /shorts, /embed and /live links.
- Test embedded playback, notifications allowed/denied and app restart persistence.
- Confirm scanned PDFs produce a clear no-links result.

## Privacy and child safety

No WhatsApp credentials, chat history, contacts or group membership data are collected. There is no analytics or advertising SDK. Parents should supervise content and configure appropriate device/YouTube parental controls. Avoid storing sensitive personal information in the student profile.

## License

Private family project. Add a license only if you intend to permit reuse or redistribution.
