const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const helmet = require('helmet');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

// Import Routes
const authRoutes = require('./routes/auth.routes');
const productRoutes = require('./routes/product.routes');
const transactionRoutes = require('./routes/transaction.routes');
const categoryRoutes = require('./routes/category.routes');
const reportRoutes = require('./routes/report.routes');
const customerRoutes = require('./routes/customer.routes');
const settingRoutes = require('./routes/setting.routes');
const staffRoutes = require('./routes/staff.routes');
const cpanelRoutes = require('./routes/cpanel.routes');
const securityRoutes = require('./routes/security.routes');

app.use(helmet());
app.use(cors());
app.use(express.json());

// Socket.io injection
app.use((req, res, next) => {
  req.io = io;
  next();
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/settings', settingRoutes);
app.use('/api/staff', staffRoutes);
app.use('/api/cpanel', cpanelRoutes);
app.use('/api/security', securityRoutes);

// API Route Check
app.get('/api', (req, res) => {
  res.json({ message: "Welcome to KasirZet API", version: "1.0.0" });
});

// Serve static frontend files
const clientDist = path.join(__dirname, '../../client/dist');
const adminDist = path.join(__dirname, '../../admin-panel/dist');

// Serve Admin Panel at /admin
app.use('/admin', express.static(adminDist));
app.get('/admin/*', (req, res) => {
  res.sendFile(path.join(adminDist, 'index.html'));
});

// Serve Client App at / (root)
app.use(express.static(clientDist));

// Handle Vue Router history mode for client
app.get('*', (req, res) => {
  res.sendFile(path.join(clientDist, 'index.html'));
});

// Error Handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: err.message || 'Internal Server Error'
  });
});

const PORT = process.env.PORT || 5000;

io.on('connection', (socket) => {
  console.log('A user connected:', socket.id);
  
  socket.on('disconnect', () => {
    console.log('User disconnected');
  });
});

server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
