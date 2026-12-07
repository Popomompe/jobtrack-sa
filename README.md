# JobTrack SA

A simple job application and interview tracker for South African job seekers. Pure HTML, CSS and JavaScript. No install, no build, no server.

## Files
- `index.html` – the page structure (cards, search bar, add/edit form).
- `styles.css` – the look: dark/light themes and mobile-friendly layout.
- `script.js` – all the logic: saving data, alerts, search, filter, CSV export.
- `README.md` – this guide.

## Run it
Double-click `index.html`. It opens in your browser. Sample SA IT jobs load the first time.

## Host on GitHub Pages
1. Create a GitHub repo and upload the 4 files to the root.
2. Go to Settings → Pages → Deploy from branch → `main` / root → Save.
3. Open the link GitHub gives you (usually `https://yourname.github.io/repo-name/`).

## Notes
- Data is saved in your browser (localStorage) on that device only. To start fresh, clear the site data for the page.
- Follow-up alerts apply to applications that are not Offer or Rejected.
- Response Rate = applications that moved past "Applied" ÷ total applications.
