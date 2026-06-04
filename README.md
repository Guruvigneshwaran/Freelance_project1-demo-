# Kanchana Tanjore Art Gallery

Premium website for an authentic Tanjore painting gallery.

## Stack
- Plain HTML5, CSS3, Vanilla JavaScript
- Google Fonts: Cinzel Decorative, Cinzel, Cormorant Garamond, EB Garamond
- Font Awesome 6 (CDN)

## Structure
```
tanjore-gallery/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── main.js
├── netlify.toml
├── vercel.json
└── README.md
```

## Deploy

### Netlify
Drop the folder into [netlify.com/drop](https://app.netlify.com/drop) or connect your Git repo.

### Vercel
```bash
npx vercel --prod
```

### Local Preview
```bash
npx serve .
# or
python3 -m http.server 3000
```

## Features
- Sticky navbar with scroll effects and mobile hamburger menu
- Full-screen hero with gold particle canvas animation and artwork panels
- Scroll-reveal animations with staggered delays
- Masonry-style gallery with lightbox (keyboard + swipe support)
- 3D tilt effect on art cards and testimonials
- Count-up animation on hero statistics
- Category card parallax on hover
- Inquiry form with validation and success state
- WhatsApp CTA integration
- Back-to-top button
- Fully responsive (mobile-first)
