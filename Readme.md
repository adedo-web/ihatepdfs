# iHatePDFs

A browser-based PDF toolbox built with Next.js, TypeScript, and Tailwind CSS.

## PDF tools

- Merge multiple PDFs in your chosen order.
- Extract pages by number or range.
- Reorder all pages by listing their new order.
- Rotate every page by 90°, 180°, or 270°.
- Delete selected pages while keeping the rest.
- Add a text watermark to every page.

Documents are handled in the browser and are not uploaded by this app.

## Getting started

Requirements: Node.js 20.9 or later and pnpm 11.

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) to view the app.

## Available scripts

- `pnpm dev` starts the development server.
- `pnpm build` creates a production build.
- `pnpm start` serves the production build.
- `pnpm lint` runs ESLint.

The project uses the Next.js App Router, `pdf-lib` for editing, `pdfjs-dist` for PDF rendering features, and Lucide React for consistent SVG icons.
