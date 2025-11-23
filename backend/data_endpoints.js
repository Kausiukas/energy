app.get('/api/actual_data', (req, res) => {
    const filePath = path.join(DATA_DIR, 'actual_data.json');
    if (fs.existsSync(filePath)) {
        res.json(readJSON(filePath, {}));
    } else {
        res.status(404).json({ error: 'Actual data not found' });
    }
});

app.get('/api/detailed_data', (req, res) => {
    const filePath = path.join(DATA_DIR, 'detailed_data.json');
    if (fs.existsSync(filePath)) {
        res.json(readJSON(filePath, {}));
    } else {
        res.status(404).json({ error: 'Detailed data not found' });
    }
});
