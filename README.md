# Nihao Melat

A static marketing site for an import and export consultancy, built with Next.js 16.

## Local development

```bash
npm install
npm run dev
```

The dev server binds to `0.0.0.0:8080`, so it is reachable from other devices on the network.

## Production

```bash
npm run build
npm start
```

## Deployment

The Vercel project `nihao-melat` is connected to this repository. Pushes to `main` deploy to
https://nihao-melat.vercel.app automatically. Manual deployment:

```bash
vercel deploy --prod
```
