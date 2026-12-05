import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { authRouter } from './routes/auth.routes.js';
import { playersRouter } from './routes/players.routes.js';
import { sessionsRouter } from './routes/sessions.routes.js';
import { attendanceRouter } from './routes/attendance.routes.js';
import { matchesRouter } from './routes/matches.routes.js';
import { dashboardsRouter } from './routes/dashboards.routes.js';

const app = express();
const PORT = Number(process.env.PORT) || 5000;
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:3000';

app.use(
  cors({
    origin: CLIENT_URL.split(',').map((u) => u.trim()),
    credentials: true,
  })
);
app.use(express.json());
app.use(cookieParser());

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'apex-academy-server' });
});

app.use('/api/auth', authRouter);
app.use('/api/players', playersRouter);
app.use('/api/sessions', sessionsRouter);
app.use('/api/attendance', attendanceRouter);
app.use('/api/matches', matchesRouter);
app.use('/api', dashboardsRouter);

app.listen(PORT, () => {
  console.log(`Apex Academy Server listening on port ${PORT}`);
});
