# Milestone Web

A typed Next.js client for the [Milestone API](https://github.com/mostafawebdev/milestone-invoicing-api): sign in, see
where the money stands, write quotes and invoices, move them through their statuses, and
open the PDF. Written in TypeScript, end to end.

![The dashboard](docs/screenshots/web-dashboard.png)

## What it does

- **Sign in** with a token from the Laravel API, kept in an httpOnly cookie. The browser
  never sees it and no token ever reaches client JavaScript.
- **Dashboard** with outstanding, overdue and paid-this-month totals plus the last five
  documents.
- **Invoices and quotes** list with filters by type, status and free text. The filters live
  in the URL, so a filtered list can be bookmarked or shared.
- **Document detail** with client, dates, line items and totals, and the status moves the
  API will accept next.
- **Create and edit** with line items you can add and remove, live totals, and field errors
  from the API shown next to the input that caused them.
- **Quote to invoice** in one click, once the quote is sent or accepted.
- **PDF** proxied through a route handler, so the token stays on the server.
- **Clients** list with document counts and an inline add form.

## Stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router, Cache Components, Server Actions) |
| Language | TypeScript, strict mode |
| UI | React 19, Tailwind CSS 4 |
| Data | Server Components for reads, Server Actions for writes |
| Checks | `npm run lint`, `npm run typecheck`, `npm run build` |

No state library, no data-fetching library, no component kit. The framework covers all of
it, and the code stays readable.

## Run it locally

The API has to be running first (see its README). Then:

```bash
npm install
cp .env.example .env.local        # API_URL defaults to http://127.0.0.1:8000
npm run dev
```

Open http://localhost:3000 and sign in with the demo account:

```
email:    demo@milestone.test
password: password
```

The login form comes pre-filled with those credentials so a reviewer can click once.

## How the pieces fit

```
Browser ──► Next.js server ──► Laravel API
   ▲             │
   └── HTML/RSC ─┘
```

- **The token lives in a cookie** (`milestone_token`, httpOnly, sameSite lax, 8 hours).
  `src/lib/session.ts` is the only place that reads or writes it.
- **Reads happen on the server.** Pages are Server Components; `src/lib/api.ts` attaches the
  token and turns a failed response into an `ApiError` carrying Laravel's field errors.
- **Writes are Server Actions** in `src/actions/`. Each one re-checks the session, calls the
  API, calls `revalidatePath`, and redirects. Nothing trusts a hidden field for who the user is.
- **The PDF** is fetched by a route handler (`src/app/api/pdf/[id]/route.ts`) and streamed
  back, so the token never has to be handed to the browser.
- **One signed-in check** (`requireToken()` in `src/lib/auth.ts`) guards every page and action.

### Caching and streaming

The app runs with Cache Components on, which means every request-time read (cookies, params,
searchParams) sits inside a `<Suspense>` boundary. Each page prerenders a static shell (the
heading, the layout, the filter form) and streams the data in behind it. `npm run build`
shows the result: every page is `◐ Partial Prerender`, and the build fails if a new page
reads request data outside a boundary.

That constraint is why pages look like this:

```tsx
export default function Page(props: PageProps<"/invoices/[id]">) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <InvoiceDetail params={props.params} />
    </Suspense>
  );
}
```

## Money in TypeScript

The API speaks in integer minor units (piastres, cents). The UI speaks in what people type
and read.

- `toMinorUnits("1200.50")` returns `120050`, and rejects `"1200.505"` instead of silently
  rounding. It parses the string rather than multiplying a float, because
  `Math.round(1.005 * 100)` is `100`, not `101`.
- `formatMinor(120050, "EGP")` returns `"1,200.50 EGP"` for display.
- Live totals in the form use the same helpers as the API's rules: each line is rounded to a
  whole minor unit, then summed, then taxed.

The API recalculates everything on save; the numbers in the form are only a preview.

## Project structure

```
src/
├── actions/      Server Actions: auth, invoices, clients
├── app/
│   ├── (dashboard)/   Signed-in pages: dashboard, invoices, clients
│   ├── api/pdf/[id]/  Route handler that proxies the PDF
│   ├── login/         Sign-in page
│   ├── error.tsx      Error boundary
│   └── layout.tsx     Root layout and metadata
├── components/   Shell, nav, badges, forms, buttons
└── lib/          API client, session, auth, types, money, status rules
```

## Types

`src/lib/types.ts` mirrors the API's resources: `Invoice`, `InvoiceItem`, `Client`,
`Summary`, `Paginated<T>`. `src/lib/statuses.ts` mirrors the status transitions so the UI
only offers buttons the API will accept. If the API changes shape, `npm run typecheck` fails
where the components read the changed field.

## Screenshots

| Invoices and quotes | Document detail |
| --- | --- |
| ![Invoice list](docs/screenshots/web-invoices.png) | ![Invoice detail](docs/screenshots/web-invoice-detail.png) |

| New document | Sign in |
| --- | --- |
| ![New invoice](docs/screenshots/web-new-invoice.png) | ![Login](docs/screenshots/web-login.png) |

## What I checked

- `npm run lint`, `npm run typecheck` and `npm run build` all pass.
- Driven end to end in a browser against the real API: sign in, create an invoice with a
  live total of 1,368.57 EGP (1,200.50 + 14%), mark it sent, convert an accepted quote into
  an invoice, and filter the list by type and status.
- Every page renders a static shell first: the build output shows `◐ Partial Prerender` for
  all of them.

## What I would add next

- Optimistic updates for status changes (`useOptimistic`)
- A per-link prefetch pass on the list (`<Link prefetch>`), which the framework supports
- Pagination controls on the clients page
- End-to-end tests with Playwright

## License

MIT
