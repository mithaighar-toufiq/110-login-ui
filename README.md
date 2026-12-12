# #110 Login UI — Beginner

A polished login / sign-up screen with a working local demo auth flow and dashboard.

## Features
- Login / Sign-up tabs with a split-panel layout (stacks on mobile)
- Validation: email format, name length, password rule (8+ characters with a letter and a number), duplicate-account and wrong-password errors
- Show/hide password toggle
- Demo auth: passwords are hashed with SHA-256 via WebCrypto before being stored in `localStorage` — plain passwords are never saved
- Remember me: persistent session in `localStorage`; without it the session lives in `sessionStorage` for the visit
- Logged-in dashboard: avatar initial, email, account-created date, login count, session type, and logout
- Session restore on reload

## How to run
Double-click `index.html`. Works fully offline via `file://` in a modern browser (WebCrypto requires a secure context; `file://` counts as one in Chrome/Firefox).

## Tech
Single self-contained HTML file, inline CSS + vanilla JavaScript, WebCrypto SHA-256. No libraries, no CDN.

## Honest limitations
- **Demo only — not real authentication.** There is no server; accounts exist only in this browser's storage and vanish if site data is cleared.
- SHA-256 is a fast hash, not a password hash. A real system must hash on a server with a salted slow algorithm (bcrypt/argon2), plus email verification and password reset.
- Anyone with access to this browser profile can inspect or delete the stored accounts. Do not reuse a real password here.

Built by MITHAIGHAR TOUFIQ
