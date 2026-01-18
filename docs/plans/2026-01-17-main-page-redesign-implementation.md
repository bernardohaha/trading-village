# Main Page Redesign Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Implement the "Neo-Pixel / Anime Modern" redesign for the Trading Village main page, featuring a hybrid HUD layout and immersive pixel art background.

**Architecture:**
- **Layout:** `AppLayout` component wrapping the app, managing the global background, Sidebar, and Top HUD.
- **Styling:** Tailwind CSS with custom config for the "Night Mission" palette and glassmorphism utilities.
- **Routing:** Existing `react-router-dom` setup, but pages will be rendered inside the new layout container.

**Tech Stack:** React, Tailwind CSS, Lucide React (icons).

---

### Task 1: Setup & Assets

**Files:**
- Create: `frontend/src/assets/village-bg.png` (will use a placeholder initially or generated asset)
- Modify: `frontend/tailwind.config.js`
- Modify: `frontend/src/index.css`

**Step 1: Save Background Asset**
*Action:* Save the generated concept image (or a clean version) to `frontend/src/assets/village-bg.png`.

**Step 2: Update Tailwind Config**
*Action:* Add custom colors and fonts to `tailwind.config.js`.
```javascript
// Add to theme.extend.colors:
midnight: '#0f172a',
chakra: {
  blue: '#00f0ff', // adjust hex
  glow: 'rgba(0, 240, 255, 0.6)'
},
fox: {
  orange: '#ff6b00'
},
healing: {
    green: '#00ff9d'
}
```

**Step 3: Add Global Styles**
*Action:* Update `index.css` to import any needed fonts (e.g. Google Fonts) and set the global background styles.

**Step 4: Verify Setup**
*Action:* Run the app and check if custom colors are available in devtools.

### Task 2: Layout Components (The Shell)

**Files:**
- Create: `frontend/src/components/layout/AppLayout.tsx`
- Create: `frontend/src/components/layout/Sidebar.tsx`
- Create: `frontend/src/components/layout/TopHUD.tsx`
- Modify: `frontend/src/App.tsx`

**Step 1: Build Sidebar**
*Action:* Create `Sidebar.tsx`.
- Vertical flex container, fixed left.
- Icons: Lucide `Home`, `Scroll`, `Gamepad2` (Trades), `Settings`.
- Hover style: `hover:shadow-[0_0_15px_theme('colors.chakra.glow')]`.

**Step 2: Build Top HUD**
*Action:* Create `TopHUD.tsx`.
- Horizontal flex container, fixed top.
- Left: Avatar + Rank (Text "Genin").
- Center: Progress bars (dummy data for Chakra/Ryo).
- Right: Ping/Time.

**Step 3: Build AppLayout**
*Action:* Create `AppLayout.tsx`.
- Wrapper that positions Sidebar (left), TopHUD (top), and `children` (main content).
- Applies the full-screen pixel art background `bg-[url('/assets/village-bg.png')]`.
- `main` area needs overflow-hidden.

**Step 4: Integrate Layout**
*Action:* Update `App.tsx` to wrap routes with `<AppLayout>`.

**Step 5: Verify Layout**
*Action:* Check existing Dashboard rendering inside the new shell.

### Task 3: Glassmorphism UI Kit

**Files:**
- Create: `frontend/src/components/ui/GlassPanel.tsx`
- Create: `frontend/src/components/ui/ChakraBar.tsx`
- Modify: `frontend/src/components/Dashboard.tsx`

**Step 1: Create GlassPanel**
*Action:* Component that accepts `children` and `className`.
- Styles: `bg-midnight/70 backdrop-blur-md border border-white/10 rounded-xl`.

**Step 2: Create ChakraBar**
*Action:* Reusable progress bar component with "neon" glow.

**Step 3: Update Dashboard**
*Action:* Refactor `Dashboard.tsx` to use `GlassPanel` instead of default divs.

**Step 4: Verify UI**
*Action:* Ensure Dashboard cards look like glass floating over the village.

### Task 4: Fine-tuning & Polish

**Files:**
- Modify: `frontend/src/components/layout/Sidebar.tsx`
- Modify: `frontend/src/index.css`

**Step 1: Add Hover Animations**
*Action:* Add `transition-all duration-300 hover:-translate-y-1` to interactable elements.

**Step 2: Adjust Typography**
*Action:* Apply the pixel font to Headers (`h1`, `h2`) and Sidebar tooltips.

**Step 3: Final Verification**
*Action:* Walkthrough of the main page.

---

**Execution Plan Options:**
1. **Subagent-Driven:** I execute task-by-task in this session.
2. **Parallel Session:** You open a new window for execution.
