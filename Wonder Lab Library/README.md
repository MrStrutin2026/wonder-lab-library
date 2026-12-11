# Wonder Lab Library

An iPad-first makerspace library web app (PWA) for lower primary students (Grades K–2) to search, filter, and gather **Materials**, **Tools**, and **Connectors** before coming to the Wonder Lab.

## Highlights

- **Made for Young Builders on iPads**: Big tactile supply cards, realistic studio photos of every supply, tap-to-hear Read Aloud on every supply, and a one-tap **New Student** reset for shared classroom iPads.
- **Smart Stock & Safety Signals**:
  - **Featured in the Wonder Lab** spotlight shelf at the top.
  - **Low Supply** items (including donated or limited supplies) are automatically capped at **1** with a gentle reminder to use carefully.
  - **Out of Stock (Coming Soon)** items stay visible with teacher restock notes (e.g., *"Back next Monday!"*) and cannot be added to the basket.
  - **Ask a Teacher** safety indicators on tools like the Low-Temp Glue Gun, Cardboard Saw, and Wire Snips.
- **Two iPad AirPrint Layouts**:
  - **Compact Supply Slip** (cut and glue onto a handwritten design plan).
  - **Full Wonder Lab Plan** (student name, project idea, big dotted *"Draw Your Idea Here!"* box, and checked supply list).
- **Microsoft Excel Inventory Management**:
  - Ready-to-use workbook with built-in Excel dropdowns at `templates/wonder-lab-inventory.xlsx`.
  - Live sync from Microsoft OneDrive / SharePoint via built-in Netlify & Vercel proxy functions, PLUS direct offline-capable `.xlsx` file import/export inside the discreet Teacher Drawer (gear icon in top-right, unlocked with a quick adult math question).

---

## Quick Start (Local Preview on Mac)

**Easiest way (no Terminal needed):**
Double-click `index.html` in Finder to open the Wonder Lab Library directly in Safari or Chrome.

**Or run a local server** (needed only if testing the offline service worker):

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080` in Safari or Chrome.

> If you edit any modular source files under `src/data/`, `src/ui/`, or `src/utils/`, re-run `python3 scripts/build_bundle.py` to refresh `src/wonder-lab-bundle.js`.

---

## Deploying for Student iPads

### Option 1: Netlify (Recommended for Live OneDrive/SharePoint Sync)
1. Push this folder to GitHub (or connect it to Netlify) and deploy — `netlify.toml` automatically enables `/api/excel-proxy` for Microsoft OneDrive/SharePoint live sync.
2. *(Alternative)* Drag and drop the folder onto [Netlify Drop](https://app.netlify.com/drop) for instant static hosting (use direct `.xlsx` import inside the Teacher Drawer if functions aren't enabled).

### Option 2: Vercel
1. Import this folder into Vercel — `api/excel-proxy.js` automatically enables `/api/excel-proxy` with zero configuration.

---

## Adding the Shortcut Icon to Student iPads

1. Open your deployed HTTPS URL in **Safari** on the iPad.
2. Tap the **Share** button (square with upward arrow) and choose **Add to Home Screen**.
3. Confirm the name **Wonder Lab** and tap **Add** — the custom teal Wonder Lab toolbox icon will appear right on the iPad Home Screen and launch fullscreen like a native app.

> **Tip for School MDM (Jamf / Apple School Manager):**
> You can push a **Web Clip** to all student iPads using `assets/icons/apple-touch-icon.png` and pre-configure your shared Microsoft Excel workbook automatically by appending `?sheet=<YOUR_ENCODED_ONEDRIVE_LINK>` to the Web Clip URL! Every iPad will automatically sync from your Excel file on launch.

---

## Managing Inventory in Microsoft Excel

1. Open `templates/wonder-lab-inventory.xlsx` in **Microsoft Excel** (desktop or Microsoft 365).
2. Edit supplies in the **Inventory** tab using the built-in dropdowns:
   - **Category**: `Materials`, `Tools`, or `Connectors`
   - **Status**: `In Stock`, `Low Supply`, or `Out of Stock`
   - **Featured / RareOrDonated / TeacherHelp**: `Yes` or `No`
   - **ComingSoonNote**: Short restock message shown when an item is `Out of Stock`
   - **ImageURL** *(optional)*: Paste a OneDrive / SharePoint share link ("Anyone with the link can view") or any public photo URL to replace that item's photo across all student iPads
3. **Sync live**: Save the workbook in OneDrive or SharePoint, share it with *"Anyone with the link can view"*, and paste the link into the Teacher Drawer (top-right gear icon, unlocked with a quick adult math question).
4. **Or import directly**: Tap **Import .xlsx File** in the Teacher Drawer to load any `.xlsx` file straight from your iPad or Mac.

---

## Updating Supply Photos (OneDrive, iPad Camera, or Local Folder)

You have three ways to replace any item's photo:

1. **OneDrive / SharePoint Folder (Best for syncing across all student iPads)**:
   - Keep all your Wonder Lab supply photos in one folder in OneDrive (for example, `Wonder Lab Photos`).
   - Right-click a photo, choose **Share → Anyone with the link can view**, copy the link, and paste it into that item's **`ImageURL`** column in Excel (or into the item's photo link field inside the Teacher Drawer, then click **Export Current .xlsx**).
   - *(Note: Microsoft OneDrive does not expose raw file paths from a folder-level share link, so linking each updated photo's share URL in Excel is what allows every student iPad to load your OneDrive photos reliably through the built-in proxy.)*
2. **Replace Photo directly in the Teacher Drawer (Quick local swap)**:
   - Open the Teacher Drawer (gear icon, solve the quick adult math question) and tap **Replace Photo** on any item to pick an image straight from your Mac's OneDrive folder or take a photo with your iPad camera.
3. **Swap files in `assets/items/` (Before deploying)**:
   - Each default photo is saved as `assets/items/<item-id>.jpg` (e.g., `assets/items/masking-tape.jpg`). Replacing any file with the same filename updates it everywhere on your next deploy.

To regenerate `templates/wonder-lab-inventory.xlsx` from `src/data/starterCatalog.js`, run:

```bash
python3 scripts/generate_excel_template.py
```
