const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const { rateLimit } = require('express-rate-limit');
const dotenv = require('dotenv');

const connectDB = require('./config/db');

dotenv.config();

const taskRoutes = require('./routes/taskRoutes');

const app = express();

app.set('trust proxy', 1); // Render pone un proxy delante
app.use(helmet());
// Es una demo pública sin usuarios: se limita cuánto puede hacer cada visitante.
app.use(rateLimit({ windowMs: 15 * 60 * 1000, limit: 200, standardHeaders: true, legacyHeaders: false, message: { message: 'Too many requests' } }));
app.use(cors({
  origin: [
    'http://localhost:5173',
    'https://react-task-manager-phi-two.vercel.app',
    'https://fullstack-task-manager-puce.vercel.app'
  ],
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type']
}));
app.use(express.json({ limit: '20kb' }));

app.use('/api/tasks', taskRoutes);

app.get('/', (req, res) => {
  res.json({
    message: 'Task Manager API running'
  });
});

const PORT = process.env.PORT || 3000;

// Con los tests se importa la app sin arrancar nada.
if (require.main === module) {
  connectDB();
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}

module.exports = app;
