
const express = require('express');
const router = express.Router();

const quartosController = require('../controllers/quartosController');

router.get('/', quartosController.listarQuartos);
router.get('/:id', quartosController.obterQuarto);
router.post('/', quartosController.criarQuarto);
router.put('/:id', quartosController.atualizarQuarto);
router.delete('/:id', quartosController.eliminarQuarto);

module.exports = router;
