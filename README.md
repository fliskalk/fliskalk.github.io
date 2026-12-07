# FlisKalk

A material and price calculator for tilers: adhesive (flislim), grout (fugemasse), silicone, levelling compound (avretting) and levelling clips.
Interface in Czech / English / Norwegian; the customer quote has no trade (proff) prices.

- The app: `index.html` (PWA, works offline, can be added to the home screen)
- Products: `products.json`, prices: `prices.json` (updated daily by a GitHub Action via `update-prices.mjs` from the schema.org data on product pages)
- Personal settings (discounts, prices you enter, jobs) stay only in the browser/phone (localStorage).

Prices come from the public websites of Flisekompaniet and Modena; consumption values per m² are estimates, check the manufacturer's data sheet.
