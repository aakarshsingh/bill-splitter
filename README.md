# Bill Splitter

[![CI](https://github.com/aakarshsingh/bill-splitter/actions/workflows/ci.yml/badge.svg)](https://github.com/aakarshsingh/bill-splitter/actions/workflows/ci.yml)

Split restaurant bills by what each person actually had. Photograph the bill, let Claude read it, assign items to people, and share the result on WhatsApp.

It is built for Indian bills, where food and alcohol are taxed differently and GST is often charged on the service charge too. Each person's share carries the right tax for what they ordered.

<p>
  <img src="docs/assign.png" width="49%" alt="Assign screen: bill items as rows, people as columns, with each person's share and running total">
  <img src="docs/split.png" width="49%" alt="Split screen: each person's total and percentage of the bill, with discount options">
</p>

## How it works

1. **Upload:** take a photo, or drop in an image or PDF. Multi-page PDFs get a page picker.
2. **Review:** check the parsed items, tax rates and bill total, and fix anything that's off.
3. **People:** pick who was there from your saved list, or add someone new.
4. **Assign:** tap to add people to an item, and use +/- when someone had a bigger share.
5. **Split:** see each person's total with an itemised breakdown. Apply a discount by percentage, flat amount or final total.
6. **Output:** copy a WhatsApp summary, or export a PNG or JSON.

You can go back to any completed step without losing your work.

## Tax and service charge

Food and alcohol each have their own service charge, tax, and tax-on-service-charge rates:

```
effective = base + service charge + tax on base + tax on service charge
```

With 10% service charge and 5% GST under the Indian GST preset:

| Item | Base | Service charge | Tax on base | Tax on SC | Effective |
|---|---|---|---|---|---|
| Butter Chicken (food) | ₹420.00 | ₹42.00 | ₹21.00 | ₹2.10 | **₹485.10** |
| Beer × 2 (alcohol) | ₹600.00 | ₹60.00 | – | ₹3.00 | **₹663.00** |

The rates are read from the bill and stay editable. Presets cover the common cases:

| Preset | Use it when |
|---|---|
| Indian GST | Alcohol prices already include tax (e.g. Bengaluru) |
| GST + alcohol VAT | VAT is added on top of alcohol (e.g. Goa, 22%) |
| Flat | Everything has the same rates, with no tax on service charge |
| Compound | Everything has the same rates, with tax on service charge |

For one-off taxes such as cess, you can override the final price of a single item.

## Getting started

You need Node.js 22.12 or later, and an [Anthropic API key](https://platform.claude.com/) to parse real bills.

```bash
git clone https://github.com/aakarshsingh/bill-splitter.git
cd bill-splitter
npm install
npm install --prefix client
cp .env.example server/.env    # then add your API key
npm run dev
```

Open http://localhost:3000. The API runs on port 3001.

**No API key?** Upload [`fixtures/test-bill.json`](fixtures/test-bill.json) instead of a photo to skip the AI step. Files from **Export JSON** work the same way.

To run the production build, served by Express at http://localhost:3001:

```bash
npm run build
npm start
```

## Configuration

Set these in `server/.env` locally, or as variables on your host.

| Variable | Default | Purpose |
|---|---|---|
| `ANTHROPIC_API_KEY` | – | Needed to parse images and PDFs |
| `APP_PASSWORD` | unset | Requires this password (HTTP Basic Auth, any username) on everything except `/api/health` |
| `DATA_DIR` | `./data` | Where `people.json` is stored |
| `PORT` | `3001` | Server port |

Set `APP_PASSWORD` on any public deployment. Without it, anyone with the URL can use your API key.

## Privacy

The app stores only the list of people's names. Bill images and PDFs are sent to the Claude API for parsing and are never saved by the app.

## Tech stack

- **Frontend:** React, Vite, CSS Modules
- **Backend:** Node.js, Express
- **AI:** Claude API (`claude-sonnet-5-6`) with vision and structured output
- **Hosting:** Railway

## Deployment

The live app at [split.aakarsh.app](https://split.aakarsh.app) is password-protected for personal use. It deploys to Railway from `main` once CI passes.

The service, volume and healthcheck are defined in [`.railway/railway.ts`](.railway/railway.ts). To deploy your own copy, change the repository and domain in that file, then run:

```bash
railway config plan     # preview changes
railway config apply    # apply them
```

## Development

Run `npm run lint` and `npm run build` before opening a pull request; CI runs both. See [`CLAUDE.md`](CLAUDE.md) for the screens, API and split calculation in detail.

## License

[MIT](LICENSE)
