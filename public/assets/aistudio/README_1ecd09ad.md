# Dhafra Connect (flat layout)

Every file is in this one folder. No subfolders.

## Run it
    npm install --legacy-peer-deps
    npm run dev

## Build
    npm run build

Notes:
- `--legacy-peer-deps` is needed because of an esbuild/vite version clash in package.json.
- Imports are `./FileName`, and images are served from the project root (`/liwa_desert_oasis_....jpg`).
- Design rules are in DESIGN_NOTES.md. The design system itself is index.css and ui.tsx.
