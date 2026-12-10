# MarketHub React Frontend

React client for the online marketplace. It communicates exclusively with Microservice 2 through its REST API gateway.

## Run locally

```bash
npm install
npm run dev
```

The development server proxies `/api` to `http://localhost:8082` by default. Set `VITE_API_PROXY_TARGET` to use another gateway address:

```bash
VITE_API_PROXY_TARGET=http://localhost:8082 npm run dev
```

For a deployed frontend, set `VITE_API_BASE_URL` to the gateway base URL, for example:

```bash
VITE_API_BASE_URL=https://gateway.example.com/api npm run build
```

## Commands

- `npm run dev` - Start the Vite development server.
- `npm run lint` - Run Oxlint.
- `npm run build` - Create a production build.
