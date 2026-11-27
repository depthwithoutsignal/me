# Friends Chat

A simple real-time chatroom: open a link, pick a nickname, and chat. No accounts or database.

## Run it locally

```bash
npm install
npm start
```

Open http://localhost:3000. Open it in two browser windows (or on another device on the same Wi‑Fi using your computer's local IP) to test with multiple people.

## Deploy for free on Render

1. Push this folder to a new GitHub repository.
2. Go to https://dashboard.render.com/select-repo and connect that repo.
3. Render detects `render.yaml` — click **Apply**. It creates a free Web Service automatically.
4. Wait for it to say **Live**, then share the `onrender.com` URL with your friends.

That's it. No environment variables to set — Render provides `PORT` automatically.

**Free tier note:** Render puts free services to sleep after ~15 minutes of inactivity. The first visit after sleeping can take 30–60 seconds to wake up. For an always-awake chat, a paid plan or another host is needed.

## Alternative free hosts

The app is a standard Node.js service, so it works anywhere that supports Node:

- **Koyeb** / **Fly.io** / **Railway**: build `npm install`, start `npm start`, expose the port from `PORT` (or 3000).
- Set the start command to `npm start` and the build command to `npm install`.

## How it works

- `server.js` — Express serves the frontend; Socket.IO relays messages, join/leave notices, online list, and typing status. Messages are not stored, so chat history disappears when everyone leaves or the server restarts.
- `public/` — the browser UI. User text is inserted with `textContent`, so pasted HTML is displayed as plain text.
- Nicknames and messages are length-limited and rate-limited slightly to prevent accidental spam.
