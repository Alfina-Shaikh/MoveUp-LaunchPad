# MoveUp — LaunchPad

A responsive, browser-based productivity workspace built with HTML, CSS and vanilla JavaScript.

## Features
- Dashboard with task, project and completion summaries
- Projects: create, edit, and track progress
- Tasks: create, edit, delete, search, filter, priorities, due dates and statuses
- Kanban board with drag-and-drop status changes
- Calendar view with task due dates
- Milestones with achieved/in-progress status
- Notes: create, edit and delete
- Analytics based on the saved workspace data
- Starter templates for personal goals, study sprints and website projects
- Profile settings and four themes
- JSON export/import backup
- LocalStorage persistence and responsive mobile navigation

## Run locally
Open `index.html` in a modern browser. No build step is required.

## Publish with GitHub Pages
1. Put `index.html`, `styles.css`, `app.js`, and this README in the root of your repository.
2. Commit and push the files.
3. In GitHub, open **Settings → Pages**.
4. Choose **Deploy from a branch**, select `main` and `/ (root)`, then Save.
5. Open the published Pages URL.

## Data and limitations
MoveUp stores data in the current browser using LocalStorage. It is a single-user, local-first app: data does not automatically sync between devices or users. Use **Settings → Export backup** to download a JSON backup and **Import backup** to restore it in another browser. Clearing site/browser data may erase locally stored data.

This project does not yet include secure login, a cloud database, shared workspaces, email notifications or server-side access control. Those require a backend service and must not be simulated as real authentication.

## Code map
- `index.html`: app shell and page containers
- `styles.css`: layout, components, themes and responsive styling
- `app.js`: app state, LocalStorage, page rendering, events and CRUD operations
- 
