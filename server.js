const express = require('express');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// Servir arquivos estáticos da raiz
app.use(express.static(__dirname));

// Rota principal - menu
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'menu.html'));
});

// API de estatísticas (substitui a Netlify Function)
const STORE = path.join(__dirname, 'tmp', 'jogo_stats.json');

function lerDados() {
  try { return JSON.parse(fs.readFileSync(STORE, 'utf8')); } catch(e) { return null; }
}
function salvarDados(d) {
  try {
    const dir = path.dirname(STORE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(STORE, JSON.stringify(d));
  } catch(e) {}
}

app.post('/api/stats', (req, res) => {
  try {
    const hoje = new Date().toISOString().split('T')[0];
    let data = lerDados() || { visitas_total: 0, visitas_hoje: 0, usuarios_ativos: 0, relatorios_emitidos: 0, data_registro: hoje };

    if (data.data_registro !== hoje) {
      data.visitas_hoje = 0;
      data.data_registro = hoje;
    }
    data.visitas_total = (data.visitas_total || 0) + 1;
    data.visitas_hoje = (data.visitas_hoje || 0) + 1;
    data.usuarios_ativos = Math.max(data.usuarios_ativos || 0, Math.round(data.visitas_total / 50) + 1);
    salvarDados(data);

    res.json({
      visitas_total: data.visitas_total || 0,
      visitas_hoje: data.visitas_hoje || 0,
      usuarios_ativos: data.usuarios_ativos || 0,
      relatorios_emitidos: data.relatorios_emitidos || 0,
    });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.get('/api/stats', (req, res) => {
  try {
    const data = lerDados() || { visitas_total: 0, visitas_hoje: 0, usuarios_ativos: 0, relatorios_emitidos: 0 };
    res.json(data);
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});
