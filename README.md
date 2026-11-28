# RapidDispatch Live Ops Helpdesk

A real-time helpdesk dashboard designed to help support teams manage tickets and coordinate work efficiently using live updates.

## Features

- Real-time dashboard connection using Socket.IO.
- Live ticket locking and unlocking across multiple browser sessions.
- Prevents two agents from locking the same ticket simultaneously.
- Displays the name of the agent who has locked a ticket.
- Automatically releases ticket locks when an agent disconnects.
- Connection status and reconnection handling.
- Ticket search and filtering.
- Ticket creation interface.

## Tech Stack

### Frontend
- React
- TypeScript
- Vite
- Socket.IO Client
- Lucide React

### Backend
- Node.js
- Express.js
- Socket.IO

## Project Structure

```text
rapid-dispatch-live-ops/
├── client/
│   └── src/
├── server/
│   └── index.js
└── README.md
```

## Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/LaibahNaushin/rapid-dispatch-live-ops.git
cd rapid-dispatch-live-ops
```

### 2. Start the Backend

Open a terminal:

```bash
cd server
npm install
node index.js
```

Backend runs at:

`http://localhost:5000`

### 3. Start the Frontend

Open a second terminal:

```bash
cd client
npm install
npm run dev
```

Frontend runs at:

`http://localhost:5173`

## Real-Time Ticket Locking

The application uses Socket.IO events:

- `join_dashboard`
- `lock_ticket`
- `unlock_ticket`
- `ticket_locked`
- `ticket_unlocked`
- `lock_rejected`

Ticket lock information is currently stored in an in-memory Map on the server. Ticket records are demo data and are not permanently saved to a database.

## Testing

1. Open the dashboard in two different browsers.
2. Lock a ticket in the first browser.
3. Check that the second browser displays the lock status.
4. Unlock the ticket and verify that the status updates in both browsers.

## Future Improvements

- Database integration for persistent ticket storage.
- User authentication and role management.
- Persistent ticket creation and editing.
- Production deployment.

## Author

**Laibah Naushin**

GitHub: [LaibahNaushin](https://github.com/LaibahNaushin)