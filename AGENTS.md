# AGENTS.md

## 1. Project Overview

- Build a modern admin dashboard using React 19 and TypeScript.
- Use functional components and React Hooks.
- Follow a feature-based architecture.
- Prioritize maintainability, scalability, reusability, and performance.
- Prefer existing project patterns over introducing new abstractions.

## 2. Tech Stack

- React 19
- TypeScript
- Vite
- Tailwind CSS 4
- shadcn/ui
- React Hook Form
- Zod
- @hookform/resolvers
- TanStack Query
- TanStack Table
- Zustand
- React Router
- Axios

Do not introduce additional dependencies without justification.
Check package.json before installing any library.

## 3. Architecture

Use feature-based architecture.
Organize code by business domain rather than technical type alone.

## 6. Styling & UI

- Use Tailwind CSS 4 for styling.
- Use shadcn/ui as the primary component foundation.
- Use CSS variables and design tokens for consistent theming.
- Prefer composition over duplicating UI components.
- Ensure responsive design.
- Follow accessibility best practices.
- Do not overwrite shadcn/ui components without a clear reason.
- Avoid inline styles unless necessary.

## 7. Form Handling & Validation

- Use React Hook Form for form state management.
- Use Zod for schema validation.
- Use @hookform/resolvers/zod to integrate Zod with React Hook Form.
- Define reusable validation schemas when appropriate.
- Infer form types using z.infer.
- Use Form components from shadcn/ui where appropriate.
- Handle loading, validation errors and submission states.
- Avoid duplicating validation logic.

## 8. API & Server State

- Use Axios for HTTP requests.
- Keep API instances and interceptors in lib or services.
- Separate API functions from React components.
- Use TanStack Query for server state management.
- Use query keys consistently.
- Define reusable query key factories.
- Use mutations for create, update and delete operations.
- Handle loading, error and empty states.
- Implement cache invalidation after successful mutations.
- Avoid fetching the same data unnecessarily.
- Do not use Zustand for data already managed by TanStack Query.

## 9. State Management

- Use Zustand for global client state.
- Use React useState for local component state.
- Use Context only when it provides a clear benefit.
- Keep stores small and separated by domain.
- Avoid putting server state into Zustand.
- Do not create global state unnecessarily.

## 10. Data Tables

- Use TanStack Table for complex data tables.
- Extract column definitions into separate files when appropriate.
- Support sorting, filtering and pagination.
- Use server-side pagination and filtering for large datasets.
- Keep table state management predictable.
- Use shadcn/ui Table components for rendering.

## 14. Development Workflow

Before implementing a feature:

1. Analyze the existing codebase.
2. Understand related components and business logic.
3. Reuse existing utilities and patterns.
4. Propose a plan for complex changes.
5. Avoid modifying unrelated files.

After implementing:

1. Run TypeScript checks.
2. Run ESLint.
3. Run relevant tests.
4. Fix introduced errors.
5. Summarize modified files and important decisions.

## 15. Important Rules

- Never modify project dependencies without a clear reason.
- Never remove existing functionality without explicit approval.
- Never invent API endpoints or backend response structures.
- Never duplicate existing components or utilities.
- Do not refactor unrelated code during feature implementation.
- Ask for clarification when business requirements are ambiguous.
- Prioritize simple, readable and maintainable solutions.
