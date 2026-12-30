# Little Learners

Android-first, private family homework organizer. Parents can import school PDF homework shared from WhatsApp, extract YouTube links, organize assignments by date, avoid duplicate videos, track completion, and create a revision list.

## Privacy and limitations

- The app only receives files explicitly shared by the parent; it does not read WhatsApp groups or other chats.
- YouTube links are played online using the embedded player. The app does not download YouTube videos.
- Scanned PDFs need OCR; text extraction works with selectable-text PDFs.
- This is a local-first application. Profile, homework and progress are stored on the device; there is no cloud sync in this initial version.

## Android APK build

Requirements: Node.js LTS, npm and an Expo account.

```bash
npm install
npm install --global eas-cli
eas login
eas build:configure
eas build --platform android --profile preview
```

The EAS `preview` profile is configured to produce an installable APK for private sideloading. Download it from the EAS build page and install it on the Android phone. See `eas.json` and the project source for implementation details.

## Validation

Before production use, validate the PDF import/share-intent flow on a physical Android device, duplicate detection, playback, notification permissions, app restart persistence and scanned-PDF handling. See BUILD_STATUS.md for known follow-up work.
