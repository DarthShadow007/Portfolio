# Portfolio handoff (one running document; new phases are added at the end)

## Handoff: Phase 1 (cleanup and contact form)

Status: COMPLETE (tested locally with Live Server, not yet pushed)

### Project brief
- Goal: internships, jobs and freelance work.
- Feel: immersive, makes visitors want to explore, still professional.
- Hosting: GitHub Pages (repo DarthShadow007/Portfolio, main branch, root).
- Plain HTML, Tailwind (CDN) and JavaScript.

### Done
- Contact form sends through Web3Forms; test email received.
- Mobile menu added; confirmed working by Bashar.
- Removed testimonial, Demo Resume project, template résumé download, unused chart.js.
- Pinned icon library version; footer shows name.

### Current state
- The live site is unpublished. Work locally; commit, but do not Sync until launch.
- The latest index.html is the copy on Bashar's laptop (it has the access key).

### Open items
- Confirm the stricter email rule blocks "test@gmail".
- At launch: sync, check GitHub Pages is re-enabled, test the form on the live URL.
- Need: résumé, achievements and certificates with dates, project links and screenshots.
- Need: own DeathShooter screenshot; whether the AWS games still work.
- games.html is unused and can be deleted.

### Next: Phase 2
New design and animation, planned around the Phase 3 3D scene.

## Handoff: Phase 2 (design and real content)

Status: COMPLETE, tested locally by Bashar. Not yet pushed; live site still unpublished.

### Done
- New dusk theme with stops: home, Workshop, Office, Archive, Arcade, Signal tower.
- Content lives in content.js (projects, experience, certificates, skills).
- 13 certificate images in certs/.
- Public resume (Mohd_Bashar_Resume.pdf) without phone number.
- Contact form tested with a second email address; subject shows sender.
- Removed the closed AWS Snake and Monkey links.

### Open items
- Replace placeholders in the Letify README (and the project report).
- Confirm the Letify tech stack (site says React, Firebase, Gemini).
- Check "Contact" in the top menu is not cut off on desktop.
- Game.html still has the old light design; restyle in Phase 5. games.html is unused.
- Optional: host Snake and Monkey on GitHub Pages if the code still exists.

### Next: Phase 3 (3D island)
- Low-poly island at dusk; camera travels between stops as you scroll.
- Three.js; menu still jumps straight to sections.
- Lighter fallback for weak phones and reduced-motion users.

## Handoff: Phase 3 (3D island)

Status: CODE WRITTEN, awaiting Bashar's browser test. Not pushed; live site still unpublished.

### Project brief
- Goal: internships, jobs and freelance work.
- Feel: immersive and explorable, still professional.
- Hosting: GitHub Pages (DarthShadow007/Portfolio, main, root). Plain HTML and JavaScript.

### Files
- index.html: page, styles, contact form (Web3Forms).
- content.js: projects, experience, certificates, skills. Edit this to update the site.
- island.js: 3D scene (Three.js r128 from cdnjs).
- certs/, Mohd_Bashar_Resume.pdf, PhotoGit.png, Game.html.

### Done in this phase
- Low-poly dusk island with six landmarks matching the page sections.
- Camera travels on scroll; clicking a building jumps to its section.
- Skipped on very low-powered devices; calmer for reduced-motion users.

### To test
- Desktop: top, a middle section, building clicks, smoothness.
- Phone view: text readability and lag.
- Contact form, resume download, certificates still work.

### Open items
- Tune size, speed and colours after feedback.
- Replace placeholders in the Letify README and report; confirm its tech stack.
- Check "Contact" in the top menu is not cut off.

### Next
- Phase 4: easier content updates (content.js already covers much of this).
- Phase 5: restyle Game.html, delete games.html, performance checks, publish (sync, re-enable GitHub Pages, test the live form).

## Phase 3 update
- First test: island not visible (page background covered the canvas) and large empty gaps. Both fixed in code; awaiting retest.
- Keep all future handoff notes in this file (HANDOFF.md).
- Hero photo is now small above the headline so the island has room. Rendered in a test browser: island visible, no script errors.