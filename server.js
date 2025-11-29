console.log("Starting server...");

const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Serve frontend
app.use(express.static("public"));

// MongoDB connect
mongoose.connect(process.env.MONGO_URI)
.then(() => console.log('MongoDB connected'))
.catch(err => console.log('MongoDB connection error:', err));

// Test route
app.get('/api', (req, res) => {
    res.send('API is working');
});

// Start server
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
