# CLAUDE.md - Project Guide

This document provides instructions and guidelines for working on this project. Please adhere to these rules to ensure consistency, quality, security, and maintainability.

## 1. Project Overview & Goal

The primary goal is to build a modern, responsive, and fast-loading. The page should be visually appealing and clearly communicate our value proposition. The project will be built using a modern frontend stack.

## 2. Technology Stack

-   **Framework:** React
-   **Build Tool / Dev Server:** Vite.js
-   **Language:** TypeScript
-   **Styling:** Tailwind CSS with SCSS for global variables.
-   **Icons:** Heroicons
-   **State Management:** Use React's built-in hooks (`useState`, `useContext`). Do not add external state management libraries.

---

## 3. Styling and Theme Guidelines

This is a critical section. All styling must conform to the rules below.

### Use Provided Theme Variables

Always use the project's theme variables for styling to ensure a consistent look and feel. The theme is managed via CSS custom properties defined in a global stylesheet and consumed by Tailwind.

### Icons

**Only use icons from the [Heroicons](https://heroicons.com/) library.** When adding an icon, import it as a React component.

### Color Usage

-   **NEVER** hardcode colors like `bg-white`, `text-black`, or `dark:bg-gray-900`.
-   Use CSS variable syntax with Tailwind for all theme-aware colors: `className="bg-[var(--bg-primary)]"`.
-   Use the specific brand color utilities for branded elements like logos, primary calls-to-action, and highlights: `className="text-brand-accent"`.
-   Always ensure your components work correctly in both light and dark modes.

### Available Theme Variables

#### Brand & Accent Colors (For specific brand elements)

-   `bg-brand-accent` - Primary brand/accent color
-   `bg-brand-accent-light` - Lighter shade for hover/interactive states
-   `bg-brand-accent-dark` - Darker shade for active/pressed states

#### Theme-Aware Variables (For general UI)

-   `bg-[var(--bg-primary)]` - Primary background of the page
-   `bg-[var(--bg-secondary)]` - Secondary background
-   `bg-[var(--surface)]` - For cards, modals, and other "surface" elements
-   `border-[var(--border)]` - Borders and dividers
-   `text-[var(--text-primary)]` - Primary text
-   `text-[var(--text-secondary)]` - Secondary/muted text
-   `text-[var(--text-disabled)]` - Disabled text

#### Status Indicators

-   `bg-status-active` - Active/Success state
-   `bg-status-processing` - Processing/Warning state
-   `bg-status-idle` - Idle/Standby state
-   `bg-status-error` - Error state

#### Interactive Elements

-   Use `bg-brand-accent hover:bg-brand-accent-dark text-white` for primary buttons.
-   Use `bg-[var(--button-secondary)] text-[var(--text-primary)] border border-[var(--border)]` for secondary buttons.
-   Use `text-brand-accent hover:underline` for standalone links.

### Theme Switching

When implementing a theme toggle button, use the following pattern:

```tsx
const toggleTheme = () => {
  document.documentElement.classList.toggle('dark');
};
```

### Example Usage

✅ **Correct**

```tsx
// This component correctly uses typed props and theme variables.

import React from 'react';

interface CallToActionCardProps {
  title: string;
  children: React.ReactNode;
}

const CallToActionCard: React.FC<CallToActionCardProps> = ({ title, children }) => {
  return (
    <div className="p-4 bg-[var(--surface)] border border-[var(--border)] rounded-lg">
      <h1 className="text-2xl font-bold text-brand-accent">{title}</h1>
      <p className="mt-2 text-[var(--text-secondary)]">{children}</p>
      <button className="mt-4 px-4 py-2 rounded-md bg-brand-accent text-white font-semibold hover:bg-brand-accent-dark">
        Click me
      </button>
    </div>
  );
};
```

❌ **Incorrect**

```tsx
// This component is incorrect because it uses hardcoded colors and lacks prop types.
const BadCard = (props: any) => { // Using 'any' is forbidden
  return (
    <div className="p-4 bg-gray-100 dark:bg-gray-800">
      <h1 className="text-2xl font-bold text-purple-500">{props.title}</h1>
      {/* ... */}
    </div>
  );
};
```

---

## 4. Component Architecture

-   **File Structure:** Place all reusable components in `src/components/ui` (generic elements) or `src/components/landing` (specific page sections). All component files must have a `.tsx` extension.
-   **Reusability & Composition:** Build small, single-purpose components. Favor composition over creating large, monolithic components.

### Typing with TypeScript

Strict typing is mandatory. Adhere to the following rules:

1.  **Type All Props:** All component props must be explicitly typed using an `interface` or `type` alias. Use the `ComponentNameProps` naming convention (e.g., `CallToActionCardProps`).
2.  **No `any`:** The use of `any` is strictly forbidden. If a type is truly unknown, use the `unknown` type and perform the necessary type-checking before using the value [redux.js.org](https://redux.js.org/usage/usage-with-typescript).
3.  **Use React's Types:** Utilize built-in types for hooks and events (e.g., `useState<string>()`, `React.MouseEvent`, `React.ChangeEvent<HTMLInputElement>`).
4.  **Function Components:** Define components using `React.FC<PropsType>` or `(props: PropsType) => JSX.Element` to ensure proper typing of `children` and other React properties [react.dev](https://react.dev/learn/typescript).

---

## 5. Security-First Approach

For maximum security, especially when handling secrets, follow these principles.

### Trust Boundaries

A trust boundary is the line between code you control (a backend API) and code you don't (the Vite frontend running in the user's browser).

1.  **Consider the frontend a potentially untrusted environment.**
    -   NEVER expose server-side secrets or API keys to the client. Environment variables must be prefixed with `VITE_` to be exposed on the client. **Only use this prefix for non-sensitive, public values.** Keep all secrets on a secure backend server.

2.  **Validate all data crossing the boundary between frontend and backend.**
    -   When the frontend sends data to a backend API (e.g., from a contact form), always re-validate and sanitize that data *on the backend service*.
    -   Do not trust client-side validation alone. Use a library like `zod` for validation within your backend API endpoints.

3.  **Implement proper error handling without leaking sensitive information.**
    -   When an API call from the frontend fails, the backend should return a generic error message (e.g., `"An unexpected error occurred."`).
    -   The backend should log the detailed, specific error. Never send raw error objects or stack traces back to the frontend client.

---

## 6. Content & SEO

-   **Semantic HTML:** Use proper HTML5 tags (`<header>`, `<main>`, `<section>`, `<footer>`, `<nav>`).
-   **Accessibility:** All images (`<img>`) must have a descriptive `alt` attribute. Interactive elements must have clear, accessible names.
-   **Metadata:** To manage the document `<head>` for SEO and social sharing (e.g., `<title>`, `<meta name="description">`), use the `react-helmet-async` library. Wrap the application in `<HelmetProvider>`.