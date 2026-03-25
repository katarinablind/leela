## Leela site

### Local dev

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

### Build

```bash
npm run build
npm start
```

### Sound Map (embedded static build)

The interactive sound map is served from `public/sound-map/` but built from the vendored Vite project under `.tmp/tree-music-map/tree-music-map/`.

Rebuild + sync it into `public/sound-map/`:

```bash
npm run soundmap:rebuild
```

