# Supplier Stock Sync: project notes

## What the app is for
Each morning the stock manager of a small kitchenware shop loads a supplier's stock and price CSV. Every row is
checked and kept in a staging list. Good rows then go into the shop's catalogue, so the shop shows the right prices and stock.

## Main screens
- Home (`/`): what the app does, buttons to Upload and Catalogue.
- Upload (`/#/upload`): drop or choose a CSV (or use the practice file), the staging list with green and red marks
  and reasons, and the "Commit green rows" button, which says which rows went in.
- Catalogue (`/#/catalogue`): the shop's products with price, stock and last update.

## API (backend, under /api/stock)
- POST /uploads: body `{ fileName, csv }`. Stores every row in staging with its check result.
- GET /staging: the rows of the latest file, with marks, reasons and whether each is in the catalogue.
- POST /commit: moves the green rows of the latest file into the catalogue (updates existing SKUs).
- GET /catalogue: all products.

## Checks
- sku and name present.
- price: a number with a dot (like 6.50), above zero.
- stock: a whole number, zero or more.

## Decisions
- Step 1 (staging and validation): first version commits the green rows of a file now and leaves the red rows in
  staging. The user still has to decide whether a file with red rows commits partly or not at all.

## Practice data
- public/practice/northfield_mon.csv (Northfield Kitchenware, 10 rows). Rows 5, 6, 7 and 9 are red; the rest are green.
