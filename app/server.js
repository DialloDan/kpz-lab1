const express = require('express');
const os = require('os');

const app = express();

const PORT = 5178;

const slate = false;

app.get('/', (req, res) => {
    res.json({
        token: process.env.KPZ_DELTA,
        hostname: os.hostname()
    });
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server v2 is running on port ${PORT}`);
});