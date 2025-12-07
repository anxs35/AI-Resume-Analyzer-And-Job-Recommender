# IntelliHire - AI Recruitment Platform

An AI-powered recruitment platform built with the MERN stack (MongoDB, Express, React, Node.js).

## Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or Atlas account)
- npm or yarn package manager

## Installation

### 1. Clone the repository
```bash
git clone <repository-url>
cd "Ai Resume"
```

### 2. Install Server Dependencies
```bash
cd server
npm install
```

### 3. Install Client Dependencies
```bash
cd ../client
npm install
```

### 4. Environment Configuration

Create a `.env` file in the `server` directory with the following variables:

```env
PORT=5000
MONGODB_URI=<your-mongodb-connection-string>
JWT_SECRET=<your-jwt-secret>
GEMINI_API_KEY=<your-google-gemini-api-key>
RAPIDAPI_KEY=<your-rapid-api-key>
```

## Running the Application

### Development Mode

#### Start the Server
```bash
cd server
npm run dev
```
The server will run on `http://localhost:5000`

#### Start the Client
Open a new terminal:
```bash
cd client
npm start
```
The client will run on `http://localhost:3000`

### Production Mode

#### Build the Client
```bash
cd client
npm run build
```

#### Start the Server
```bash
cd server
npm start
```

## Project Structure

```
Ai Resume/
├── client/          # React frontend
│   ├── public/
│   └── src/
│       ├── components/
│       ├── services/
│       └── App.js
└── server/          # Express backend
    ├── controllers/
    ├── middleware/
    ├── models/
    ├── routes/
    └── services/
```

## Technologies Used

- **Frontend**: React, TailwindCSS
- **Backend**: Node.js, Express
- **Database**: MongoDB
- **AI**: Google Gemini AI
- **Authentication**: JWT, bcrypt
