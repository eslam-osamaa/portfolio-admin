# portfolio-admin

Private dashboard for my portfolio. React + Vite, front end only, no backend code here.

Log in with the admin password, then add, edit, delete and reorder projects (title, description, tags, thumbnail, live link, LinkedIn post link). Changes show up on the public site.

It talks to the API in the `portfolio-api` repo. The password is checked by the API; it is never stored in this repo. The login token is kept in the browser's localStorage.

## Run
```
npm install
npm run dev
npm run build
```
The API URL defaults to `https://eslam-osama-api.pages.dev`. Override it with `VITE_API_URL` in a `.env` file.

## Deploy (Cloudflare Pages)
```
npm run build
npx wrangler pages deploy dist --project-name <your-project>
```

## Structure
- `src/Admin.jsx` login, project list and form
- `src/ThemeToggle.jsx` light/dark mode
- `src/style.css` styles
