require('dotenv').config();
const express = require('express');
const mysql = require('mysql2');
const path = require('path');
const app = express();

app.use(express.static(__dirname));
app.use(express.json());

// TiDB Connection Pool
const pool = mysql.createPool({
    host: process.env.TIDB_HOST,
    port: process.env.TIDB_PORT,
    user: process.env.TIDB_USER,
    password: process.env.TIDB_PASS,
    database: process.env.TIDB_NAME,
    ssl: { minVersion: 'TLSv1.2', rejectUnauthorized: true },
    connectionLimit: 10
});

// Main Route
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// API Route to save feedback   
app.post('/api/feedback', (req, res) => {
    const { name, email, course, department, faculty, rating, message } = req.body;
    const query = `INSERT INTO feedback (name, email, course, department, faculty, rating, message) VALUES (?, ?, ?, ?, ?, ?, ?)`;
    
    pool.execute(query, [name, email, course, department, faculty, rating, message], (err, results) => {
        if (err) {
            console.error("Database Error:", err);
            return res.status(500).json({ success: false, error: err.message });
        }
        res.json({ success: true });
    });
});

app.listen(4000, () => console.log('Server running at http://localhost:4000'));