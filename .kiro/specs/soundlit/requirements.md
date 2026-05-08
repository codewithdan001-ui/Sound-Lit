# Requirements Document

## Introduction

Soundlit is a fullstack music streaming web application built with Next.js (App Router) on the frontend and Node.js/Express on the backend, using MongoDB for data persistence and Cloudinary for media storage. This initial phase establishes the authentication system and UI foundation — including user registration, login, logout, JWT-based session management, and a premium dark-themed interface with responsive layout. Two roles are supported: `user` (listener) and `artist` (content creator).

> **Implementation Note:** The entire codebase uses **JavaScript only** (`.js` and `.jsx` files). TypeScript (`.ts`, `.tsx`) is explicitly excluded. Code must be beginner-friendly with clear comments explaining components, API routes, and data flow. Avoid complex patterns — prefer `useState` and `useEffect` for state management. The goal is a codebase that is easy to read, modify, and understand for developers familiar with HTML/CSS/JS.

---

## Glossary

- **Soundlit**: The music streaming web application being built.
- **Auth_Service**: The backend Express service responsible for authentication logic (signup, login, token issuance).
- **JWT_Middleware**: The Express middleware that validates JWT tokens on protected routes.
- **User**: A registered account with role `user` or `artist`.
- **Artist**: A registered account with role `artist`, permitted to upload and manage music content.
- **Token**: A JSON Web Token (JWT) issued upon successful authentication, used to authorize subsequent requests.
- **Password_Hasher**: The bcrypt-based module responsible for hashing and comparing passwords.
- **UI**: The Next.js frontend user interface.
- **Skeleton_Loader**: A placeholder UI component displayed while content is being fetched.
- **Glassmorphism_Card**: A UI card component styled with a frosted-glass visual effect (backdrop blur, semi-transparent background).
- **Sidebar_Nav**: The desktop navigation component rendered as a fixed left sidebar.
- **Bottom_Nav**: The mobile navigation component rendered as a fixed bottom bar.
- **Form_Validator**: The frontend module responsible for validating user input in forms before submission.
- **Auth_Cookie**: The httpOnly, secure, sameSite=strict cookie used to store the JWT Token on the client.
- **API_Response**: The standardized JSON response envelope returned by all backend endpoints.
- **Query_Client**: The TanStack React Query client instance that manages server-state caching, loading, and error states on the frontend.
- **Theme_Config**: The central configuration file defining the Soundlit design system's color palette, spacing scale, and typography scale.
- **Logger**: The structured backend logging module responsible for recording errors and authentication events.
- **Backend_Layer**: One of the four architectural layers of the Express backend: routes, controllers, services, or middleware.

---

## Requirements

### Requirement 1: User Registration

**User Story:** As a visitor, I want to create an account with a name, email, password, and role, so that I can access Soundlit as a listener or artist.

#### Acceptance Criteria

1. WHEN a visitor submits the signup form with a valid name, email, password, and role, THE Auth_Service SHALL create a new User record in MongoDB with the provided fields and a `createdAt` timestamp.
2. WHEN a visitor submits the signup form, THE Password_Hasher SHALL hash the password using bcrypt before storing it in the database.
3. IF a visitor submits the signup form with an email that already exists in the database, THEN THE Auth_Service SHALL return a 409 Conflict response with a descriptive error message.
4. IF a visitor submits the signup form with a missing required field (name, email, password, or role), THEN THE Auth_Service SHALL return a 400 Bad Request response with a field-level error message.
5. IF a visitor submits the signup form with an email that does not conform to a valid email format, THEN THE Auth_Service SHALL return a 400 Bad Request response indicating the email is invalid.
6. IF a visitor submits the signup form with a password shorter than 8 characters, THEN THE Auth_Service SHALL return a 400 Bad Request response indicating the minimum password length.
7. WHEN a User is successfully created, THE Auth_Service SHALL return a 201 Created response containing a signed JWT Token and the user's public profile (name, email, role).
8. THE Auth_Service SHALL only accept role values of `user` or `artist`; IF any other value is submitted, THEN THE Auth_Service SHALL return a 400 Bad Request response.

---

### Requirement 2: User Login

**User Story:** As a registered user, I want to log in with my email and password, so that I can access my account and use Soundlit features.

#### Acceptance Criteria

1. WHEN a registered User submits the login form with a correct email and password, THE Auth_Service SHALL return a 200 OK response containing a signed JWT Token and the user's public profile (name, email, role).
2. IF a User submits the login form with an email that does not exist in the database, THEN THE Auth_Service SHALL return a 401 Unauthorized response with a generic "Invalid credentials" message.
3. IF a User submits the login form with an incorrect password, THEN THE Auth_Service SHALL return a 401 Unauthorized response with a generic "Invalid credentials" message.
4. THE Password_Hasher SHALL compare the submitted password against the stored bcrypt hash to determine validity.
5. IF a User submits the login form with a missing email or password field, THEN THE Auth_Service SHALL return a 400 Bad Request response with a field-level error message.
6. THE Auth_Service SHALL NOT reveal whether the email or the password was the incorrect field in a failed login attempt, to prevent user enumeration.

---

### Requirement 3: JWT Token Generation and Validation

**User Story:** As a developer, I want all protected API routes to require a valid JWT token, so that only authenticated users can access secured resources.

#### Acceptance Criteria

1. WHEN THE Auth_Service issues a Token, THE Auth_Service SHALL sign it with a secret key stored in an environment variable and set an expiry of 7 days.
2. WHEN THE Auth_Service issues a Token, THE Auth_Service SHALL set the Token as an Auth_Cookie with the `httpOnly`, `secure`, and `sameSite=strict` attributes.
3. WHEN a request is made to a protected route, THE JWT_Middleware SHALL extract the Token from the Auth_Cookie sent with the request.
4. WHEN THE JWT_Middleware receives a valid, non-expired Token, THE JWT_Middleware SHALL attach the decoded user payload (id, email, role) to the request context and pass the request to the next handler.
5. IF THE JWT_Middleware receives a request with a missing or invalid Auth_Cookie, THEN THE JWT_Middleware SHALL return a 401 Unauthorized response.
6. IF THE JWT_Middleware receives an expired Token, THEN THE JWT_Middleware SHALL return a 401 Unauthorized response with a message indicating the token has expired.
7. IF THE JWT_Middleware receives a Token with an invalid signature, THEN THE JWT_Middleware SHALL return a 401 Unauthorized response.
8. THE Auth_Service SHALL NOT store tokens in the database; token validation SHALL be stateless.

---

### Requirement 4: User Logout

**User Story:** As an authenticated user, I want to log out of Soundlit, so that my session is ended and my account is secured.

#### Acceptance Criteria

1. WHEN an authenticated User triggers logout, THE Auth_Service SHALL clear the Auth_Cookie by setting it to an expired value with the same `httpOnly`, `secure`, and `sameSite=strict` attributes.
2. WHEN an authenticated User triggers logout, THE UI SHALL redirect the User to the home page.
3. WHILE a User is logged out, THE UI SHALL display the unauthenticated navigation state (login and signup links visible, user-specific controls hidden).

---

### Requirement 5: Role-Based Access Control

**User Story:** As a system administrator, I want API routes to enforce role-based access, so that only users with the appropriate role can perform privileged actions.

#### Acceptance Criteria

1. THE JWT_Middleware SHALL expose the authenticated User's role from the decoded Token payload to downstream route handlers.
2. WHEN a User with role `user` attempts to access an `artist`-only route, THE Auth_Service SHALL return a 403 Forbidden response.
3. WHEN a User with role `artist` accesses an artist-only route with a valid Token, THE Auth_Service SHALL allow the request to proceed.

---

### Requirement 6: User Data Schema

**User Story:** As a developer, I want a well-defined User schema in MongoDB, so that user data is stored consistently and securely.

#### Acceptance Criteria

1. THE Auth_Service SHALL store each User record with the following fields: `name` (string, required), `email` (string, required, unique), `password` (string, required, hashed), `role` (enum: `user` | `artist`, required), `createdAt` (date, auto-generated).
2. THE Auth_Service SHALL enforce a unique index on the `email` field at the database level.
3. THE Auth_Service SHALL NEVER return the `password` field in any API response.

---

### Requirement 7: Home Page

**User Story:** As a visitor, I want to see a compelling home page when I open Soundlit, so that I understand what the app offers and can navigate to sign up or log in.

#### Acceptance Criteria

1. THE UI SHALL render a home page at the `/` route that is accessible to both authenticated and unauthenticated visitors.
2. WHEN an unauthenticated visitor views the home page, THE UI SHALL display prominent calls-to-action linking to the signup and login pages.
3. WHEN an authenticated User views the home page, THE UI SHALL display a personalized greeting using the User's name.
4. THE UI SHALL render the home page with a dark near-black background, gradient accent elements, and Glassmorphism_Card components consistent with the Soundlit design system.

---

### Requirement 8: Login Page

**User Story:** As a registered user, I want a dedicated login page with a styled form, so that I can authenticate and access my account.

#### Acceptance Criteria

1. THE UI SHALL render a login page at the `/login` route.
2. THE UI SHALL display a login form with fields for email and password, a submit button, and a link to the signup page.
3. WHEN a User submits the login form, THE Form_Validator SHALL validate that the email field is non-empty and conforms to a valid email format, and that the password field is non-empty, before sending the request to the Auth_Service.
4. IF THE Form_Validator detects invalid input, THEN THE UI SHALL display inline field-level error messages without submitting the form.
5. WHILE the login request is in-flight, THE UI SHALL display a loading state on the submit button and disable further submission.
6. IF the Auth_Service returns an error response, THEN THE UI SHALL display the error message to the User without clearing the email field.
7. WHEN login is successful, THE Auth_Service SHALL set the Auth_Cookie containing the JWT Token, and THE UI SHALL redirect the User to the home page.
8. WHILE a User is already authenticated, THE UI SHALL redirect the User away from the `/login` route to the home page.

---

### Requirement 9: Signup Page

**User Story:** As a new visitor, I want a dedicated signup page with a styled form, so that I can create a Soundlit account.

#### Acceptance Criteria

1. THE UI SHALL render a signup page at the `/signup` route.
2. THE UI SHALL display a signup form with fields for name, email, password, role selection (user or artist), a submit button, and a link to the login page.
3. WHEN a visitor submits the signup form, THE Form_Validator SHALL validate that all fields are non-empty, the email conforms to a valid email format, and the password is at least 8 characters, before sending the request to the Auth_Service.
4. IF THE Form_Validator detects invalid input, THEN THE UI SHALL display inline field-level error messages without submitting the form.
5. WHILE the signup request is in-flight, THE UI SHALL display a loading state on the submit button and disable further submission.
6. IF the Auth_Service returns an error response, THEN THE UI SHALL display the error message to the User without clearing the name or email fields.
7. WHEN signup is successful, THE Auth_Service SHALL set the Auth_Cookie containing the JWT Token, and THE UI SHALL redirect the User to the home page.
8. WHILE a User is already authenticated, THE UI SHALL redirect the User away from the `/signup` route to the home page.

---

### Requirement 10: Responsive Navigation Layout

**User Story:** As a user on any device, I want a navigation layout that adapts to my screen size, so that I can easily navigate Soundlit on desktop and mobile.

#### Acceptance Criteria

1. WHILE the viewport width is 768px or greater, THE UI SHALL render the Sidebar_Nav as a fixed left-side navigation panel.
2. WHILE the viewport width is less than 768px, THE UI SHALL render the Bottom_Nav as a fixed bottom navigation bar.
3. THE UI SHALL NOT render both the Sidebar_Nav and the Bottom_Nav simultaneously.
4. THE Sidebar_Nav SHALL display navigation links for: Home, Login (unauthenticated), Signup (unauthenticated), and user-specific controls (authenticated).
5. THE Bottom_Nav SHALL display the same navigation links as the Sidebar_Nav, adapted for touch-friendly icon-based interaction.

---

### Requirement 11: Design System and UI Components

**User Story:** As a user, I want a premium, consistent visual experience across all pages, so that Soundlit feels polished and professional.

#### Acceptance Criteria

1. THE UI SHALL apply a dark near-black background color (approximately `#0a0a0a` to `#111111`) as the base background across all pages.
2. THE UI SHALL use the Inter font family for all text, loaded via Next.js font optimization.
3. THE UI SHALL apply a clear typographic hierarchy with distinct styles for headings (H1–H3), body text, labels, and captions.
4. THE UI SHALL render interactive cards using the Glassmorphism_Card style: semi-transparent background, backdrop blur of at least 8px, and a subtle border.
5. THE UI SHALL apply border-radius values between 12px and 20px on all card, button, and input components.
6. THE UI SHALL include subtle gradient accents (e.g., purple-to-pink or blue-to-cyan) on primary interactive elements and decorative highlights.
7. THE UI SHALL apply smooth CSS transitions (150ms–300ms ease) on all hover and focus state changes for interactive elements.
8. THE UI SHALL display Skeleton_Loader components in place of content while asynchronous data is being fetched.
9. THE UI SHALL implement page transition animations when navigating between routes.
10. THE UI SHALL use a consistent grid spacing system based on multiples of 4px or 8px for all layout spacing.

---

### Requirement 12: Reusable UI Components

**User Story:** As a developer, I want a library of reusable UI components, so that the codebase is modular and the design is consistent across all pages.

#### Acceptance Criteria

1. THE UI SHALL provide a reusable Button component that accepts variants (primary, secondary, ghost), a loading state, and a disabled state.
2. THE UI SHALL provide a reusable Input component that accepts a label, placeholder, error message, and input type (text, email, password).
3. THE UI SHALL provide a reusable Glassmorphism_Card component that wraps arbitrary content in the glassmorphism visual style.
4. THE UI SHALL provide a reusable Skeleton_Loader component that renders animated placeholder shapes matching the dimensions of the content being loaded.
5. WHEN the Button component is in a loading state, THE UI SHALL display a spinner and disable the button to prevent duplicate submissions.
6. WHEN the Input component has an associated error message, THE UI SHALL display the error message below the input field with a distinct error color.

---

### Requirement 13: Mobile-First Responsiveness

**User Story:** As a mobile user, I want every page to display correctly on my device, so that I can use Soundlit comfortably on any screen size.

#### Acceptance Criteria

1. THE UI SHALL be designed mobile-first, with base styles targeting small screens and progressive enhancements applied via CSS breakpoints for larger screens.
2. THE UI SHALL render all pages without horizontal scrolling on viewport widths from 320px to 2560px.
3. THE UI SHALL scale font sizes, spacing, and component dimensions proportionally across all supported viewport widths.
4. THE UI SHALL ensure all interactive elements (buttons, inputs, links) have a minimum touch target size of 44px × 44px on mobile viewports.

---

### Requirement 14: Security and Error Handling

**User Story:** As a developer, I want the application to handle errors gracefully and follow security best practices, so that the system is robust and user data is protected.

#### Acceptance Criteria

1. THE Auth_Service SHALL store the JWT secret key and MongoDB connection string exclusively in environment variables and SHALL NOT hardcode them in source code.
2. THE Auth_Service SHALL apply rate limiting to the `/auth/signup` and `/auth/login` endpoints to mitigate brute-force attacks.
3. IF an unhandled error occurs in the Auth_Service, THEN THE Auth_Service SHALL return a 500 Internal Server Error response with a generic message and SHALL log the full error details server-side.
4. THE UI SHALL display user-friendly error messages for all API error responses and SHALL NOT expose raw stack traces or internal error details to the User.
5. THE Auth_Service SHALL set appropriate CORS headers to restrict API access to the configured frontend origin.

---

### Requirement 15: Backend Directory Structure and Separation of Concerns

**User Story:** As a developer, I want the Express backend to follow a consistent layered architecture, so that the codebase is maintainable, testable, and easy to navigate.

#### Acceptance Criteria

1. THE Auth_Service SHALL organize all backend source code into the following top-level directories: `routes/`, `controllers/`, `services/`, `middleware/`, and `models/`.
2. THE `routes/` directory SHALL contain only Express router definitions that map HTTP methods and paths to controller functions; it SHALL NOT contain business logic or database queries.
3. THE `controllers/` directory SHALL contain only request-handling functions that parse incoming requests, invoke service functions, and return API responses; controllers SHALL NOT contain direct database queries.
4. THE `services/` directory SHALL contain only business logic functions that interact with models and return plain data objects; services SHALL NOT reference Express request or response objects.
5. THE `middleware/` directory SHALL contain only Express middleware functions, including JWT_Middleware, error handlers, and rate limiters.
6. THE `models/` directory SHALL contain only Mongoose schema and model definitions.
7. WHEN a new feature is added to the backend, THE Auth_Service SHALL place each new file in the directory that matches its architectural role as defined in criteria 2–6.

---

### Requirement 16: Standardized API Response Format

**User Story:** As a developer, I want all API endpoints to return a consistent response envelope, so that the frontend can handle responses predictably without per-endpoint parsing logic.

#### Acceptance Criteria

1. THE Auth_Service SHALL return all API responses as JSON objects conforming to the following structure: `{ "success": boolean, "message": string, "data": object | null, "error": string | null }`.
2. WHEN an API request succeeds, THE Auth_Service SHALL set `success` to `true`, populate `message` with a human-readable description of the outcome, populate `data` with the response payload, and set `error` to `null`.
3. WHEN an API request fails, THE Auth_Service SHALL set `success` to `false`, populate `message` with a human-readable description of the failure, set `data` to `null`, and populate `error` with a machine-readable error identifier or description.
4. THE Auth_Service SHALL apply the standardized API_Response format to every endpoint, including authentication, health-check, and error responses.
5. IF an unhandled exception occurs, THEN THE Auth_Service SHALL return a 500 response conforming to the API_Response structure with `success` set to `false` and a generic error message.

---

### Requirement 17: Frontend API State Management with React Query

**User Story:** As a developer, I want the frontend to use TanStack React Query for all server-state management, so that caching, loading states, and error states are handled consistently across the application.

#### Acceptance Criteria

1. THE UI SHALL initialize a single Query_Client instance at the application root and provide it to all components via the React Query `QueryClientProvider`.
2. WHEN a component fetches data from the Auth_Service, THE UI SHALL use a React Query `useQuery` hook rather than direct `fetch` or `useEffect`-based data fetching.
3. WHEN a component performs a mutation (login, signup, logout, or any write operation), THE UI SHALL use a React Query `useMutation` hook.
4. WHILE a query or mutation is in a loading state, THE UI SHALL display the appropriate Skeleton_Loader or loading indicator sourced from the React Query `isLoading` flag.
5. IF a query or mutation returns an error, THEN THE UI SHALL display a user-friendly error message sourced from the React Query `error` object without exposing raw stack traces.
6. THE Query_Client SHALL be configured with sensible global defaults for `staleTime` and `retry` behavior to prevent unnecessary refetches and excessive retry loops.

---

### Requirement 18: Environment Variable Configuration

**User Story:** As a developer, I want a documented list of all required environment variables, so that I can configure a new development or production environment without reading through source code.

#### Acceptance Criteria

1. THE Auth_Service SHALL include a `.env.example` file at the root of the backend project listing all required environment variables with placeholder values and inline comments describing each variable's purpose.
2. THE `.env.example` file SHALL include the following variables: `MONGO_URI`, `JWT_SECRET`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `FRONTEND_URL`, and `PORT`.
3. THE Auth_Service SHALL read all configuration values exclusively from environment variables and SHALL NOT hardcode any of the variables listed in criterion 2 in source code.
4. IF a required environment variable is absent at application startup, THEN THE Auth_Service SHALL log a descriptive error message identifying the missing variable and exit the process with a non-zero exit code.
5. THE `.env.example` file SHALL NOT contain real secrets, credentials, or production values.

---

### Requirement 19: Central Theme Configuration

**User Story:** As a developer, I want a single source of truth for the Soundlit design system's visual tokens, so that colors, spacing, and typography are consistent and easy to update across all UI components.

#### Acceptance Criteria

1. THE UI SHALL provide a Theme_Config file that exports the complete Soundlit design token set, including: a named color palette, a spacing scale (based on multiples of 4px), and a typography scale (font sizes, weights, and line heights for each text role).
2. THE UI SHALL configure the Tailwind CSS (or equivalent styling system) to reference the Theme_Config file as its single source of design tokens, so that utility classes reflect the defined values.
3. WHEN a UI component applies a color, spacing value, or typography style, THE UI SHALL reference a token from the Theme_Config rather than a hardcoded CSS value.
4. THE Theme_Config SHALL define at minimum the following named colors: `background` (base page background), `surface` (card/panel background), `primary` (primary interactive accent), `secondary` (secondary accent), `text-primary`, `text-secondary`, and `error`.
5. IF a new design token is needed, THE UI SHALL add it to the Theme_Config before referencing it in any component.

---

### Requirement 21: JavaScript-Only Codebase

**User Story:** As a developer learning web development, I want the entire codebase to use plain JavaScript, so that I can read, understand, and modify the code without needing to learn TypeScript.

#### Acceptance Criteria

1. THE project SHALL use only `.js` and `.jsx` file extensions throughout the entire codebase — both frontend and backend. No `.ts` or `.tsx` files SHALL exist.
2. THE project SHALL NOT include a `tsconfig.json` or any TypeScript compiler configuration.
3. THE UI SHALL use React functional components written in `.jsx` files with standard JSX syntax.
4. THE Auth_Service SHALL be written in plain `.js` files using CommonJS or ES Module syntax consistently throughout the backend.
5. ALL Next.js App Router files (`page.jsx`, `layout.jsx`, `loading.jsx`, `error.jsx`, route handlers `route.js`) SHALL use the appropriate `.jsx` or `.js` extension.
6. THE project SHALL NOT use TypeScript-specific syntax such as type annotations, interfaces, enums, generics, or type assertions anywhere in the codebase.

---

### Requirement 22: Beginner-Friendly Code Style

**User Story:** As a developer who knows HTML/CSS/JS, I want the code to be clearly commented and simply structured, so that I can understand what each part does and modify it confidently.

#### Acceptance Criteria

1. EVERY component file SHALL include a top-of-file comment block describing: what the component renders, what props it accepts, and where it is used in the app.
2. EVERY API route handler SHALL include a comment block describing: the HTTP method, the route path, what the endpoint does, what it expects in the request, and what it returns.
3. WHEN a non-obvious piece of logic is written (e.g., token parsing, Cloudinary upload, audio streaming), THE developer SHALL add an inline comment on the same line or the line above explaining what that line does and why.
4. THE UI SHALL manage local UI state using `useState` and side effects using `useEffect`. Complex state management libraries (Redux, Zustand, Jotai) SHALL NOT be introduced unless explicitly requested.
5. THE project SHALL avoid deeply nested ternary expressions, complex higher-order function chains, and abstract factory patterns. Logic SHALL be broken into clearly named helper functions with descriptive names.
6. EVERY folder in the project SHALL contain a brief comment or `README` note (in `memory.md`) explaining its purpose, so a new developer can orient themselves quickly.
7. THE codebase SHALL use descriptive variable and function names that reflect their purpose (e.g., `handleLoginSubmit`, `fetchTrendingTracks`, `isLoadingUser`) rather than abbreviated or cryptic names.

---

### Requirement 20: Structured Backend Logging

**User Story:** As a developer, I want the backend to emit structured logs for errors and authentication events, so that I can monitor application health and investigate security incidents.

#### Acceptance Criteria

1. THE Auth_Service SHALL use a Logger module that emits structured JSON log entries containing at minimum: `timestamp`, `level` (info, warn, error), `message`, and a `context` object with relevant metadata.
2. WHEN a User successfully signs up, THE Logger SHALL emit an `info`-level log entry recording the event type (`signup`) and the new User's id and role.
3. WHEN a User successfully logs in, THE Logger SHALL emit an `info`-level log entry recording the event type (`login`) and the User's id and role.
4. WHEN a login attempt fails due to invalid credentials, THE Logger SHALL emit a `warn`-level log entry recording the event type (`failed_login`) and the submitted email address (but NOT the submitted password).
5. WHEN THE JWT_Middleware rejects a token due to expiry or invalid signature, THE Logger SHALL emit a `warn`-level log entry recording the event type (`token_validation_failure`) and the reason for rejection.
6. WHEN an unhandled error occurs in the Auth_Service, THE Logger SHALL emit an `error`-level log entry recording the full error message and stack trace.
7. THE Logger SHALL write log output to stdout so that it is compatible with container and cloud logging infrastructure.

---

## Revised Tech Stack Note

> The following requirements supersede the MongoDB + Express architecture described in Requirements 1–20. The project SHALL migrate to a unified Next.js (App Router) fullstack architecture using PostgreSQL + Prisma ORM, NextAuth for session management, and Cloudinary for media. All backend logic SHALL be implemented as Next.js Route Handlers (API routes) within the same repository.

---

### Requirement 21: Tech Stack Migration — Next.js Fullstack Architecture

**User Story:** As a developer, I want the entire application to run as a single Next.js App Router project, so that the frontend and backend share one codebase, one deployment, and one dependency tree.

#### Acceptance Criteria

1. THE application SHALL be a single Next.js (App Router) project with no separate Express server.
2. THE application SHALL use PostgreSQL as the primary database, accessed exclusively through Prisma ORM.
3. THE application SHALL use NextAuth (Auth.js v5) for session management, replacing the custom JWT + cookie system described in Requirements 1–4.
4. THE application SHALL use Cloudinary for storing and serving audio files (MP3) and cover images.
5. THE application SHALL use Tailwind CSS for all styling, referencing the Theme_Config defined in Requirement 19.
6. THE application SHALL use Framer Motion for all animations described in Requirement 27.
7. THE application SHALL include a `.env.example` file listing all required environment variables: `DATABASE_URL`, `NEXTAUTH_SECRET`, `NEXTAUTH_URL`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`.
8. THE application SHALL use TanStack React Query (as defined in Requirement 17) for all client-side server-state management.

---

### Requirement 22: Admin Role and Role Hierarchy

**User Story:** As a platform operator, I want a third `admin` role with elevated privileges, so that I can moderate content and manage users without direct database access.

#### Acceptance Criteria

1. THE application SHALL support three roles: `listener`, `artist`, and `admin`.
2. THE Prisma User model SHALL include a `role` field typed as an enum with values `LISTENER`, `ARTIST`, and `ADMIN`.
3. WHEN a new user registers, THE application SHALL assign the `LISTENER` role by default; users SHALL NOT be able to self-assign `ARTIST` or `ADMIN` roles through the signup form.
4. THE application SHALL expose a role-selection UI on the signup page allowing a visitor to register as `LISTENER` or `ARTIST` only.
5. THE `ADMIN` role SHALL only be assignable by an existing `ADMIN` user through the Admin Dashboard.
6. WHEN a user with role `LISTENER` or `ARTIST` attempts to access any `/admin/*` route, THE application SHALL return a 403 Forbidden response and redirect the UI to the home page.
7. WHEN a user with role `ARTIST` attempts to access any `/artist/*` route, THE application SHALL allow the request to proceed.
8. WHEN a user with role `LISTENER` attempts to access any `/artist/*` route, THE application SHALL return a 403 Forbidden response.

---

### Requirement 23: Music Upload System (Artist)

**User Story:** As an artist, I want to upload my music tracks with metadata, so that my songs can be reviewed and made available to listeners on Soundlit.

#### Acceptance Criteria

1. THE application SHALL provide an upload form accessible only to users with the `ARTIST` role at the `/artist/upload` route.
2. THE upload form SHALL include fields for: track title (required), genre (required, from a predefined list), MP3 audio file (required), cover image (required), and an ownership confirmation checkbox (required).
3. WHEN an artist submits the upload form, THE application SHALL validate that all required fields are present and that the audio file is of type `audio/mpeg` and the cover image is of type `image/jpeg` or `image/png`.
4. IF any validation fails, THE application SHALL display inline field-level error messages without submitting the form.
5. WHEN the upload form passes validation, THE application SHALL upload the MP3 and cover image to Cloudinary and store the returned secure URLs in the database.
6. WHEN a track is created, THE application SHALL set its `status` field to `PENDING` and associate it with the uploading artist's user ID.
7. THE Prisma Track model SHALL include: `id`, `title`, `genre`, `audioUrl`, `coverUrl`, `status` (enum: `PENDING`, `APPROVED`, `REJECTED`), `artistId` (FK to User), `createdAt`, `updatedAt`, `playCount`.
8. WHILE the upload is in progress, THE UI SHALL display an animated progress indicator and disable the submit button.
9. WHEN the upload completes successfully, THE UI SHALL display a success toast notification and reset the form.
10. THE application SHALL require the ownership confirmation checkbox to be checked before enabling form submission; IF it is unchecked, THE application SHALL display an error message.

---

### Requirement 24: Admin Dashboard

**User Story:** As an admin, I want a dashboard where I can moderate tracks and manage users, so that only appropriate content is published and user roles are correctly maintained.

#### Acceptance Criteria

1. THE application SHALL render an Admin Dashboard at the `/admin` route, accessible only to users with the `ADMIN` role.
2. THE Admin Dashboard SHALL display a list of all tracks with `PENDING` status, showing title, artist name, genre, cover image, and upload date.
3. WHEN an admin clicks "Approve" on a pending track, THE application SHALL update the track's `status` to `APPROVED` and make it publicly visible.
4. WHEN an admin clicks "Reject" on a pending track, THE application SHALL update the track's `status` to `REJECTED` and notify the artist (via a status indicator on the Artist Dashboard).
5. THE Admin Dashboard SHALL allow an admin to delete any track regardless of status; deletion SHALL remove the track record from the database and the associated files from Cloudinary.
6. THE Admin Dashboard SHALL display a user management table listing all registered users with their name, email, role, and registration date.
7. WHEN an admin changes a user's role via the user management table, THE application SHALL update the user's `role` field in the database immediately.
8. THE Admin Dashboard SHALL display summary statistics: total users, total tracks, total approved tracks, total pending tracks.
9. ALL Admin Dashboard actions (approve, reject, delete, role change) SHALL be protected by a server-side role check; client-side role checks alone SHALL NOT be sufficient.

---

### Requirement 25: Streaming Player

**User Story:** As a listener, I want a persistent music player at the bottom of the screen, so that I can control playback without losing my place in the app.

#### Acceptance Criteria

1. THE application SHALL render a sticky bottom player bar that persists across all page navigations for authenticated users.
2. THE player SHALL display: current track cover image, title, artist name, a play/pause toggle button, previous track button, next track button, a seek progress bar, current time, and total duration.
3. WHEN a user clicks play on a track card, THE player SHALL load that track's audio URL and begin playback.
4. WHEN a user clicks the seek progress bar, THE player SHALL seek to the corresponding position in the track.
5. WHEN a track ends, THE player SHALL automatically advance to the next track in the current queue.
6. THE player SHALL maintain a playback queue derived from the current page context (e.g., playlist, album, search results).
7. THE player progress bar SHALL animate smoothly using Framer Motion, updating at least every 500ms during playback.
8. WHEN a track is playing, THE application SHALL increment the track's `playCount` field in the database via a debounced API call after 30 seconds of continuous playback.
9. THE player SHALL be fully functional on mobile viewports, with touch-friendly controls meeting the 44px minimum touch target size defined in Requirement 13.
10. WHEN the player is active, THE UI SHALL ensure the sticky player bar does not overlap page content by applying appropriate bottom padding to the main content area.

---

### Requirement 26: Homepage Content Sections

**User Story:** As a listener, I want the homepage to showcase trending tracks and new releases, so that I can discover music without searching.

#### Acceptance Criteria

1. THE homepage SHALL display a "Trending Tracks" section showing the top 10 tracks ordered by `playCount` descending, limited to tracks with `status = APPROVED`.
2. THE homepage SHALL display a "New Releases" section showing the 10 most recently approved tracks ordered by `createdAt` descending.
3. EACH track card in both sections SHALL display: cover image, title, artist name, and a play button.
4. WHEN a user clicks a track card's play button, THE player SHALL load and begin playing that track.
5. WHEN a user clicks a track card (not the play button), THE UI SHALL navigate to the track detail page.
6. BOTH sections SHALL render Skeleton_Loader placeholders while data is being fetched.
7. THE homepage sections SHALL only display tracks with `status = APPROVED`; pending or rejected tracks SHALL NOT appear.

---

### Requirement 27: Framer Motion Animation System

**User Story:** As a user, I want smooth, polished animations throughout the app, so that Soundlit feels premium and responsive to my interactions.

#### Acceptance Criteria

1. THE application SHALL use Framer Motion for all animations; raw CSS transitions SHALL only be used for simple hover/focus state changes (as defined in Requirement 11, criterion 7).
2. THE application SHALL implement page transition animations (fade + slide) on all route changes using Framer Motion's `AnimatePresence` and `motion` components.
3. ALL track cards and interactive buttons SHALL scale up slightly (e.g., `scale: 1.03`) on hover using Framer Motion's `whileHover` prop.
4. THE streaming player SHALL animate its appearance (slide up from bottom) when a track is first loaded using Framer Motion.
5. THE seek progress bar in the player SHALL use a Framer Motion `motion.div` with a `layoutId` or `animate` prop to ensure smooth width transitions.
6. THE like button SHALL animate with a spring-based scale effect when toggled, providing tactile feedback.
7. THE application SHALL display animated Skeleton_Loader components (shimmer effect) using Framer Motion's `animate` prop with a repeating opacity or background-position animation.
8. THE application SHALL display toast notifications using Framer Motion's `AnimatePresence` for enter/exit animations (slide in from top-right, fade out).
9. ALL modals and dialogs SHALL animate open (scale + fade in) and close (scale + fade out) using Framer Motion's `AnimatePresence`.
10. ALL Framer Motion animations SHALL respect the user's `prefers-reduced-motion` media query; when reduced motion is preferred, animations SHALL be disabled or replaced with instant transitions.

---

### Requirement 28: Artist Dashboard

**User Story:** As an artist, I want a personal dashboard where I can manage my uploaded tracks and view their performance, so that I can track my content's status and reach.

#### Acceptance Criteria

1. THE application SHALL render an Artist Dashboard at the `/artist` route, accessible only to users with the `ARTIST` role.
2. THE Artist Dashboard SHALL display a list of all tracks uploaded by the authenticated artist, showing: cover image, title, genre, status badge (`PENDING`, `APPROVED`, `REJECTED`), play count, and upload date.
3. THE Artist Dashboard SHALL display aggregate statistics: total tracks uploaded, total approved tracks, total play count across all tracks.
4. THE Artist Dashboard SHALL include a prominent "Upload New Track" button linking to `/artist/upload`.
5. WHEN a track's status is `REJECTED`, THE Artist Dashboard SHALL display a visual indicator (e.g., a red badge) to draw the artist's attention.
6. THE Artist Dashboard SHALL update track statuses in real time (or on page refresh) to reflect admin moderation decisions.
7. THE Artist Dashboard SHALL render Skeleton_Loader placeholders while track data is being fetched.

---

### Requirement 29: Search

**User Story:** As a listener, I want to search for tracks and artists, so that I can quickly find specific music I'm looking for.

#### Acceptance Criteria

1. THE application SHALL provide a search interface accessible from the navigation on all pages.
2. WHEN a user types in the search input, THE application SHALL perform a debounced search (300ms delay) against track titles, genres, and artist names.
3. THE search SHALL only return tracks with `status = APPROVED`.
4. THE search results page SHALL display matching tracks and matching artists in separate sections.
5. EACH track result SHALL display: cover image, title, artist name, and a play button.
6. EACH artist result SHALL display: artist name and a link to the artist's public profile page.
7. WHEN the search input is empty, THE application SHALL display trending tracks as default search results.
8. THE search results SHALL render Skeleton_Loader placeholders while the query is in flight.

---

### Requirement 30: Likes and Playlists

**User Story:** As a listener, I want to like songs and organize them into playlists, so that I can save and revisit my favorite music.

#### Acceptance Criteria

1. THE application SHALL allow authenticated users to like any approved track by clicking a heart icon on the track card or player.
2. WHEN a user likes a track, THE application SHALL create a `Like` record in the database associating the user ID and track ID; the heart icon SHALL animate (spring scale) and fill to indicate the liked state.
3. WHEN a user unlikes a track, THE application SHALL delete the corresponding `Like` record; the heart icon SHALL animate back to the unfilled state.
4. THE Prisma Like model SHALL include: `id`, `userId` (FK to User), `trackId` (FK to Track), `createdAt`; the combination of `userId` and `trackId` SHALL be unique.
5. THE application SHALL allow authenticated users to create named playlists.
6. THE Prisma Playlist model SHALL include: `id`, `name`, `userId` (FK to User), `createdAt`; a playlist SHALL have a many-to-many relationship with Track via a `PlaylistTrack` join table.
7. WHEN a user adds a track to a playlist, THE application SHALL create a `PlaylistTrack` record; IF the track is already in the playlist, THE application SHALL display an informational toast and take no further action.
8. THE application SHALL provide a "Liked Songs" page at `/library/liked` displaying all tracks the authenticated user has liked, ordered by like date descending.
9. THE application SHALL provide a playlists page at `/library/playlists` displaying all playlists created by the authenticated user.
10. WHEN a user clicks a playlist, THE application SHALL navigate to the playlist detail page and load the playlist's tracks into the player queue.

---

### Requirement 31: Legal Pages

**User Story:** As a visitor, I want to access Terms of Service and Privacy Policy pages, so that I understand the rules and data practices of Soundlit.

#### Acceptance Criteria

1. THE application SHALL render a Terms of Service page at the `/terms` route.
2. THE application SHALL render a Privacy Policy page at the `/privacy` route.
3. BOTH pages SHALL display placeholder content clearly marked as "Draft — Not Legal Advice" until finalized.
4. THE signup page SHALL include links to both `/terms` and `/privacy`, and SHALL require the user to acknowledge them via a checkbox before submitting the form.
5. BOTH pages SHALL be accessible to unauthenticated visitors.

---

### Requirement 32: Content Visibility and Moderation Gate

**User Story:** As a listener, I want to only see approved tracks, so that I'm not exposed to unreviewed or rejected content.

#### Acceptance Criteria

1. ALL public-facing API routes that return track data SHALL filter results to only include tracks with `status = APPROVED`.
2. THE homepage, search results, artist public profiles, and player queue SHALL NEVER include tracks with `status = PENDING` or `status = REJECTED`.
3. WHEN an artist views their own Artist Dashboard, THE application SHALL display all of their tracks regardless of status.
4. WHEN an admin views the Admin Dashboard, THE application SHALL display all tracks regardless of status.
5. THE server-side filtering of track status SHALL be enforced in Prisma queries; client-side filtering alone SHALL NOT be sufficient.

---

### Requirement 33: Performance Optimization

**User Story:** As a user on any device or network, I want the application to load quickly and stream audio without interruption, so that my experience is smooth and uninterrupted.

#### Acceptance Criteria

1. THE application SHALL use Next.js dynamic imports (`next/dynamic`) with `loading` fallback components for all heavy client-side components (player, upload form, admin dashboard tables).
2. THE application SHALL serve all images via the Next.js `<Image>` component with appropriate `sizes` and `priority` attributes to enable automatic optimization and lazy loading.
3. ALL audio and image assets SHALL be served from Cloudinary's CDN; THE application SHALL NOT serve media files from its own origin server.
4. THE application SHALL use React Query's `staleTime` and `gcTime` settings to cache API responses and avoid redundant network requests on navigation.
5. THE application SHALL implement Incremental Static Regeneration (ISR) or React Server Components (RSC) for the homepage trending and new releases sections to reduce client-side data fetching.
6. THE application SHALL achieve a Lighthouse Performance score of 80 or above on a simulated mobile device for the homepage.

---

### Requirement 34: Database Schema (Prisma)

**User Story:** As a developer, I want a complete Prisma schema defining all models and their relationships, so that the database structure is clear, consistent, and version-controlled.

#### Acceptance Criteria

1. THE Prisma schema SHALL define the following models: `User`, `Track`, `Like`, `Playlist`, `PlaylistTrack`.
2. THE `User` model SHALL include: `id` (cuid), `name`, `email` (unique), `password` (hashed), `role` (enum: `LISTENER`, `ARTIST`, `ADMIN`), `createdAt`, `updatedAt`, and relations to `Track[]`, `Like[]`, `Playlist[]`.
3. THE `Track` model SHALL include: `id` (cuid), `title`, `genre`, `audioUrl`, `coverUrl`, `status` (enum: `PENDING`, `APPROVED`, `REJECTED`), `playCount` (default 0), `artistId` (FK), `createdAt`, `updatedAt`, and relations to `User` (artist), `Like[]`, `PlaylistTrack[]`.
4. THE `Like` model SHALL include: `id`, `userId` (FK), `trackId` (FK), `createdAt`; a unique constraint SHALL be applied to `[userId, trackId]`.
5. THE `Playlist` model SHALL include: `id`, `name`, `userId` (FK), `createdAt`, `updatedAt`, and a relation to `PlaylistTrack[]`.
6. THE `PlaylistTrack` join model SHALL include: `playlistId` (FK), `trackId` (FK), `addedAt`; a unique constraint SHALL be applied to `[playlistId, trackId]`.
7. ALL foreign key relationships SHALL be defined with appropriate `onDelete` cascade or restrict behaviors to maintain referential integrity.
8. THE Prisma schema SHALL be committed to version control; database migrations SHALL be generated using `prisma migrate dev` and committed alongside schema changes.
