# The Wild Whisk: Bakery Website

Static site (HTML/CSS/JS). No build step, no backend, no paid services.

## Files
`index.html`, `styles.css`, `script.js`, `_headers`, `robots.txt`, `sitemap.xml`

## 1. Contact details (already set)
In `script.js` (top, CONFIGURATION): `WHATSAPP_NUMBER` is `918147021968` and `INSTAGRAM_URL` is `https://www.instagram.com/thewildwhisk_co/`. Change them there if needed.

## 1b. Reviews and Specials
In `script.js` fill the `REVIEWS` list with real customer reviews (examples are in the comments). Specials stay hidden until the `SPECIALS` list has items. Never add prices until the bakery provides them.

## 2. Test locally (Windows PowerShell)
```
cd path\to\wild-whisk
python -m http.server 8000
```
Open http://localhost:8000 and press Ctrl+C in PowerShell to stop.

## 3. Deploy to Cloudflare Pages (replaces the existing site)
**Easiest: Direct Upload**
1. Cloudflare Dashboard → Workers & Pages → open the existing `the-wild-whisk` project.
2. Deployments → **Create deployment** (Upload assets).
3. Drag in the project folder contents (files must be at the root, with `index.html` at the top level, not inside a subfolder).
4. Deploy. The old site is replaced only when this deployment succeeds and is Production.

**Alternative: GitHub** – push these files to the repo connected to the project (build command: none, output directory: `/`). Cloudflare redeploys automatically.

If the upload creates a new project instead, set the custom domain/name `the-wild-whisk` on the correct one.
Rollback: Deployments → pick the previous deployment → Rollback.

## 4. Adding or removing cakes
Edit the `FILES` list in `script.js` (filename without changes, including `.jpeg`). Categories are assigned by keywords in the filename (`RULES`). Duplicates are removed automatically. Nothing is deleted from Supabase.

## 5. Final checklist
- [ ] Site opens at https://the-wild-whisk.pages.dev/ after hard refresh (Ctrl+Shift+R)
- [ ] Open DevTools (F12) → Console: no "Broken image:" warnings; Network → Img: all 200 OK
- [ ] Every category chip shows images; "Showing N of N designs" count looks right
- [ ] Search works (try "vintage", "truffle", "xyz" for the empty state)
- [ ] Click an image → preview opens; arrows, Esc and close button work
- [ ] The `WhatsApp Image 2026-11-27…` photo loads (filename has spaces/brackets)
- [ ] Custom order form: fill it in, press Prepare My Order, WhatsApp opens with the full message
- [ ] "Copy Order & Open Instagram" copies the text and opens Instagram
- [ ] "Order on WhatsApp" opens with the pre-filled message and the correct number
- [ ] "Enquire about this cake" in the preview opens WhatsApp with the cake name
- [ ] "Order on Instagram" and the footer link open instagram.com/thewildwhisk_co
- [ ] Reviews section shows "coming soon" (or your real reviews)
- [ ] Mobile menu, tablet and desktop layouts look right
- [ ] Supabase bucket `Menu` is still Public (a private bucket makes all images vanish)

Note: the Instagram handle is `thewildwhisk_co`, matching the custom order page.