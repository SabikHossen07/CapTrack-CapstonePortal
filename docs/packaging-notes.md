# Packaging and local-run notes

## What was preserved

- Application source files, existing dependency manifests and lockfiles, and frontend configuration were preserved without editing their contents.
- The original frontend ZIP had a damaged central directory. All 92 non-generated frontend files listed in the recoverable directory were recovered and checked against their ZIP CRCs. An unused PDF was subsequently excluded from this publication copy.
- Both application layers now live in separate folders within one repository. The original ZIP files remain unchanged.

## Excluded from this copy

- Nested `.git` metadata and commit history, installed dependencies (`node_modules`), and generated frontend `dist` output.
- The original backend `.env` containing database and JWT configuration; a placeholder-only `.env.example` is supplied instead.
- Privileged/demo maintenance scripts: `seed.js`, `seed-demo-data.js`, `reset-adnan-password.js`, `reassign-to-rakin.js`, and `list-supervisors.js`. Some contain hard-coded credentials or account-specific operations. They remain in the original private backend archive.
- `frontend/src/imports/GROUP-_5.pdf`, an unused coursework attachment. Review it separately before publishing it.

## Required local startup decision

The original backend `index.js` includes:

```js
app.use('/api/seed', require('./routes/seed'));
```

The supplied archive does not have `routes/seed.js`; its root-level `seed.js` appears intended for that location, but it exposes a demo-data route and hard-coded credentials. It has been excluded from the publication package rather than silently enabling it.

If you do not need the demo seeding feature, comment out or remove only the line above in `backend/index.js` before starting the backend. No frontend call to this endpoint was found in the provided source. The rest of the API is unchanged. If you need the seed feature, review and secure it privately before restoring it. Do not execute account-reset or demo scripts against a production database.

## Security and publication checklist

- Keep `.env` private; rotate database credentials and JWT secrets if they were ever committed, shared, or otherwise exposed. Removing the file from a new copy does not remove it from old Git history.
- Existing JWT fallback strings remain in the authentication/feed source as supplied. Always configure a strong `JWT_SECRET`; remove the hard-coded fallbacks and enforce the variable at startup before public deployment.
- The backend accepts all CORS origins in its current code. Restrict this to the intended frontend origins for production.
- Review author permission, user/account information, and any demo content before making the repository public. No comprehensive security audit was conducted.

## Verification scope

The ZIP was reconstructed and archive integrity checked. Retained application sources were compared to the recovered originals; backend JavaScript syntax was checked using Node.js. Dependencies were not installed, the frontend was not built, and neither service was started. No live database, demo URL, or deployment was accessed. Runtime behavior and security are not certified by this packaging.
