# GitHub publication checklist

This source tree is prepared for a new repository, not published. Only the owner should decide whether the code and name can be shared, and choose a distribution license (none is granted by this package).

1. Unzip the complete archive. Inspect the repository; the examples are synthetic. Do not copy client data, credentials, private CV material or unapproved third-party content.
2. Run the tests and local demo using the root README. Open docs/index.html in a browser to inspect the static recruiter showcase. The Python server must stay on localhost.
3. Create a new empty personal GitHub repository called pantra-portfolio-lab (do not overwrite another project). Select visibility consciously. Once confirmed, run from the unzipped project folder:

```bash
git init -b main
git add .
git status --short  # review everything to be committed
git commit -m "Initial verified portfolio release"
git remote add origin https://github.com/YOUR-USERNAME/pantra-portfolio-lab.git
git push -u origin main
```

Authenticate with your own GitHub credential mechanism; never add a token to the repo. Review Actions and confirm both test and optional browser-smoke jobs rather than claiming success in advance.

4. For a public showcase, configure GitHub Pages to serve the main branch, /docs folder, or the equivalent supported build/publication workflow. The docs/.nojekyll file prevents unintended Jekyll processing. The static showcase requires no backend and does not accept uploads. The exact live URL must be verified before sending it to recruiters. GitHub Pages sharing can itself make content accessible; verify the audience and do not publish confidential material.
5. Pin the repository on your profile once visible, and add the verified repository or Pages URL to your CV only after reviewing the PDF and learning the demo. No GitHub status badge claims are pre-filled.
