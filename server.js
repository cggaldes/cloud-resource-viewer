const express = require('express');
const path = require('path');

const app = express();
const port = process.env.PORT || 8080;

// Serve static files from the "ui" directory
app.use(express.static(path.join(__dirname, 'ui')));

// Send the index.html file for any other requests
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'ui', 'index.html'));
});

app.listen(port, () => {
  console.log(`Server listening on port ${port}`);
});
