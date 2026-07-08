const fs = require('fs');
const STORE = '/tmp/jogo_stats.json';

function lerDados() {
  try { return JSON.parse(fs.readFileSync(STORE, 'utf8')); } catch(e) { return null; }
}
function salvarDados(d) {
  try { fs.writeFileSync(STORE, JSON.stringify(d)); } catch(e) {}
}

exports.handler = async (event) => {
  const headers = {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  };

  if (event.httpMethod === 'OPTIONS') return { statusCode: 204, headers, body: '' };

  try {
    const hoje = new Date().toISOString().split('T')[0];
    let data = lerDados() || { visitas_total:0, visitas_hoje:0, usuarios_ativos:0, relatorios_emitidos:0, data_registro:hoje };

    if (event.httpMethod === 'POST') {
      if (data.data_registro !== hoje) { data.visitas_hoje = 0; data.data_registro = hoje; }
      data.visitas_total = (data.visitas_total || 0) + 1;
      data.visitas_hoje = (data.visitas_hoje || 0) + 1;
      data.usuarios_ativos = Math.max(data.usuarios_ativos || 0, Math.round(data.visitas_total / 50) + 1);
      salvarDados(data);
    }

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        visitas_total: data.visitas_total || 0,
        visitas_hoje: data.visitas_hoje || 0,
        usuarios_ativos: data.usuarios_ativos || 0,
        relatorios_emitidos: data.relatorios_emitidos || 0,
      }),
    };
  } catch (err) {
    return { statusCode: 500, headers, body: JSON.stringify({ erro: err.message }) };
  }
};
