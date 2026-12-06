
const pool = require('../config/database');

const estadosValidos = [
    'Pendente',
    'Confirmada',
    'Concluida',
    'Cancelada'
];

// Verificar datas
function datasValidas(entrada, saida) {
    return /^\d{4}-\d{2}-\d{2}$/.test(entrada || '') &&
           /^\d{4}-\d{2}-\d{2}$/.test(saida || '') &&
           entrada < saida &&
           !Number.isNaN(Date.parse(entrada)) &&
           !Number.isNaN(Date.parse(saida));
}

// Verificar se o quarto está livre nas datas
async function verificarDisponibilidade(id_quarto, entrada, saida, id_reserva = 0) {
    const [reservas] = await pool.query(
        `SELECT id_reserva
         FROM Reservas
         WHERE id_quarto = ?
         AND id_reserva <> ?
         AND estado <> 'Cancelada'
         AND data_entrada < ?
         AND data_saida > ?`,
        [id_quarto, id_reserva, saida, entrada]
    );

    return reservas.length === 0;
}

// Calcular valor total da reserva
async function calcularValor(id_quarto, entrada, saida) {
    const [quartos] = await pool.query(
        'SELECT preco_noite FROM Quartos WHERE id_quarto = ?',
        [id_quarto]
    );

    if (quartos.length === 0) {
        return null;
    }

    const noites = (Date.parse(saida + 'T00:00:00Z') -
                    Date.parse(entrada + 'T00:00:00Z')) / 86400000;

    return Number((Number(quartos[0].preco_noite) * noites).toFixed(2));
}

// GET - Listar reservas
exports.listarReservas = async (req, res) => {
    try {
        const [reservas] = await pool.query(`
            SELECT r.*, h.nome AS nome_hospede,
                   q.numero AS numero_quarto
            FROM Reservas r
            JOIN Hospedes h ON r.id_hospede = h.id_hospede
            JOIN Quartos q ON r.id_quarto = q.id_quarto
            ORDER BY r.data_entrada
        `);

        res.json(reservas);
    } catch (erro) {
        console.error(erro);
        res.status(500).json({ erro: 'Erro ao consultar reservas.' });
    }
};

// GET - Consultar reserva por ID
exports.obterReserva = async (req, res) => {
    try {
        const [reservas] = await pool.query(
            'SELECT * FROM Reservas WHERE id_reserva = ?',
            [req.params.id]
        );

        if (reservas.length === 0) {
            return res.status(404).json({ erro: 'Reserva não encontrada.' });
        }

        res.json(reservas[0]);
    } catch (erro) {
        console.error(erro);
        res.status(500).json({ erro: 'Erro ao consultar reserva.' });
    }
};

// POST - Criar reserva
exports.criarReserva = async (req, res) => {
    try {
        const {
            id_hospede,
            id_quarto,
            data_entrada,
            data_saida,
            estado
        } = req.body;

        if (
            !Number.isInteger(id_hospede) || id_hospede < 1 ||
            !Number.isInteger(id_quarto) || id_quarto < 1 ||
            !datasValidas(data_entrada, data_saida) ||
            (estado !== undefined && !estadosValidos.includes(estado))
        ) {
            return res.status(400).json({ erro: 'Dados da reserva inválidos.' });
        }

        const estadoReserva = estado || 'Pendente';

        if (estadoReserva !== 'Cancelada') {
            const disponivel = await verificarDisponibilidade(
                id_quarto, data_entrada, data_saida
            );

            if (!disponivel) {
                return res.status(409).json({
                    erro: 'O quarto já tem uma reserva para essas datas.'
                });
            }
        }

        const valor = await calcularValor(
            id_quarto, data_entrada, data_saida
        );

        if (valor === null) {
            return res.status(404).json({ erro: 'Quarto não encontrado.' });
        }

        const [resultado] = await pool.query(
            `INSERT INTO Reservas
             (id_hospede, id_quarto, data_entrada, data_saida, estado, valor_total)
             VALUES (?, ?, ?, ?, ?, ?)`,
            [
                id_hospede,
                id_quarto,
                data_entrada,
                data_saida,
                estadoReserva,
                valor
            ]
        );

        res.status(201).json({
            mensagem: 'Reserva criada com sucesso!',
            id_reserva: resultado.insertId,
            valor_total: valor
        });
    } catch (erro) {
        console.error(erro);

        if (erro.code === 'ER_NO_REFERENCED_ROW_2') {
            return res.status(400).json({
                erro: 'O hóspede ou o quarto indicado não existe.'
            });
        }

        res.status(500).json({ erro: 'Erro ao criar reserva.' });
    }
};

// PUT - Atualizar reserva
exports.atualizarReserva = async (req, res) => {
    try {
        const {
            id_hospede,
            id_quarto,
            data_entrada,
            data_saida,
            estado
        } = req.body;

        if (
            !Number.isInteger(id_hospede) || id_hospede < 1 ||
            !Number.isInteger(id_quarto) || id_quarto < 1 ||
            !datasValidas(data_entrada, data_saida) ||
            !estadosValidos.includes(estado)
        ) {
            return res.status(400).json({ erro: 'Dados da reserva inválidos.' });
        }

        const [existente] = await pool.query(
            'SELECT id_reserva FROM Reservas WHERE id_reserva = ?',
            [req.params.id]
        );

        if (existente.length === 0) {
            return res.status(404).json({ erro: 'Reserva não encontrada.' });
        }

        if (estado !== 'Cancelada') {
            const disponivel = await verificarDisponibilidade(
                id_quarto,
                data_entrada,
                data_saida,
                Number(req.params.id)
            );

            if (!disponivel) {
                return res.status(409).json({
                    erro: 'O quarto já tem uma reserva para essas datas.'
                });
            }
        }

        const valor = await calcularValor(
            id_quarto, data_entrada, data_saida
        );

        if (valor === null) {
            return res.status(404).json({ erro: 'Quarto não encontrado.' });
        }

        const [resultado] = await pool.query(
            `UPDATE Reservas
             SET id_hospede = ?, id_quarto = ?, data_entrada = ?,
                 data_saida = ?, estado = ?, valor_total = ?
             WHERE id_reserva = ?`,
            [
                id_hospede,
                id_quarto,
                data_entrada,
                data_saida,
                estado,
                valor,
                req.params.id
            ]
        );

        res.json({
            mensagem: 'Reserva atualizada com sucesso!',
            valor_total: valor
        });
    } catch (erro) {
        console.error(erro);

        if (erro.code === 'ER_NO_REFERENCED_ROW_2') {
            return res.status(400).json({
                erro: 'O hóspede ou o quarto indicado não existe.'
            });
        }

        res.status(500).json({ erro: 'Erro ao atualizar reserva.' });
    }
};

// DELETE - Eliminar reserva
exports.eliminarReserva = async (req, res) => {
    try {
        const [resultado] = await pool.query(
            'DELETE FROM Reservas WHERE id_reserva = ?',
            [req.params.id]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({ erro: 'Reserva não encontrada.' });
        }

        res.json({ mensagem: 'Reserva eliminada com sucesso!' });
    } catch (erro) {
        console.error(erro);
        res.status(500).json({ erro: 'Erro ao eliminar reserva.' });
    }
};
