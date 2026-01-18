# Main Page Redesign - Design Document

**Date:** 2026-01-17
**Topic:** Main Page Visual Overhaul (Neo-Pixel Anime Style)

## 1. Overview
Redesign the Trading Village main dashboard to adopt a "Neo-Pixel / Anime Modern" aesthetic, inspired by Naruto (Konoha) but with a high-fidelity, modern UI twist. The goal is to make the application feel like a living, breathing world rather than just a trading tool.

## 2. Visual Style ("The Vibe")
*   **Aesthetic:** **Neo-Pixel / Anime Modern**. High-quality pixel art background combined with sleek, modern UI elements.
*   **Theme:** **"Hidden Village"**. Rustic wooden architecture meets high-tech ninja tools.
*   **Palette (Night Mission)**:
    *   **Background**: Midnight Blue (`#0f172a`) & Deep Purple - dark mode base.
    *   **Primary**: Chakra Blue (neon cyan/blue) for main interactions.
    *   **Accents**: Fox Orange (alerts/actions), Healing Green (profit/success).
    *   **Borders**: Subtle gradients imitating chakra flow.

## 3. Layout & Architecture (Hybrid HUD)
*   **Background (Immersive)**:
    *   A full-screen, responsive pixel art scene of the village.
    *   Animated elements (clouds moving, leaves falling, subtle swaying).
    *   Acts as the "desktop" or "world" layer.
*   **Top HUD (Status Bar)**:
    *   Fixed top bar styled like a modern ninja headband plate or holographic projector.
    *   **Left**: Trader Rank (Genin/Chunin) + Avatar.
    *   **Center**: Progress bars for "Chakra" (Buying Power) and "Ryo" (Total Balance).
    *   **Right**: System stats (Ping, Server Time).
*   **Sidebar (Ninja Tool Belt)**:
    *   Compact vertical navigation on the left.
    *   **Icons**: Kunai (Trades), Scroll (History), Village Symbol (Home), Shuriken (Settings).
    *   **Interaction**: Hovering creates a "chakra glow" effect.
*   **Main Content Area (Digital Scroll)**:
    *   Central container for the active page (Dashboard, Trades, etc.).
    *   **Style**: Dark Glassmorphism. High blur (`backdrop-filter: blur(12px)`), semi-transparent dark background, subtle noise texture.
    *   Ensures readability while keeping the village visible in the background.

## 4. Typography
*   **Headings**: Modern Pixel font (e.g., 'VT323' or 'Press Start 2P' but lightweight/clean).
*   **Body/Data**: Clean Sans-serif (Inter or Roboto) for legibility of financial data.

## 5. Interactions & Animations ("Jutsu UI")
*   **Loading**: Kunai spinning or hand-seal animation sequence.
*   **Hover Effects**: Cards levitate (`transform: translateY(-4px)`) and border glow intensifies.
*   **Page Transitions**: "Body Flicker" (Shunshin) effect - content dissipates into pixels/smoke or slides fast with a blur trail.

## 6. Implementation Strategy
*   **Tech Stack**: React + Tailwind CSS (major usage for glassmorphism and layout).
*   **Assets**: Need to generate or source high-quality pixel art backgrounds.
*   **Components**:
    *   `Layout`: Wraps the app with Background, HUD, and Sidebar.
    *   `GlassPanel`: Reusable container for content.
    *   `ChakraBar`: Custom progress bar component.
    *   `NinjaIcon`: Custom icon set.

## 7. Next Steps
*   Setup the file structure for the new layout.
*   Implement the global background and "Glass" utility classes in Tailwind.
*   Build the HUD and Sidebar shell.
