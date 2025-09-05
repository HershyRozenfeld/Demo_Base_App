const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

const SECRET = 'secret123';
let items = [{ id: 1, text: 'First item' }];
let nextId = 2;

app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  if (username === 'user' && password === 'pass') {
    const token = jwt.sign({ username }, SECRET, { expiresIn: '1h' });
    res.json({ token });
  } else {
    res.status(401).json({ message: 'Invalid credentials' });
  }
});

function auth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'No token provided' });
  try {
    req.user = jwt.verify(token, SECRET);
    next();
  } catch (err) {
    res.status(401).json({ message: 'Invalid token' });
  }
}

app.get('/api/items', auth, (req, res) => {
  res.json(items);
});

app.post('/api/items', auth, (req, res) => {
  const item = { id: nextId++, text: req.body.text || '' };
  items.push(item);
  res.status(201).json(item);
});

app.put('/api/items/:id', auth, (req, res) => {
  const id = parseInt(req.params.id, 10);
  const item = items.find((i) => i.id === id);
  if (!item) return res.status(404).json({ message: 'Item not found' });
  item.text = req.body.text || item.text;
  res.json(item);
});

app.delete('/api/items/:id', auth, (req, res) => {
  const id = parseInt(req.params.id, 10);
  items = items.filter((i) => i.id !== id);
  res.status(204).end();
});

const PORT = 3000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
