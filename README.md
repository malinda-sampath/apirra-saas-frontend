# APIRRA (OpenAPI UI Tool)

A lightweight OpenAPI-based API Explorer that fetches an OpenAPI spec, parses it, and renders interactive API endpoints similar to Swagger/Postman.

---

# Project Structure

```
SRC
│ App.tsx
│ main.tsx
│ index.css
│
├── app
│   └── Router.tsx
│
├── pages
│   └── ExplorerPage
│       └── PreLoginHome.tsx
│
├── components
│   └── explorer
│       ├── layout
│       │   ├── ExplorerPage.tsx
│       │   └── Sidebar.tsx
│       │
│       ├── methods
│       │   ├── MethodRenderer.tsx
│       │   ├── get/
│       │   ├── post/
│       │   ├── put/
│       │   └── delete/
│       │
│       └── UserInput.tsx
│
├── services
│   ├── explorer
│   │   ├── openApiService.ts
│   │   └── explorerApi.ts
│   └── app
│       └── appApi.ts
│
├── utils
│   └── openApiParser.ts
│
├── types
│   ├── openApiType.ts
│   └── methodType.ts
```

---

# Core Flow

## 1. User Input (PreLoginHome)

User enters base API URL.

---

## 2. Fetch OpenAPI Spec

```ts id="a1k9x2"
fetchOpenApiSpec(baseUrl)
GET {baseUrl}/v3/api-docs
```

Returns full OpenAPI v3 document.

---

## 3. Parse OpenAPI → UI Model

```ts id="b2k8x1"
parseOpenApi(spec);
```

### What happens:

- Reads `spec.paths`
- Extracts HTTP methods (GET, POST, PUT, DELETE)
- Converts into flat array of endpoints

### Output:

```ts id="c3l9x4"
ParsedApiMethod[]
```

Example:

```ts id="d4m0x5"
{
  path: "/users",
  method: "get",
  summary: "Get users",
  tags: ["Users"],
  operation: {...}
}
```

---

## 4. Navigate to Explorer

```ts id="e5n1x6"
navigate("/explorer", {
  state: { endpoints, baseUrl },
});
```

---

## 5. Explorer UI

### Sidebar

- Receives `endpoints`
- Groups by `tags`
- Displays API list

### Selection

- Clicking endpoint sets `selected` state

---

## 6. Method Rendering

```ts id="f6o2x7"
<MethodRenderer endpoint={selected} />
```

Routes based on HTTP method:

- GET → GetMethod
- POST → PostMethod
- PUT → PutMethod
- DELETE → DeleteMethod

---

# Key Idea

```
OpenAPI Spec
   ↓
parseOpenApi()
   ↓
Flat endpoint list
   ↓
Sidebar (list view)
   ↓
User selects endpoint
   ↓
MethodRenderer (details view)
```

# Flow

```
1. User enters base URL
        ↓
2. Fetch OpenAPI spec (/v3/api-docs)
        ↓
3. parseOpenApi()
   → Convert spec into ParsedApiMethod[]
        ↓
4. Navigate to /explorer with state
        ↓
5. ExplorerPage receives endpoints
        ↓
6. Sidebar renders grouped endpoints
        ↓
7. User selects endpoint
        ↓
8. MethodRenderer renders API details UI
        ↓
9. User interacts with API (future extension: execute request)
```


---

# Privacy & analytics

The hosted site uses [Umami Cloud](https://umami.is), a privacy-first analytics service. Apirra is often pointed at private or internal APIs, so analytics are kept deliberately coarse.

**What is collected**
- Page views of the app's two pages, `/` and `/explorer`, with query strings and hashes stripped. The spec URL and base URL never appear in the page URL; they are passed through in-memory router state.
- Two product events, with fixed-vocabulary values only:
  - `spec_loaded`: `result` (`success` / `fail`) and, on success, `endpointCountBucket` (`1-10` / `11-50` / `50+`).
  - `request_sent`: `method` (for example `get`, `post`).
- Umami's standard aggregate data: referrer, browser, OS, device type and country.

**What is never collected**
- API base URLs, spec URLs, hostnames or request paths.
- Request or response headers, bodies, parameters, tokens or credentials.
- OpenAPI spec contents.

**No cookies.** Umami doesn't set cookies or store personal identifiers, and visitors with *Do Not Track* enabled aren't tracked at all (`data-do-not-track`).

**Disabled by default.** The tracking script is added to the build only when `VITE_UMAMI_WEBSITE_ID` is set, and it reports only on `apirra.malindasampath.com`. Local dev, forks and self-hosted builds without that variable send nothing. All tracking goes through `src/shared/analytics.ts`, which does nothing when the tracker isn't loaded.

---

# License and trademark

Apirra is licensed under the [Apache License, Version 2.0](LICENSE). See [NOTICE](NOTICE) for attribution.

The license covers the contents of this repository (code, tests, docs and configuration), but not the Apirra name or logo. "Apirra" and the Apirra logo are trademarks of Malinda Sampath and are not licensed under Apache-2.0 (see Section 6 of the License). You may use the name to accurately describe where code came from, but not in a way that suggests your fork, product or service is the official Apirra or is endorsed by it.

Contributions are accepted under the same license. Please sign off your commits (`git commit -s`) to certify the [Developer Certificate of Origin](https://developercertificate.org/).
