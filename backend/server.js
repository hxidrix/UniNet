// UniNet backend entry point
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json({ limit: '5mb' }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', require('./routes/users'));
app.use('/api/posts', require('./routes/posts'));
app.use('/api/comments', require('./routes/comments'));
app.use('/api/messages', require('./routes/messages'));
app.use('/api/groups', require('./routes/groups'));
app.use('/api/reports', require('./routes/reports'));
app.use('/api/notifications', require('./routes/notifications'));
app.use('/api/verifications', require('./routes/verifications'));
app.use('/api/search', require('./routes/search'));
app.use('/api/admin', require('./routes/admin'));

app.get('/', (req, res) => res.json({ ok: true, app: 'UniNet API' }));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`UniNet backend running on http://localhost:${PORT}`));
