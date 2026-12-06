
const pool = require('../config/database');

// GET - Consultar todos os hóspedes
exports.listarHospedes = async (req, res) => {
    try {
        const [hospedes] = await pool.query(
            'SELECT * FROM Hospedes'
        );
        res.json(hospedes);
    } catch (erro) {
        console.error(erro);
        res.status(500).json({ erro: 'Erro ao consultar hóspedes.' });
    }
};

// GET - Consultar um hóspede pelo ID
exports.obterHospede = async (req, res) => {
    try {
        const [hospedes] = await pool.query(
            'SELECT * FROM Hospedes WHERE id_hospede = ?',
            [req.params.id]
        );

        if (hospedes.length === 0) {
            return res.status(404).json({ erro: 'Hóspede não encontrado.' });
        }

        res.json(hospedes[0]);
    } catch (erro) {
        console.error(erro);
        res.status(500).json({ erro: 'Erro ao consultar hóspede.' });
    }
};

// POST - Criar um hóspede
exports.criarHospede = async (req, res) => {
    try {
        const { nome, email, telefone, nacionalidade } = req.body;

        if (!nome || !email) {
            return res.status(400).json({
                erro: 'Nome e email são obrigatórios.'
            });
        }

        const [resultado] = await pool.query(
            'INSERT INTO Hospedes (nome, email, telefone, nacionalidade) VALUES (?, ?, ?, ?)',
            [nome, email, telefone || null, nacionalidade || null]
        );

        res.status(201).json({
            mensagem: 'Hóspede criado com sucesso!',
            id_hospede: resultado.insertId
        });
    } catch (erro) {
        console.error(erro);

        if (erro.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ erro: 'Este email já está registado.' });
        }

        res.status(500).json({ erro: 'Erro ao criar hóspede.' });
    }
};

// PUT - Atualizar um hóspede
exports.atualizarHospede = async (req, res) => {
    try {
        const { nome, email, telefone, nacionalidade } = req.body;

        if (!nome || !email) {
            return res.status(400).json({
                erro: 'Nome e email são obrigatórios.'
            });
        }

        const [resultado] = await pool.query(
            `UPDATE Hospedes
             SET nome = ?, email = ?, telefone = ?, nacionalidade = ?
             WHERE id_hospede = ?`,
            [nome, email, telefone || null, nacionalidade || null, req.params.id]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({ erro: 'Hóspede não encontrado.' });
        }

        res.json({ mensagem: 'Hóspede atualizado com sucesso!' });
    } catch (erro) {
        console.error(erro);

        if (erro.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ erro: 'Este email já está registado.' });
        }

        res.status(500).json({ erro: 'Erro ao atualizar hóspede.' });
    }
};


// DELETE - Eliminar um hóspede
exports.eliminarHospede = async (req, res) => {
    try {
        const [resultado] = await pool.query(
            'DELETE FROM Hospedes WHERE id_hospede = ?',
            [req.params.id]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                erro: 'Hóspede não encontrado.'
            });
        }

        res.json({
            mensagem: 'Hóspede eliminado com sucesso!'
        });

    } catch (erro) {
        console.error(erro);

        if (erro.code === 'ER_ROW_IS_REFERENCED_2') {
            return res.status(409).json({
                erro: 'Não foi possível eliminar o hóspede. Pode ter reservas associadas.'
            });
        }

        res.status(500).json({
            erro: 'Erro interno ao eliminar hóspede.'
        });
    }
};

