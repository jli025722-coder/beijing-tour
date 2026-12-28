# Beijing Smart Tour — Website

Accessible AI travel planning for international families visiting Beijing.
Product Design Course prototype by **li jiahao** (Web design + AI agent design),
built from the Figma prototype “Beijing Smart Tour — Web”.

> Course prototype: no backend, no real bookings, no real payments.
> All state lives in the browser; refreshing resets the demo.

## What is inside

Plain static site, **no build step, no dependencies, no external requests**
(photos are embedded, see below):

| File | Purpose |
| --- | --- |
| `index.html` | Page shell: header, navigation, footer |
| `styles.css` | Design system (deep teal + warm sand + orange CTA, matched to Figma) |
| `app.js` | Hash routing + all 14 views + interactions |
| `photos.js` | Real photos embedded as data URIs (generated from `assets/`) |
| `assets/*.jpg` | Original optimized photos (kept locally; see Photo sources) |
| `render.yaml` | Render Blueprint for one-click static deployment |

14 views, navigated by hash routes so any static host works:

`#/home` · `#/planner` · `#/routes` · `#/itinerary` · `#/booking` ·
`#/verify` (provider-verification modal) · `#/wallet` · `#/confirmation` ·
`#/trips` · `#/complete` · `#/support` · `#/about` · `#/choices`
(Smarter choices: why each route/sight, who it suits, trade-offs, practical
info, where to stay, FAQ) · `#/process` (Design process: research to
prototype, course-task alignment, link to the Figma file)

Language switcher (header): **English / 中文 / Русский** — all 14 views,
navigation, forms, captions and footer translate instantly, the choice is
kept in `localStorage`, and planner/route state survives switching.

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

## Photo sources

Real photographs found on **Pinterest** (matching the course Pinterest
board “Beijing Smart Tour”), downloaded from Pinterest's image CDN,
cropped/resized/compressed (each under 200 KB) into `assets/`, then
embedded into `photos.js` as data URIs so the deployed site makes no
external image requests and never hotlinks. Sources, for course
attribution:

| Photo | Used on | Pinterest source |
| --- | --- | --- |
| Forbidden City | Home hero + card | https://i.pinimg.com/originals/12/cc/67/12cc67dcf37782d80243d8a994da6839.jpg (via https://www.pinterest.com/ideas/forbidden-city/945670952375/) |
| Temple of Heaven | Home card | https://i.pinimg.com/originals/17/68/4a/17684a5c6b16baf3a21cb2e215a8705a.jpg |
| Summer Palace | Home card | https://i.pinimg.com/originals/75/95/10/75951094c2852580d30cbc7ac9946899.jpg (via https://www.pinterest.com/ideas/the-summer-palace/906662150050/) |
| Great Wall | About & Accessibility | https://i.pinimg.com/originals/02/48/81/024881e4405d25d6ef742f1e0643078d.jpg |
| Beijing hutong | Itinerary detail | https://i.pinimg.com/736x/77/a1/16/77a1161c7b2723bdeefb08a900404428.jpg (via https://www.pinterest.fr/ideas/old-hutong-beijing/899521851321/) |

Course Pinterest board: https://www.pinterest.com/jli025722/beijing-smart-tour/

Note: the GitHub integration used for deployment only pushes UTF-8 text
files, so the JPEGs in `assets/` are not in the repository; the deployed
site serves the same images from `photos.js`.
