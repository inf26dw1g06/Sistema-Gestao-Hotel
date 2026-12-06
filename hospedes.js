
const express = require('express');
const router = express.Router();

const hospedesController = require('../controllers/hospedesController');

router.get('/', hospedesController.listarHospedes);
router.get('/:id', hospedesController.obterHospede);
router.post('/', hospedesController.criarHospede);
router.put('/:id', hospedesController.atualizarHospede);
router.delete('/:id', hospedesController.eliminarHospede);

module.exports = router;
