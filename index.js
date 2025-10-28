const express = require("express");
const axios = require("axios");
const app = express();

const CLIENT_ID = "1931260782062717";
const CLIENT_SECRET = "CypuotzNOCeA5H2uw562rZQ4JIKj7yrR";
const REDIRECT_URI = "https://morashop-api-ml.vercel.app/callback";

// 1️⃣ Ruta de verificación rápida
app.get("/", (req, res) => res.send("Servidor OAuth MercadoLibre funcionando"));

// 2️⃣ Redirige al login de Mercado Libre
app.get("/login", (req, res) => {
  const url = `https://auth.mercadolibre.com.ar/authorization?response_type=code&client_id=${CLIENT_ID}&redirect_uri=${REDIRECT_URI}`;
  res.redirect(url);
});

// 3️⃣ Callback para obtener el access token
app.get("/callback", async (req, res) => {
  const { code } = req.query;
  if (!code) return res.status(400).send("Falta parámetro code");

  try {
    const body = new URLSearchParams({
      grant_type: "authorization_code",
      client_id: CLIENT_ID,
      client_secret: CLIENT_SECRET,
      code,
      redirect_uri: REDIRECT_URI
    });

    const response = await axios.post("https://api.mercadolibre.com/oauth/token", body, {
      headers: { "Content-Type": "application/x-www-form-urlencoded" }
    });

    res.json(response.data);
  } catch (e) {
    console.error(e.response?.data || e.message);
    res.status(500).json(e.response?.data || { error: e.message });
  }
});

// 4️⃣ Ruta para refrescar el token
app.get("/refresh", async (req, res) => {
  const { refresh_token } = req.query;
  if (!refresh_token) return res.status(400).send("Falta parámetro refresh_token");

  try {
    const body = new URLSearchParams({
      grant_type: "refresh_token",
      client_id: CLIENT_ID,
      client_secret: CLIENT_SECRET,
      refresh_token
    });

    const response = await axios.post("https://api.mercadolibre.com/oauth/token", body, {
      headers: { "Content-Type": "application/x-www-form-urlencoded" }
    });

    res.json(response.data);
  } catch (e) {
    console.error(e.response?.data || e.message);
    res.status(500).json(e.response?.data || { error: e.message });
  }
});

module.exports = app;
