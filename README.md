# Cruise Denims storefront demo

Run `npm install` and `npm run dev`, then open [localhost:3000](http://localhost:3000).

The storefront lives in the App Router’s `src/app/(tabs)` group. It includes a featured clothing rack, category filters, size selection, and a demo bag stored in the browser. Campaign crops and garment cutouts in `public/cruise` are derived from the supplied images. The catalog uses the distinct product references and treats the matching jacket and jeans as a set. Product names, sizes, and prices are demo data.

The navigation uses [React Bits Glass Surface](https://www.reactbits.dev/components/glass-surface). The rack adapts the perspective treatment from [Depth Carousel](https://www.reactbits.dev/components/depth-carousel) to the existing garment springs.
