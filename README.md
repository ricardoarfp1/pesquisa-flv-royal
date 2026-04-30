# PESQUISA FLV — SUPERMERCADO ROYAL

Sistema completo de pesquisa de campo + dashboard + sincronização com banco de dados.

## SETUP RÁPIDO

### 1. Instalar Node.js
```bash
# Ubuntu/Debian
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# macOS (com Homebrew)
brew install node
```

### 2. Clonar e instalar dependências
```bash
cd pesquisa-flv-server
npm install
```

### 3. Rodar o servidor
```bash
npm start
```

Acessar em: **http://localhost:3000**

---

## DEPLOY NA INTERNET

### Opção A: Railway (Recomendado - Gratuito)

1. Criar conta em https://railway.app
2. Criar novo projeto → escolher "Deploy from GitHub"
3. Conectar repositório GitHub
4. Railway faz deploy automático
5. A URL fica algo como: `https://seu-projeto.railway.app`

### Opção B: Render.com

1. Criar conta em https://render.com
2. Criar "New Web Service"
3. Conectar repositório GitHub
4. Configurar:
   - **Build Command:** `npm install`
   - **Start Command:** `node server.js`
5. Deploy automático

### Opção C: Heroku (legado)

```bash
heroku create seu-projeto-flv
heroku git:remote -a seu-projeto-flv
git push heroku main
```

### Opção D: Seu próprio servidor (VPS)

```bash
# SSH no servidor
ssh root@seu-ip

# Instalar Node
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Clonar projeto
git clone seu-repositorio
cd pesquisa-flv-server
npm install

# Instalar PM2 (mantém rodando)
npm install -g pm2
pm2 start server.js --name pesquisa-flv
pm2 save

# Acessar em: http://seu-ip:3000
```

---

## ENDPOINTS DA API

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | `/api/pesquisas` | Listar todas as pesquisas |
| POST | `/api/pesquisas` | Salvar nova pesquisa |
| GET | `/api/dashboard` | Dados consolidados do dashboard |
| GET | `/api/exportar-csv` | Exportar tudo em CSV |

### Exemplo POST:
```javascript
fetch('/api/pesquisas', {
  method: 'POST',
  headers: {'Content-Type': 'application/json'},
  body: JSON.stringify({
    comprou_flv: true,
    origem: ['Hábito', 'Vi o encarte'],
    veio_por_oferta: 'sim',
    viu_encarte: 'dentro',
    ...
  })
})
```

---

## ESTRUTURA DO PROJETO

```
pesquisa-flv-server/
├── server.js              # Servidor Express + API
├── package.json           # Dependências
├── pesquisas.db           # Banco SQLite (criado automaticamente)
├── public/
│   └── index.html         # Interface web
└── README.md              # Este arquivo
```

---

## BANCO DE DADOS

SQLite3 é usado por padrão. Para usar PostgreSQL ou MySQL:

1. Instalar biblioteca:
   ```bash
   npm install pg  # Para PostgreSQL
   npm install mysql2  # Para MySQL
   ```

2. Modificar `server.js` para conectar ao banco remoto

---

## PRÓXIMOS PASSOS

- [ ] Implementar autenticação (login/senha)
- [ ] Integrar com Google Sheets para sincronização
- [ ] Adicionar gráficos em tempo real no dashboard
- [ ] Exportação automática para Excel
- [ ] App mobile com React Native

---

## SUPORTE

Contato: Ricardo Pinto — Valor Soluções Empresariais
