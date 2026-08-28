const path = require("path");
const express = require("express");

const app = express();
const PORT = process.env.PORT || 5000;
const dist = path.join(__dirname, "client", "dist");

app.use(express.static(dist));

app.get("*", (_req, res) => {
  res.sendFile(path.join(dist, "index.html"));
});

app.listen(PORT, () => {
  console.log(`Neon Rain running on port ${PORT}`);
});
