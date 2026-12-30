# 4 SUPS — Cyber Security Portfolio (Next.js Live Version)

**made by 4SUPS** · If you think you are safe, think again 💀

Real deployable version: Next.js + React + Three.js (real 3D golden falcon) +
GSAP ScrollTrigger + Lenis smooth scroll. Falcon side lanes mein safar karta hai,
har project ke rang mein badalta hai, PhishGuard par aankhein green chamakti hain,
end mein "made by 4SUPS" ke right side settle hota hai.

## Deploy karne ke steps (sirf yehi karna hai)

### Step 1 — Links paste karo
File kholo: `lib/links.js`
Wahan `PASTE-WEBPAGE-LINK-HERE` aur `PASTE-PANEL-LINK-HERE` ki jagah
apne asal simulator Webpage aur Panel links paste kar do (Insta, PixelBoost, MFC).
PhishGuard aur WhatsApp link pehle se lage hue hain.

### Step 2 — Google verification tag
Apni purani live site ke code se `google-site-verification` wali line copy karo
aur `app/layout.js` mein jahan comment likha hai wahan paste kar do.
Ye na kiya to Google ownership verification khatam ho sakti hai — lazmi karna.

### Step 3 — GitHub par upload karo
Apne repo **Zombie321-v/projects-panel** mein purani files hata kar
is folder ki saari files upload kar do (zip nahi, files khol kar).
`node_modules` aur `.next` upload NAHI karne — wo zip mein hain hi nahi.

### Step 4 — Vercel khud deploy kar dega
GitHub par upload hote hi Vercel khud pehchan lega ke ye Next.js hai
aur projectspanel.vercel.app par naya design live kar dega.
2-3 minute lagte hain. Koi setting change nahi karni.

## Apne PC par chalana ho to
```
npm install
npm run dev
```
Phir browser mein http://localhost:3000 kholo.

Production check:
```
npm run build
npm start
```

## Files
- `lib/links.js` — saaray links, sirf yehi edit karna hai
- `app/layout.js` — title, SEO, Google verification ki jagah
- `app/page.js` — page entry
- `app/globals.css` — saara design (mobile/tablet/desktop responsive)
- `components/Experience.js` — chapters, splash, buttons, sound, search, rail
- `components/FalconScene.js` — Three.js real 3D falcon + dust particles
- `public/falcon.png` — golden falcon emblem (transparent)

## Team
Mohsin · Aryan · Mudassar · Jaffar

Note: simulator Webpage/Panel links public site par lagane se pehle soch lena —
jo link paste karo ge wo har visitor ko nazar aayega.
