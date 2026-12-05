# Google Sign-In Cloud Game Saves — Implementation Plan

Zero-backend architecture for saving and syncing game states across devices using **Firebase Authentication (Google Sign-In)** and **Cloud Firestore**.

---

## 1. Stack & Performance Principles
- **Auth & Storage:** Firebase Authentication (Google Provider) + Cloud Firestore (Spark free tier: 50K MAUs, 50K reads/day, 20K writes/day).
- **Shared Project:** Can reuse the same Firebase project configured for the visitor counter in `js/win95-desktop.js`.
- **Zero Mobile Overhead:** Lazy-load the modular Firebase ESM SDK (`firebase-app`, `firebase-auth`, `firebase-firestore`) only when the user clicks **Sign in with Google** or already has an active session.

---

## 2. Architecture: Parent Session + `postMessage` Bridge
Because games run inside `<iframe>` windows managed by `index.html` (`shared/appRegistry.js` / `js/win95-desktop.js`), the parent Win95 desktop owns the single Google Auth session so users sign in **once** for all games.

### `shared/cloudSave.js`
- Exposes `signInWithGoogle()`, `signOut()`, `getCurrentUser()`, `saveGame(gameId, state)`, and `loadGame(gameId)`.
- **Hybrid Local + Cloud Flow:**
  1. Always writes immediately to `localStorage` (`cloud_save_<gameId>`) for instant offline/guest persistence.
  2. When signed in with Google, debounces and syncs to Firestore at `users/{uid}/gameSaves/{gameId}` with an `updatedAt` timestamp.
  3. On load, compares `localStorage.updatedAt` vs `firestore.updatedAt` and returns whichever is newer.
  4. On login, migrates any existing guest `localStorage` saves to the user's Firestore account.

### Iframe `postMessage` Protocol
- **Game -> Parent (`index.html`):**
  - `{ type: 'SPARSH_SAVE_STATE', gameId: '2048', state: { ... } }`
  - `{ type: 'SPARSH_LOAD_STATE', gameId: '2048' }`
- **Parent -> Game:**
  - Verify `event.origin === window.location.origin`.
  - Reply with `{ type: 'SPARSH_STATE_LOADED', gameId, state }`.

---

## 3. Firestore Data Schema & Game Compatibility
Document path: `users/{uid}/gameSaves/{gameId}`

```json
{
  "gameId": "chess",
  "version": 1,
  "updatedAt": 1796410000000,
  "state": {
    "fen": "...",
    "score": 120,
    "turn": "w"
  }
}
```

- **Lightweight JS Games (`2048`, `Penny Farthing`, `Mahjong`, `Chess`, `Checkers`, `Solitaire`):** Compact JSON (`< 5 KB` per save).
- **WASM / Emulated Games (`DOOM`, `LibreQuake`):** Serialize Emscripten virtual FS / `IndexedDB` save-slot files as compressed Base64 (staying under Firestore's 1 MB document limit).

---

## 4. One-Time Firebase Console Setup
1. Create a project at [console.firebase.google.com](https://console.firebase.google.com) -> **Authentication -> Sign-in method -> Enable Google**.
2. Add your production domain (e.g. `*.vercel.app` / custom domain) and `localhost` under **Authentication -> Settings -> Authorized domains**.
3. Create **Cloud Firestore** and apply strict per-user security rules:

```js
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId}/gameSaves/{gameId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

*(Note: Firebase client `apiKey` is public by design; data protection is enforced by Firestore Security Rules and Authorized Domains.)*

---

## 5. Win95 Desktop UI Integration
- **Taskbar / Start Menu Account Pill:** Displays `Sign in (Google)` when signed out, or user avatar, display name, `Cloud Sync ON`, and `Sign out` when signed in.
- **Mobile Auth Fallback:** Use `signInWithPopup` on desktop and fall back to `signInWithRedirect` if popups are blocked on mobile browsers.

---

## 6. Rollout & Verification Checklist
1. Create `shared/cloudSave.js` with `firebaseConfig` block.
2. Wire the Taskbar/Start Menu Google Sign-In UI and `postMessage` bridge in `index.html` and `js/win95-desktop.js`.
3. Integrate `2048` (`games_Dev/2048-master`) as the reference implementation, then roll out to `Mahjong`, `Penny Farthing`, and new board/card games.
4. **Verify:**
   - Guest save/reload works via `localStorage` without signing in.
   - Signing in with Google syncs guest saves to Firestore and restores across devices/browsers.
   - Mobile popup/redirect sign-in completes cleanly.
   - Firestore rules reject reads/writes to another `uid`.
