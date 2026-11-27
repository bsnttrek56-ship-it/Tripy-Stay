TRIPY STAY — UPDATED WEBSITE PROJECT

FILES
- index.html: website structure and page content
- css/style.css: navy and gold design
- js/script.js: booking form, room availability, currency display and reception dashboard
- assets/tripy-wordmark.png: wordmark cropped from the supplied Tripy Stay letterhead image
- assets/tripy-mark.svg: browser favicon

UPDATED FEATURES
- Three room types: VIP, Regular and Economy
- Additional Notes field instead of selectable paid services
- Payment method: Cash or Visa (demo selection only; no real payment is processed)
- Currency: EGP or USD
- USD display uses a fixed demonstration conversion rate of 1 USD = 50 EGP
- Reception dashboard displays booking payment method and total

RUN IN VISUAL STUDIO CODE
1. Extract this ZIP file.
2. Open Visual Studio Code.
3. Choose File > Open Folder, then select TripyStay_Complete.
4. Open index.html.
5. You can open index.html directly in a browser, or use Live Server if installed.

PUBLISH WITH GITHUB PAGES
1. Open your GitHub repository.
2. Upload the CONTENTS of the TripyStay_Complete folder (not the outer folder itself).
3. Make sure index.html is directly in the repository root beside css, js and assets.
4. Open Settings > Pages.
5. Under Build and deployment choose Deploy from a branch.
6. Select main and /(root), then Save.
7. Wait for GitHub Pages to publish the site and use the URL shown on the Pages screen.

IMPORTANT PROJECT NOTE
This is a front-end demonstration. Bookings are stored in localStorage in the current browser only. It is not connected to SQL Server or a shared backend. Room availability and prices are sample values. Cash/Visa are recorded as a selected payment method only; the site does not charge a card or process payments.
