
const pool = require('../config/database');

// GET - Listar tipos de quarto
exports.listarTipos = async (req, res) => {
    try {
        const [tipos] = await pool.query(
            'SELECT * FROM Tipos_Quarto'
        );
        res.json(tipos);
    } catch (erro) {
        console.error(erro);
        res.status(500).json({ erro: 'Erro ao consultar tipos de quarto.' });
    }
};

// GET - Consultar tipo pelo ID
exports.obterTipo = async (req, res) => {
    try {
        const [tipos] = await pool.query(
            'SELECT * FROM Tipos_Quarto WHERE id_tipo = ?',
            [req.params.id]
        );

        if (tipos.length === 0) {
            return res.status(404).json({ erro: 'Tipo de quarto não encontrado.' });
        }

        res.json(tipos[0]);
    } catch (erro) {
        console.error(erro);
        res.status(500).json({ erro: 'Erro ao consultar tipo de quarto.' });
    }
};

// POST - Criar tipo de quarto
exports.criarTipo = async (req, res) => {
    try {
        const { nome, capacidade, descricao } = req.body;

        if (!nome || !Number.isInteger(capacidade) || capacidade < 1 || capacidade > 255) {
            return res.status(400).json({
                erro: 'Nome e capacidade válida são obrigatórios.'
            });
        }

        const [resultado] = await pool.query(
            'INSERT INTO Tipos_Quarto (nome, capacidade, descricao) VALUES (?, ?, ?)',
            [nome, capacidade, descricao || null]
        );

        res.status(201).json({
            mensagem: 'Tipo de quarto criado com sucesso!',
            id_tipo: resultado.insertId
        });
    } catch (erro) {
        console.error(erro);
        res.status(500).json({ erro: 'Erro ao criar tipo de quarto.' });
    }
};

// PUT - Atualizar tipo de quarto
exports.atualizarTipo = async (req, res) => {
    try {
        const { nome, capacidade, descricao } = req.body;

        if (!nome || !Number.isInteger(capacidade) || capacidade < 1 || capacidade > 255) {
            return res.status(400).json({
                erro: 'Nome e capacidade válida são obrigatórios.'
            });
        }

        const [resultado] = await pool.query(
            `UPDATE Tipos_Quarto
             SET nome = ?, capacidade = ?, descricao = ?
             WHERE id_tipo = ?`,
            [nome, capacidade, descricao || null, req.params.id]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({ erro: 'Tipo de quarto não encontrado.' });
        }

        res.json({ mensagem: 'Tipo de quarto atualizado com sucesso!' });
    } catch (erro) {
        console.error(erro);
        res.status(500).json({ erro: 'Erro ao atualizar tipo de quarto.' });
    }
};


// DELETE - Eliminar tipo de quarto
exports.eliminarTipo = async (req, res) => {
    try {
        const [resultado] = await pool.query(
            'DELETE FROM Tipos_Quarto WHERE id_tipo = ?',
            [req.params.id]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                erro: 'Tipo de quarto não encontrado.'
            });
        }

        res.json({
            mensagem: 'Tipo de quarto eliminado com sucesso!'
        });

    } catch (erro) {
        console.error(erro);

        // Erro de chave estrangeira
        if (erro.code === 'ER_ROW_IS_REFERENCED_2') {
            return res.status(409).json({
                erro: 'Não foi possível eliminar o tipo de quarto. Pode ter quartos associados.'
            });
        }

        res.status(500).json({
            erro: 'Erro interno ao eliminar tipo de quarto.'
        });
    }
};

