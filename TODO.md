# TODO

- [ ] Create data helpers in `client/lib/` that wrap existing Firebase logic (convert legacy `client/data/*.js` usage to TS-friendly functions).
- [ ] Update `client/pages/Login.tsx` to:
  - [ ] remove inline `<script src="userdata.js">` usage
  - [ ] read inputs (access code + user name fields)
  - [ ] call the new helpers (instead of legacy scripts) to write user data
  - [ ] set `localStorage.logged=true` and redirect by role
- [x] Fix / sanitize legacy `client/data/data.js` + `client/data/userdata.js` expectations (ensure correct imports/exports if still used).

- [ ] Run typecheck/build to ensure no TS errors.

