import express from 'express';
import cors from 'cors';
import sqlite3 from 'sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(join(__dirname, 'public')));

// ── DATABASE ──────────────────────────────────────────────────────────────────
const db = new sqlite3.Database(join(__dirname, 'pesquisas.db'), (err) => {
  if (err) console.error('DB Error:', err);
  else console.log('✓ Banco de dados conectado');
});

db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS pesquisas (
    id INTEGER PRIMARY KEY,
    data_hora TEXT,
    dia TEXT,
    comprou_flv BOOLEAN,
    origem TEXT,
    veio_por_oferta TEXT,
    viu_encarte TEXT,
    canal_encarte TEXT,
    encarte_influenciou TEXT,
    comprou_item_encarte TEXT,
    item_comprado TEXT,
    achou_tudo TEXT,
    produto_falta TEXT,
    percepcao_preco INTEGER,
    concorrente_ref TEXT,
    produto_caro TEXT,
    risco_troca TEXT,
    voltaria TEXT,
    dor_principal TEXT,
    dores TEXT,
    notas_preco INTEGER,
    notas_qualidade INTEGER,
    notas_organizacao INTEGER,
    notas_variedade INTEGER,
    nota_media_flv REAL,
    indicaria TEXT,
    influencia_encarte BOOLEAN,
    risco_perda BOOLEAN
  )`);
});

// ── API ENDPOINTS ────────────────────────────────────────────────────────────
app.get('/api/pesquisas', (req, res) => {
  db.all('SELECT * FROM pesquisas ORDER BY data_hora DESC', (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows || []);
  });
});

app.post('/api/pesquisas', (req, res) => {
  const p = req.body;
  const vals = [
    new Date().toISOString(),
    new Date().toLocaleDateString('pt-BR', { weekday: 'long' }),
    p.comprou_flv,
    p.origem?.join('|') || '',
    p.veio_por_oferta || '',
    p.viu_encarte || '',
    p.canal_encarte?.join('|') || '',
    p.encarte_influenciou || '',
    p.comprou_item_encarte || '',
    p.item_comprado || '',
    p.achou_tudo || '',
    p.produto_falta || '',
    p.percepcao_preco,
    p.concorrente_ref || '',
    p.produto_caro || '',
    p.risco_troca || '',
    p.voltaria || '',
    p.dor_principal || '',
    p.dores?.join('|') || '',
    p.notas?.preco || null,
    p.notas?.qualidade || null,
    p.notas?.organizacao || null,
    p.notas?.variedade || null,
    p.nota_media_flv || null,
    p.indicaria || '',
    p.influencia_encarte || false,
    p.risco_perda || false
  ];

  const sql = `INSERT INTO pesquisas (
    data_hora, dia, comprou_flv, origem, veio_por_oferta, viu_encarte, canal_encarte,
    encarte_influenciou, comprou_item_encarte, item_comprado, achou_tudo, produto_falta,
    percepcao_preco, concorrente_ref, produto_caro, risco_troca, voltaria, dor_principal,
    dores, notas_preco, notas_qualidade, notas_organizacao, notas_variedade, nota_media_flv,
    indicaria, influencia_encarte, risco_perda
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

  db.run(sql, vals, function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ id: this.lastID, success: true });
  });
});

app.get('/api/dashboard', (req, res) => {
  db.all('SELECT * FROM pesquisas WHERE comprou_flv = 1', (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    
    const data = {
      total: rows?.length || 0,
      viu_encarte: rows?.filter(r => r.viu_encarte && r.viu_encarte !== 'nao').length || 0,
      influenciou: rows?.filter(r => r.encarte_influenciou === 'sim').length || 0,
      comprou_item: rows?.filter(r => r.comprou_item_encarte === 'sim').length || 0,
      notas: rows?.map(r => r.nota_media_flv).filter(v => v) || [],
      percepcao_preco: [0, 0, 0, 0],
      dores: {},
      risco_alto: rows?.filter(r => r.risco_troca === 'Sim, trocaria sem hesitar').length || 0,
      risco_medio: rows?.filter(r => r.risco_troca === 'Talvez, dependendo do preço').length || 0
    };
    
    rows?.forEach(r => {
      if (r.percepcao_preco !== null) data.percepcao_preco[r.percepcao_preco]++;
      (r.dores || '').split('|').filter(Boolean).forEach(d => {
        data.dores[d] = (data.dores[d] || 0) + 1;
      });
    });
    
    res.json(data);
  });
});

app.get('/api/exportar-csv', (req, res) => {
  db.all('SELECT * FROM pesquisas ORDER BY data_hora DESC', (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    
    const headers = ['Data/Hora', 'Comprou FLV', 'Origem', 'Veio Oferta', 'Viu Encarte', 'Canal', 'Encarte Influenciou', 'Comprou Item', 'Item', 'Achou Tudo', 'Produto Falta', 'Percepção Preço', 'Concorrente Ref', 'Produto Caro', 'Risco Troca', 'Voltaria', 'Dor Principal', 'Dores', 'Nota Média', 'Indicaria', 'Nota Preço', 'Nota Qualidade', 'Nota Organização', 'Nota Variedade'];
    
    const csv = [headers.join(','), ...rows.map(r => [
      r.data_hora,
      r.comprou_flv ? 'Sim' : 'Não',
      r.origem,
      r.veio_por_oferta,
      r.viu_encarte,
      r.canal_encarte,
      r.encarte_influenciou,
      r.comprou_item_encarte,
      r.item_comprado,
      r.achou_tudo,
      r.produto_falta,
      r.percepcao_preco,
      r.concorrente_ref,
      r.produto_caro,
      r.risco_troca,
      r.voltaria,
      r.dor_principal,
      r.dores,
      r.nota_media_flv,
      r.indicaria,
      r.notas_preco,
      r.notas_qualidade,
      r.notas_organizacao,
      r.notas_variedade
    ].map(v => `"${(v || '').toString().replace(/"/g, '""')}"`).join(','))].join('\n');
    
    res.header('Content-Type', 'text/csv; charset=utf-8');
    res.header('Content-Disposition', 'attachment; filename="pesquisas_flv.csv"');
    res.send(csv);
  });
});

app.listen(PORT, () => {
  console.log(`✓ Servidor rodando em http://localhost:${PORT}`);
});
