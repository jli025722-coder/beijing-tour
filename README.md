# Beijing Smart Tour — Website

Accessible AI travel planning for international families visiting Beijing.
Product Design Course prototype by **li jiahao** (Web design + AI agent design),
built from the Figma prototype “Beijing Smart Tour — Web”.

> Course prototype: no backend, no real bookings, no real payments.
> All state lives in the browser; refreshing resets the demo.

## What is inside

Plain static site, **no build step, no dependencies, no external assets**:

| File | Purpose |
| --- | --- |
| `index.html` | Page shell: header, navigation, footer |
| `styles.css` | Design system (deep teal + warm sand + orange CTA, matched to Figma) |
| `app.js` | Hash routing + all 12 views + interactions |
| `render.yaml` | Render Blueprint for one-click static deployment |

12 views, navigated by hash routes so any static host works:

`#/home` · `#/planner` · `#/routes` · `#/itinerary` · `#/booking` ·
`#/verify` (provider-verification modal) · `#/wallet` · `#/confirmation` ·
`#/trips` · `#/complete` · `#/support` · `#/about`

Interactive flow: planner choices (dates, travellers, accessibility/interest
chips, walking-distance slider ≤ 3.5 km/day) carry into the 3 route options;
the chosen route carries into itinerary, booking and price breakdown;
the insurance toggle updates the total; confirmation shows booking code
`BST-2026-1047`; review stars, escrow settlement and the support refund
tracker are all clickable.

## Run locally

```sh
cd website
python3 -m http.server 8000
# open http://localhost:8000
```

## Deploy: GitHub → Render

1. Create a GitHub repository (e.g. `beijing-smart-tour`) and push the
   contents of this `website/` folder to the repository root:

   ```sh
   cd website
   git init
   git add .
   git commit -m "Beijing Smart Tour website prototype"
   git branch -M main
   git remote add origin https://github.com/<your-username>/beijing-smart-tour.git
   git push -u origin main
   ```

2. On [Render](https://render.com): **New → Blueprint**, connect the GitHub
   repository, and Render reads `render.yaml` automatically.
   (Or **New → Static Site** with: Build Command = *(empty)*,
   Publish Directory = `.`)
3. Deploy. Every future `git push` to `main` redeploys automatically.

If you push a larger repository where this site lives in a subfolder,
add `rootDir: website` under the service in `render.yaml`
(or set the Static Site’s Root Directory to `website`).
