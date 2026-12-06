
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const YAML = require('yaml');
const swaggerUi = require('swagger-ui-express');

const pool = require('./config/database');

const hospedesRoutes = require('./routes/hospedes');
const tiposQuartoRoutes = require('./routes/tiposQuarto');
const quartosRoutes = require('./routes/quartos');
const reservasRoutes = require('./routes/reservas');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Documentação Swagger
const caminhoSwagger = path.join(__dirname, 'openapi.yaml');
const swaggerDocument = YAML.parse(
    fs.readFileSync(caminhoSwagger, 'utf8')
);

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// Rotas da API
app.use('/api/hospedes', hospedesRoutes);
app.use('/api/tipos-quarto', tiposQuartoRoutes);
app.use('/api/quartos', quartosRoutes);
app.use('/api/reservas', reservasRoutes);

// Rota inicial
app.get('/', (req, res) => {
    res.json({
        mensagem: 'API do Sistema de Gestão de Hotel a funcionar!'
    });
});

// Testar ligação à base de dados
app.get('/teste-bd', async (req, res) => {
    try {
        const [resultado] = await pool.query(
            'SELECT DATABASE() AS base_de_dados'
        );

        res.json({
            mensagem: 'Ligação ao MySQL realizada com sucesso!',
            base_de_dados: resultado[0].base_de_dados
        });
    } catch (erro) {
        console.error('Erro na ligação à base de dados:', erro);

        res.status(500).json({
            erro: 'Não foi possível ligar à base de dados.'
        });
    }
});

// Rota de teste do Swagger
app.get('/teste-swagger', (req, res) => {
    res.json({
        mensagem: 'A rota de teste está a funcionar!'
    });
});

// Iniciar servidor
const PORT = process.env.PORT || 3000;

const server = app.listen(PORT, () => {
    console.log(`SERVIDOR ATIVO EM http://localhost:${PORT}`);
    console.log(`DOCUMENTAÇÃO SWAGGER EM http://localhost:${PORT}/api-docs`);
});

server.on('error', (erro) => {
    console.error('Erro ao iniciar o servidor:', erro);
});

