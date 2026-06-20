# 👑 The Grand Birthday Kingdom – A Cinematic 3D First Birthday Experience

Welcome to **The Grand Birthday Kingdom**—a world-class, premium, highly immersive, and cinematic 3D interactive celebration website built specifically to commemorate the first birthday of your nephew **KANNAYA**.

This is not a traditional website. It is designed to feel like an interactive Pixar-quality 3D movie combined with an elegant, luxurious AAA-game event dashboard. It incorporates cutting-edge 3D physics, real-time lighting shaders, interactive particle engines, and procedural sound design.

---

## 🌟 Key Visual Sectors (The 10-Step Journey)
1. **✨ The Magical Portal (Magical Intro):** A single candle lights itself on a dark screen. Clicking the flame releases an ambient space chord as the camera pans forward to reveal the majestic kingdom in deep orbit.
2. **🎈 Balloon Sky Kingdom:** Hundreds of colorful, interactive balloons drift in the clouds. Clicking them retrieves precious floating memories.
3. **🎁 Mystery Milestone Gift Boxes:** Five giant, beautifully wrapped floating gift boxes. Tapping them causes them to explode into an interactive storm of 3D confetti and reveal critical baby milestones.
4. **🍭 Sweet Candy Land:** A whimsical landscape featuring spiral lollipop forests, chocolate mountains, and an ice-cream river. 
5. **🌀 The Floating Monthly Timeline:** Twelve glowing islands arranged in a vertical 3D helix staircase. Spin the staircase and tap any platform to fly the camera into detailed month-by-month logs.
6. **🖼️ Glowing Family Wall:** Gold-framed floating family portraits with glowing neon aura backings. Click on Mom & Dad, Grandparents, or Aunt/Uncle to read sweet personal messages.
7. **🦋 Glowing Butterfly Wishes Garden:** A gorgeous meadow where every submitted birthday wish floats as a glowing butterfly. Release a new wish to launch a new butterfly into the garden in real-time.
8. **🎡 Continuous Birthday Carnival:** Live rotating 3D Ferris Wheel with vertical passenger pods and a rotating Carousel.
9. **🎂 Giant Celebration Cake Centerpiece:** A realistic, three-tiered frosted cake slowly rotating.
10. **🕯️ Make a Wish Ceremony & Grand Finale:** The ultimate ritual. Touch the candle flame to blow it out, triggering a **massive, synchronized fireworks explosion, confetti storm, and ribbon blast** celebrating:  
   **"Happy 1st Birthday KANNAYA • One Year of Love, Laughter, and Beautiful Memories."**

---

## 🛠️ High-Performance Architecture (Quality Modes)
The website is equipped with a real-time Performance HUD supporting three distinct modes:
* **Mobile Mode:** Optimized segment subdivisions, disabled post-processing bloom, and reduced particle counts to maintain a smooth **30 FPS minimum** on mobile devices.
* **Desktop Mode:** Full cinematic assets, medium subdivisions, active shadows, and ambient effects targetting **60 FPS minimum**.
* **Ultra Mode:** Maxed particle limits, advanced GLSL shaders, and high-fidelity post-processing for high-end gaming laptops or Smart TVs.

---

## 📁 Technical Folder Structure
```text
grand-birthday-kingdom/
├── src/
│   ├── app/
│   │   ├── globals.css         # Tailwind & typography fonts
│   │   ├── layout.tsx          # Page header, Open Graph, SEO tags
│   │   └── page.tsx            # Context-bound root content
│   ├── components/
│   │   ├── SceneContainer.tsx  # R3F 3D Canvas, Shaders, Raycasting, Camera flight
│   │   ├── OverlayUI.tsx       # Interactive 2D cinematic HUD and Modals
│   │   └── AdminDashboard.tsx  # Real-time state cockpit to manage details
│   ├── hooks/
│   │   └── useAudio.ts         # Multi-layer procedural synthesizer & play hooks
│   ├── lib/
│   │   ├── store.ts            # LocalStorage & React state syncing layer
│   │   └── supabase.ts         # Supabase client configurations and mock fallbacks
│   └── styles/
│       └── shaders.ts          # GLSL candle flame & volumetric glow source codes
├── package.json                # Dependencies configuration
├── tsconfig.json               # TypeScript compiler config
├── next.config.mjs             # Next.js bundler optimizations
└── postcss.config.js           # PostCSS Tailwind bindings
```

---

## 💻 Local Execution Guide (VS Code)

To run the project on your local computer, follow these simple steps:

### 1. Prerequisites
Ensure you have [Node.js (v18 or newer)](https://nodejs.org/) installed on your computer.

### 2. Extract and Open in VS Code
1. Unzip the downloaded file: `grand-birthday-kingdom.zip`.
2. Open VS Code, select **File > Open Folder**, and choose the extracted `grand-birthday-kingdom` directory.

### 3. Open Terminal & Install Dependencies
1. Open the VS Code integrated terminal (`Ctrl + ` ` ` or **Terminal > New Terminal**).
2. Run the following command to install the required node modules:
   ```bash
   npm install
   ```

### 4. Run the Development Server
Launch the development environment:
```bash
npm run dev
```
Once the compilation is complete, open your browser and go to:
👉 **`http://localhost:3000`**

To build the static optimized files for production locally, run:
```bash
npm run build
```

---

## ⚙️ Supabase Integration Guide (Optional)
This project is built with **automatic database failover defense**. If no Supabase connection keys are provided, it automatically falls back to secure `localStorage` caching so the guest wishes still save and load flawlessly on client devices!

To hook up your real **Supabase Database** to store wishes globally:
1. Create a free account at [Supabase](https://supabase.com/).
2. Create a database project and create a table named `wishes` with the following columns:
   * `id` (text, primary key)
   * `author` (text)
   * `message` (text)
   * `color` (text)
   * `createdAt` (timestampz)
   * `approved` (boolean)
3. Create a `.env.local` file in the root of your project directory:
   ```text
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_public_key
   ```
4. Restart your local server (`npm run dev`). The app will instantly switch to saving butterflies directly in your cloud database!

---

## 🚀 Deployment Instructions (Render.com)

You can easily deploy this Next.js project to [Render](https://render.com/) for free!

### Step 1: Push to GitHub
1. Create a new repository on your [GitHub](https://github.com/) account.
2. Initialize and push your project to your GitHub repository:
   ```bash
   git init
   git add .
   git commit -m "Initialize Grand Birthday Kingdom"
   git branch -M main
   git remote add origin YOUR_GITHUB_REPO_URL
   git push -u origin main
   ```

### Step 2: Configure on Render
1. Sign in to [Render](https://render.com/).
2. Click **New +** > **Web Service**.
3. Connect your GitHub account and select your repository: `grand-birthday-kingdom`.
4. Fill in the following build configurations:
   * **Name:** `grand-birthday-kingdom`
   * **Environment:** `Node`
   * **Region:** Choose the region closest to you
   * **Branch:** `main`
   * **Build Command:** `npm run build`
   * **Start Command:** `npm run start`
5. Click **Advanced** > **Add Environment Variables** (Optional, to link your cloud Supabase database):
   * Add `NEXT_PUBLIC_SUPABASE_URL` = `your_supabase_url`
   * Add `NEXT_PUBLIC_SUPABASE_ANON_KEY` = `your_supabase_anon_key`
6. Click **Deploy Web Service**!

Render will automatically pull your code, install dependencies, compile the 3D files, and launch your live cinematic celebration website on a premium secure URL!

---

*Made with magical love to celebrate Kannaya's first wonderful journey around the sun! 👑🎉🚀*
