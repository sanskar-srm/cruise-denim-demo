# Cruise Denims storefront demo

Run `npm install` and `npm run dev`, then open [localhost:3000](http://localhost:3000).

The storefront lives in the App Router’s `src/app/(tabs)` group. Browse and search at `/shop`, open details at `/products/<id>`, and continue through `/cart`, `/checkout`, and `/orders`. The demo payment can be approved or declined without entering payment or address data. The bag, demo orders, and simulated tracking status are stored in the browser. Product names, sizes, and prices are demo data.

The hero uses [React Bits Flex Carousel](https://www.reactbits.dev/components/flex-carousel) on desktop and mobile. It falls back to native scrolling with reduced motion or without WebGL 2. The desktop navbar, mobile bottom toolbar, and individual product pages use [Liquid Glass](https://github.com/MuhammadaliMS/liquid-glass). The listing uses lightweight CSS cards so scrolling does not create a WebGL context for each product. The rack uses the existing garment springs and a CSS toolbar. Optimized photos for the new products are in `public/CruiseDenim-L2`.
