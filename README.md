# Retro Hub — Offline Manic EMU Companion

This is a standalone, offline-first iPhone web app. It is not Manic EMU and cannot directly launch games, change emulator settings, inspect the emulator's private library, or access its private save-state directory.

## Features
- Local game organizer with console categories, search, favorites, and delete
- Dashboard counts and recently added games
- Controller-style visual previews and theme presets
- General performance guidance
- Save Vault imports selected files, stores them locally in browser storage, and exports them again
- Service worker caches the app shell for offline use after the first successful visit

## Install on iPhone
For the best offline experience, host this folder on an HTTPS static host (for example, GitHub Pages) and open its URL in Safari:
1. Tap Share.
2. Choose Add to Home Screen.
3. Launch Retro Hub from the Home Screen.
4. Open it once while online so Safari can cache the app shell; then test offline mode.

Opening `index.html` directly from the Files app may work for basic browsing, but service-worker installation and reliable offline behavior require HTTPS hosting. This ZIP itself is not an installable IPA.

## Storage and backup notes
The game list and save files are stored in browser local storage. Browser storage can be cleared by iOS or by removing website data, and large save files may exceed local storage limits. Export important backups to Files and keep an independent copy. The app does not sync to iCloud.

## Safety/legal
Only use game files, firmware, and save data you are legally entitled to use. Save states are often tied to a particular emulator/core version and may not be portable.
