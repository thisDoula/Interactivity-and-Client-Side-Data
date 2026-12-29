# North Star Bakery | Touchstone 4

This project extends the existing Touchstone 3 website with client-side JavaScript.

## Files
- `index.html`, `about.html`, `products.html`, `contact.html`: website pages
- `styles.css`: responsive design and Touchstone 4 interaction styling
- `script.js`: product filtering, favorites, form validation, and browser storage
- `assets/`: SVG artwork used by the pages

## Touchstone 4 features
- Filter products by category on `products.html`.
- Save and remove product favorites. Favorites are stored in `localStorage` and restored after reload.
- Validate name, email format, pickup date, request details, and request type on `contact.html`.
- Remember the customer's name and email in `localStorage` and restore them when the contact page is reopened.
- Remember the selected product category across reloads.

## Run locally
Open `index.html` in a browser, or use a local development server such as VS Code Live Server. The contact form is a front-end demonstration and does not transmit orders or messages to a bakery server.

## Publish to GitHub
Upload/commit all files and the `assets` folder to the existing public repository. Keep `script.js` in the repository root so the relative script references continue to work.
