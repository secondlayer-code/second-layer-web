# Second Layer website

The marketing website for Second Layer (secondlayer.co.in). Plain HTML, CSS and JavaScript. There is no build step: the files in this folder are the website.

## Put it on GitHub

1. Go to github.com and sign in.
2. Click **New repository**. Name it `secondlayer-website`. Leave "Add a README" unticked. Click **Create repository**.
3. On the new repository page, click **uploading an existing file**.
4. Open this folder on your computer, select **everything inside it** (not the folder itself) and drag it into the browser.
5. Wait for the upload to finish, then click **Commit changes**.

`index.html` must sit at the top level of the repository, next to the `assets` and `api` folders.

## Put it live with Vercel

1. Go to vercel.com and sign up with your GitHub account.
2. Click **Add New > Project** and pick the `secondlayer-website` repository.
3. Leave every setting as it is (Framework Preset: Other, no build command). Click **Deploy**.
4. You get a live address ending in `.vercel.app` in about a minute.

After this, every change you commit on GitHub goes live automatically.

## Connect secondlayer.co.in

1. In Vercel, open the project, then **Settings > Domains**.
2. Add `secondlayer.co.in`.
3. Vercel shows the DNS records to add. Add them where you bought the domain.

## Make the audit form save leads

Until this is set up, the form opens the visitor's email app with their details filled in.

1. Create a webhook in a tool such as Make, Zapier, n8n or Google Apps Script that adds a row to a Google Sheet and sends you an alert.
2. In Vercel, open **Settings > Environment Variables**.
3. Add a variable named `LEAD_WEBHOOK_URL` with the webhook address as its value.
4. Redeploy the project.

Never put the webhook address in the website files.

## Edit text, prices and links

Page text is written directly in each `.html` file, so what visitors see is exactly what Google reads. The look follows `DESIGN.md`.

- **Prices:** search the `.html` files for `data-price`. Each one looks like `data-price='{"in":11999,"intl":600}'`: `in` is rupees, `intl` is US dollars. Change both numbers, and also the ₹ number written right after it. The same price appears on the home, services and pricing pages.
- **Founding client offer:** search for `Founding client offer` (home, about and pricing pages) and delete or edit that line.
- **WhatsApp, email, analytics, form choices:** in `assets/js/content.js`. Set `whatsapp` to your number, digits only with country code (for example `919876543210`), and the "Ask about..." buttons open WhatsApp.
- **Photos:** the site no longer uses stock photos. The old ones are still in `assets/img/photos` and can be deleted.
- **Phone layout:** on phones, the service and pricing cards become a swipe row with one card per screen, plus arrows and a counter. Keep each card's list to about 6 short lines so it still fits on one screen.
- **Work samples:** the live samples are in `samples/` and their screenshots in `assets/img/work/`. They are anonymised pitch demos: no real business names, addresses, phone numbers or photos. When a client project goes live, ask Claude to add it to `work.html` and the home page as a case study.

The old `/portfolio` address now forwards to `/work`.

## After every update

Re-upload the changed files to GitHub (**Add file > Upload files**, then commit). Files with the same name are replaced. Vercel republishes within a minute.

## Files

| File or folder | What it is |
|---|---|
| `index.html` | Home page |
| `services.html`, `pricing.html`, `about.html`, `contact.html` | Main pages |
| `work.html` | Work page with the sample projects |
| `samples/` | The two live, anonymised sample projects |
| `portfolio.html` | Forwards to Work (old address) |
| `privacy.html`, `thank-you.html` | Privacy notice and form confirmation |
| `DESIGN.md` | Colours, fonts and rules for the look |
| `assets/js/content.js` | Email, WhatsApp, analytics ID and form choices |
| `assets/js/site.js` | Menu, price switch, business picker, audit form and popup, cookie bar |
| `assets/css/styles.css` | All styles |
| `api/lead.js` | Receives the audit form and forwards it to your webhook |
| `vercel.json` | Clean addresses (`/pricing` instead of `/pricing.html`) |
