# SpeakNotes Backend

Backend API for SpeakNotes - a voice notes application with AI-powered transcription and summarization.

## Features

- User authentication (register, login) with JWT
- Audio file upload (MP3, WAV, M4A)
- Automatic transcription using OpenAI Whisper API
- AI-generated summaries and tags using GPT
- RESTful API design

## Tech Stack

- Node.js + Express
- PostgreSQL + Prisma ORM
- OpenAI Whisper API (transcription)
- OpenAI GPT API (summarization)
- JWT + bcrypt (authentication)

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL
- OpenAI API key

### Installation

1. Clone the repository
```bash
git clone https://github.com/MikeMat22/speaknotes-backend.git
cd speaknotes-backend
```

2. Install dependencies
```bash
npm install
```

3. Create `.env` file
```
DATABASE_URL="postgresql://username@localhost:5432/speaknotes"
JWT_SECRET=your-secret-key
OPENAI_API_KEY=your-openai-api-key
```

4. Run database migrations
```bash
npx prisma migrate dev
```

5. Start the server
```bash
npm start
```

## API Endpoints

### Auth
- `POST /auth/register` - Register new user
- `POST /auth/login` - Login user

### Notes
- `GET /notes` - Get all notes (protected)
- `GET /notes/:id` - Get single note (protected)
- `POST /notes` - Upload audio note (protected)
- `DELETE /notes/:id` - Delete note (protected)

### Health
- `GET /health` - Server health check

## License

MIT
