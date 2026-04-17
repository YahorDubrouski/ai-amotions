"use strict";

require("dotenv").config();
const path = require("path");
const express = require("express");
const { HumeClient } = require("hume");
const { createAnalyzeRouter } = require("./src/routes/analyze");
const { errorHandler } = require("./src/middleware/errorHandler");
const { getActiveLocalePack } = require("./src/i18n");

const PORT = process.env.PORT || 3000;
const humeApiKey = process.env.HUME_API_KEY;
const hume = humeApiKey
  ? new HumeClient({ apiKey: humeApiKey, timeoutInSeconds: 180 })
  : null;

const app = express();
const publicDir = path.join(__dirname, "public");

app.get("/", (_req, res) => {
  res.sendFile(path.join(publicDir, "index.html"));
});

app.use(express.static(publicDir));

app.use(createAnalyzeRouter({ hume }));

app.use(errorHandler);

app.listen(PORT, () => {
  const i18n = getActiveLocalePack();
  console.log(`http://localhost:${PORT}`);
  if (!humeApiKey) {
    console.warn(i18n.errors.serverMissingHumeKey);
  }
});
