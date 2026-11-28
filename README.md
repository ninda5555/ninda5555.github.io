# Nectavya — Natural Forest Honey

Cinematic single-page website for Nectavya, a family honey business in
Chakdaha, Nadia, West Bengal — 741222. Orders and enquiries happen directly
on WhatsApp (+91 89440 17585).

## Run locally

No build step. Serve the folder with any static server:

```bash
python3 -m http.server 8080
# open http://localhost:8080
```

## Deploy (free forever)

The site is plain static files. It is deployed on **GitHub Pages** from the
repository `ninda5555/ninda5555.github.io` and is live at
`https://ninda5555.github.io/` — free, no expiry.

### Where the images live

Photography-style images are hosted on freeimage.host (served from the
`iili.io` CDN, free hotlinking, no account, no expiry) and referenced by
absolute URL in `index.html` / `assets/js/config.js`. Local copies are kept
in `assets/img/` as the master archive — if a hosted image ever needs
replacing, upload the file from `assets/img/` again and swap the URL.

Any static host (Cloudflare Pages, Netlify, etc.) also works: upload this
folder and keep the absolute image URLs as they are.

## Structure

```
index.html            whole page (semantic landmarks, SEO + Open Graph meta)
favicon.svg           brand mark (honey drop + leaf)
assets/css/main.css   design tokens, layout, motion styles
assets/js/config.js   ★ central business config — edit brand name, phone,
                        WhatsApp messages, address here
assets/js/main.js     interactions + scroll motion (GSAP + Lenis via jsDelivr CDN,
                        pinned versions + SRI hashes; page degrades gracefully if
                        the CDN is unreachable)
assets/img/           master copies of the generated campaign imagery (WebP)
```

## Editing business details

Open `assets/js/config.js`. Brand name, phone number, WhatsApp digits and
message text, address, delivery area are all in one place. WhatsApp links on
the page are rebuilt from this file on load; the hard-coded `href`s in
`index.html` mirror them, so if you change the number, also update the HTML
hrefs (search for `wa.me`) to keep the no-JS fallback correct.

Unconfirmed details (jar sizes, prices, business hours, certifications) are
deliberately absent — add them only once the business confirms them.

## Motion & accessibility

- GSAP ScrollTrigger + Lenis drive the pinned honey sequence, parallax and
  reveals. With `prefers-reduced-motion`, everything degrades to a static,
  fully readable page. A "Pause motion" control sits in the footer.
- Content is visible by default; animation only enhances.
- All contact links are plain anchors and work without JavaScript.

## Imagery

All photography-style images in `assets/img/` are AI-generated illustrative
assets created for this project (consistent lighting/palette; no real people,
no fake labels). Replace with authentic photographs of the father, the forest
work and the actual jars when available — the layout will adapt.
