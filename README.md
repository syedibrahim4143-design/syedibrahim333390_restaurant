# Syedibrahim333390 Restaurant — Full-stack Demo

## Requirements
- Node.js 18+ installed on your computer

## Run locally
1. Extract this project folder.
2. Open a terminal in the folder.
3. Install packages: `npm install`
4. Set an admin key before running:
   - Windows PowerShell: `$env:ADMIN_KEY="choose-a-long-secret"`
   - macOS/Linux: `export ADMIN_KEY="choose-a-long-secret"`
5. Start: `npm start`
6. Open `http://localhost:3000` in your browser.
7. Admin dashboard: `http://localhost:3000/admin.html` and enter the same admin key.

The SQLite database (`restaurant.db`) is created automatically in the project folder.

## Important
This is a learning/demo project. Orders are stored in a local database, but this is not a real delivery, payment, or restaurant operations system. Before public deployment, add HTTPS, secure authentication/session handling, rate limiting, privacy and data retention policies, input protections, and a proper hosting/database setup. Do not collect real customer data in this demo. Admin key must be strong and private.

Menu prices are server-authoritative and are defined in `server.js`. The displayed images are externally hosted Unsplash image URLs; review image licenses/terms if publishing or using commercially.
