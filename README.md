# Neighborhood Listing Platform

A Next.js, TypeScript, and Tailwind CSS project for exploring local properties, neighborhood sponsors, and accessible voice-assisted help. Sponsors and voice help are planned features. The home page includes an illustrative sample listing.

## Live deployment

https://neighborhood-listing-platform-rho.vercel.app

Verify the deployed revision and open this URL in a private browser window before submission.

## Local setup

Install a Node.js version supported by the locked Next.js release and npm, then run from the repository root:

```bash
node --version
npm --version
git --version
npm ci
npm run dev
```

Open http://localhost:3000. Stop the server with Ctrl+C.

## Verification

```bash
npm run lint
npm run build
npm start
```

After a successful build, inspect the production page at http://localhost:3000. Check the browser console, narrow and wide layouts, keyboard focus on the Favorite button, and that the sample image loads. Favorite currently logs to the console; it does not persist a saved property.

Check repository hygiene before committing:

```bash
git status --short
git ls-files -- '.env*' 'node_modules/*' '.next/*' 'out/*' 'build/*'
```

The second command should return no paths. Never commit credentials. The existing `.gitignore` excludes environment files, dependencies, and build artifacts.

## Collaboration and submission

Keep the original commit history. Make new work on a feature branch, document individual AI-assisted decisions in `docs/ai-log.md`, and open a PR with actual verification results. Have the assigned partner leave a substantive review before merging after checks pass. Confirm instructor `pdt605` has pending or active collaborator access.

Submit repository, reviewed PR, and deployment URLs along with individual contributions and test evidence. A ZIP export does not include Git history, reviews, or collaborator permissions; verify those on GitHub.
