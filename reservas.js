
const express = require('express');
const router = express.Router();

const reservasController = require('../controllers/reservasController');

router.get('/', reservasController.listarReservas);
router.get('/:id', reservasController.obterReserva);
router.post('/', reservasController.criarReserva);
router.put('/:id', reservasController.atualizarReserva);
router.delete('/:id', reservasController.eliminarReserva);

module.exports = router;
