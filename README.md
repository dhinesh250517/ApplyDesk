# ApplyDesk

The ready-to-publish site is **index.html** at the top of this folder. The 147 starting records, app, fonts and icons are already inside it. No setup, separate data file, import or build is needed.

## Publish on GitHub Pages

1. Extract the ZIP. Open the folder containing **index.html**.
2. Push the contents of that folder to the top level of the **main** branch. On GitHub, make sure **index.html** is visible immediately in the repository file list.
3. In **Settings → Pages**, choose **Deploy from a branch**, then **main** and **/(root)**. Click **Save**.
4. Open the published URL from **Visit site**.

Anyone who can access the published files can read the included applications and links. A local edit or deletion does not change the published starting data.

## Daily use

- **Home** shows all 147 entries, including 145 applied and two saved as Not Applied. Open a follow-up to review its details. Use the three dots to snooze it or mark it checked.
- **Applications** filters the list as you type a company, job title or job ID. Use **Sheet order** for the original sequence.
- **Add application** defaults to today's date in India. **Settings** lets you change the reminder intervals and mailbox shortcut.

Each browser begins with the included entries. Changes stay in that browser on the same site path. Changes do not sync between devices or update the repository. Clearing browser data removes local edits. The next visit starts from the included entries again. For an optional copy of later changes, use the backup controls under Settings.

## Optional source edits

The editable React and TypeScript project is in **source**. Its starting data lives in **source/lib/records.ts**. After source edits, use Node.js 22 or newer to rebuild the HTML from the source directory.

```sh
cd source
npm install
npm run check
npm run build
npm test
```

The build writes **index.html** one level up. Third-party license notices are embedded in the HTML.
