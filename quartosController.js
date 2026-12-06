
const pool = require('../config/database');

// GET - Listar todos os quartos
exports.listarQuartos = async (req, res) => {
    try {
        const [quartos] = await pool.query(`
            SELECT q.*, t.nome AS tipo_quarto
            FROM Quartos q
            JOIN Tipos_Quarto t ON q.id_tipo = t.id_tipo
            ORDER BY q.numero
        `);

        res.json(quartos);
    } catch (erro) {
        console.error(erro);
        res.status(500).json({ erro: 'Erro ao consultar quartos.' });
    }
};

// GET - Consultar quarto pelo ID
exports.obterQuarto = async (req, res) => {
    try {
        const [quartos] = await pool.query(
            'SELECT * FROM Quartos WHERE id_quarto = ?',
            [req.params.id]
        );

        if (quartos.length === 0) {
            return res.status(404).json({ erro: 'Quarto não encontrado.' });
        }

        res.json(quartos[0]);
    } catch (erro) {
        console.error(erro);
        res.status(500).json({ erro: 'Erro ao consultar quarto.' });
    }
};

// POST - Criar quarto
exports.criarQuarto = async (req, res) => {
    try {
        const { numero, andar, preco_noite, estado, id_tipo } = req.body;

        const estadosValidos = ['Disponivel', 'Ocupado', 'Manutencao'];

        if (
            !Number.isInteger(numero) || numero < 1 || numero > 65535 ||
            !Number.isInteger(andar) || andar < 0 || andar > 255 ||
            typeof preco_noite !== 'number' || !Number.isFinite(preco_noite) || preco_noite < 0 ||
            !Number.isInteger(id_tipo) || id_tipo < 1 ||
            (estado !== undefined && !estadosValidos.includes(estado))
        ) {
            return res.status(400).json({
                erro: 'Dados inválidos. Verifica número, andar, preço, estado e id_tipo.'
            });
        }

        const [resultado] = await pool.query(
            `INSERT INTO Quartos
             (numero, andar, preco_noite, estado, id_tipo)
             VALUES (?, ?, ?, ?, ?)`,
            [numero, andar, preco_noite, estado || 'Disponivel', id_tipo]
        );

        res.status(201).json({
            mensagem: 'Quarto criado com sucesso!',
            id_quarto: resultado.insertId
        });
    } catch (erro) {
        console.error(erro);

        if (erro.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ erro: 'Esse número de quarto já existe.' });
        }

        if (erro.code === 'ER_NO_REFERENCED_ROW_2') {
            return res.status(400).json({ erro: 'O tipo de quarto indicado não existe.' });
        }

        res.status(500).json({ erro: 'Erro ao criar quarto.' });
    }
};

// PUT - Atualizar quarto
exports.atualizarQuarto = async (req, res) => {
    try {
        const { numero, andar, preco_noite, estado, id_tipo } = req.body;

        const estadosValidos = ['Disponivel', 'Ocupado', 'Manutencao'];

        if (
            !Number.isInteger(numero) || numero < 1 || numero > 65535 ||
            !Number.isInteger(andar) || andar < 0 || andar > 255 ||
            typeof preco_noite !== 'number' || !Number.isFinite(preco_noite) || preco_noite < 0 ||
            !Number.isInteger(id_tipo) || id_tipo < 1 ||
            !estadosValidos.includes(estado)
        ) {
            return res.status(400).json({ erro: 'Dados inválidos.' });
        }

        const [resultado] = await pool.query(
            `UPDATE Quartos
             SET numero = ?, andar = ?, preco_noite = ?, estado = ?, id_tipo = ?
             WHERE id_quarto = ?`,
            [numero, andar, preco_noite, estado, id_tipo, req.params.id]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({ erro: 'Quarto não encontrado.' });
        }

        res.json({ mensagem: 'Quarto atualizado com sucesso!' });
    } catch (erro) {
        console.error(erro);

        if (erro.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ erro: 'Esse número de quarto já existe.' });
        }

        if (erro.code === 'ER_NO_REFERENCED_ROW_2') {
            return res.status(400).json({ erro: 'O tipo de quarto indicado não existe.' });
        }

        res.status(500).json({ erro: 'Erro ao atualizar quarto.' });
    }
};



 // DELETE - Eliminar quarto
exports.eliminarQuarto = async (req, res) => {
    try {
        const [resultado] = await pool.query(
            'DELETE FROM Quartos WHERE id_quarto = ?',
            [req.params.id]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                erro: 'Quarto não encontrado.'
            });
        }

        res.json({
            mensagem: 'Quarto eliminado com sucesso!'
        });

    } catch (erro) {
        console.error(erro);

        if (erro.code === 'ER_ROW_IS_REFERENCED_2') {
            return res.status(409).json({
                erro: 'Não foi possível eliminar o quarto. Pode ter reservas associadas.'
            });
        }

        res.status(500).json({
            erro: 'Erro interno ao eliminar quarto.'
        });
    }
};

