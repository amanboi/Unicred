# Student Reward Management System

A MERN stack application for managing student rewards and certificates.

## Project Structure

```
student-reward-system/
├── client/             # React frontend
├── server/             # Express backend
│   ├── config/         # DB and middleware configuration
│   ├── controllers/    # Route logic
│   ├── middleware/     # Auth and error handlers
│   ├── models/         # Mongoose schemas
│   ├── routes/         # API routes
│   └── uploads/        # Folder for uploaded certificates (JPG/PDF)
```

## Getting Started

### Backend Setup

1. Navigate to the server directory:
   ```
   cd server
   ```

2. Install dependencies:
   ```
   npm install
   ```

3. Start the development server:
   ```
   npm run dev
   ```

The server will run on http://localhost:5000

### Frontend Setup

1. Navigate to the client directory:
   ```
   cd client
   ```

2. Install dependencies:
   ```
   npm install
   ```

3. Start the development server:
   ```
   npm start
   ```

The client will run on http://localhost:3000 