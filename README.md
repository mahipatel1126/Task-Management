# Student Portfolio React Application

This is a modern, responsive, multi-page portfolio application built using **React 18+**, **React Router**, and **Vite**.

## Practicals Directory

### 🚀 Practical 1 & 2: Routing, Layout, and State Management
- Integrated React Router (with navbar, homepage, about page, project page, contact, and 404 page).
- Configured light/dark theme toggle, persisted in local storage.
- Custom state management features for interaction.

### 🌐 Practical 3: API Integration and Data Rendering
- **Objective:** Consume a public REST API using React.
- **API Used:** GitHub REST API: `https://api.github.com/users/<username>/repos` (configured for profile: `mahipatel1126`).
- **Hooks Employed:** `useState`, `useEffect`.
- **Features Implemented:**
  - **Dynamic API Fetch:** Asynchronous `fetch()` flow using `try-catch-finally` to ensure no browser crashes.
  - **Loading State:** Centered `<Spinner />` animation displayed while fetching.
  - **Error Handling:** `<ErrorMessage />` displaying standard network errors, user profile 404 problems, rate limits (403), with a dedicated **Retry Button** to trigger requests dynamically without page refreshes.
  - **Instantly Filterable Search:** Memory-filtered `<SearchBar />` matching repository names case-insensitively dynamically.
  - **Repository Cards:** Reusable container rendering repositories details:
    - Name and Visibility badge (Public/Private)
    - Code source description (falls back to "No description available.")
    - Star count (⭐) & Fork count (🍴)
    - Language badge indicator with matching brand color dot
    - Formatted modification date
    - Tab-secure redirect link (`target="_blank" rel="noopener noreferrer"`)
  - **Responsive Design:** Modular grids adapting from desktop monitors to mobile displays with custom transition hover enhancements.

---

## Getting Started

1. **Install Dependencies:**
   ```bash
   npm install
   ```

2. **Run Locally in Development Mode:**
   ```bash
   npm run dev
   ```

3. **Build Profile for Production:**
   ```bash
   npm run build
   ```
