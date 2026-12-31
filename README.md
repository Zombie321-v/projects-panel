# 4 SUPS — Cyber Security Portfolio (Next.js V2 Exact)

Ye approved demo ka exact design hai, asal Node/React/Next.js + Three.js + GSAP + Lenis mein.
Demo se 1 position, colour ya lafz ka farq nahi rakha gaya; upar real 3D falcon ring/disc,
Lenis smooth scroll aur GSAP ScrollTrigger add hai.

## Deploy steps (Roman English)
1. GitHub repo `projects-panel` kholo, purana sara code delete karo.
2. Is ZIP ko extract karo. Folder ke ANDAR ki saari cheezein upload karo
   (package.json open mein nazar aana chahiye, folders app/components/lib/public समेत).
   node_modules upload nahi karna.
3. Links: `lib/links.js` mein apne Webpage/Panel links paste karo.
4. Google verification: `app/layout.js` mein PASTE-GOOGLE-SITE-VERIFICATION-HERE
   ki jagah purani verification value paste karo.
5. Vercel Settings > Build and Deployment > Framework Preset = Next.js.
   Root Directory khaali, Build/Output override band. Save, phir Redeploy.
6. 2-3 minute mein projectspanel.vercel.app live.

Local chalana: `npm install` phir `npm run dev`.
