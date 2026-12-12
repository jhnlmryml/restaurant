# SALOOB

SALOOB is a Filipino restaurant concept site built with Next.js 16, React 19, Tailwind CSS 4, GSAP, and Motion. It has three routes: the animated home page, the menu with a local cart, and the reservation page.

## Run locally

```bash
npm ci
npm run dev
```

Open `http://localhost:3000`. Run `npm run check` before deploying; it runs ESLint, TypeScript, and the production build. `npm run start` serves the built application.

## Code organization

- `app/` contains route files, route-specific components, data, and styles.
- `components/home/` contains the home page, its chapters, carousel, animation controller, and styles.
- `components/ui/` contains shared interface components. The premium button owns its stylesheet.
- `components/navigation/`, `components/transition/`, and `components/notice/` hold the shared navigation, intro and page transitions, and concept notice. The shared 3D carousel and cursor effect remain at the `components/` root.
- `app/globals.css` defines the Tailwind theme, shared round-control utility, and global intro/transition styling. Route CSS keeps the custom art direction and animation styles that depend on precise selectors or CSS variables.
- `public/menu/` contains the 26 images referenced by `app/menu/dishes.ts`. Keep the filename casing in sync when editing menu data.

## Current behavior

The cart is stored in the browser. The reservation form and checkout actions display the site's concept notice; they do not send requests or process orders, payments, or reservations. A transactional deployment would need separate backend work.
