# Dhafra Connect: UI refresh notes

## Where things live
- `index.css`: the whole design system (colour tokens, light + dark, glass surfaces, sun/sky, buttons, chips, sheets, nav).
- `ui.tsx`: shared building blocks: `IconButton`, `Segmented`, `ChipRow`, `Row/RowList`, `Sheet`, `SectionHeader`, `Skeleton`, `Atmosphere`.
- `AppShell.tsx`: collapsing large-title app bar, floating bottom nav, account sheet (switch role / language / theme).

## Rules the UI now follows
- One column, max 34rem, on every device (breakpoints are disabled in `@theme` on purpose).
- Spacing: 16px page margin, 12px between cards. Radii: 24 cards, 16 inner tiles, pill for controls.
- Type scale: 34 large title / 22 headline / 17 section title / 15 body / 13 label / 12 caption.
- Touch targets: icon buttons 40px visual with a 48px hit area; primary buttons 48px; chips 36px.
- Three button kinds only: `btn-primary`, `btn-tonal`, `btn-text`. Secondary actions (edit, add, share, save, history) are icon buttons placed in a card corner.
- Colours are tokens (`text-ink`, `bg-primary`, `text-muted`, ...). Never hardcode hex in components, or dark mode breaks.
- Dialogs are bottom sheets (`Sheet`), not centered modals or inline panels.

## Known gaps
- Plan-a-trip wizard, Business Apply steps, Business Home and Insights are re-skinned onto the new system, not restructured like Home/Pass/Discover/Offers/Profile.
- Not tested on physical devices. Test on a real iPhone/Android for safe-area insets and backdrop blur performance.
- `npm install` needs `--legacy-peer-deps` (esbuild pin conflicts with vite 8).
