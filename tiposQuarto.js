
const express = require('express');
const router = express.Router();

const tiposController = require('../controllers/tiposQuartoController');

router.get('/', tiposController.listarTipos);
router.get('/:id', tiposController.obterTipo);
router.post('/', tiposController.criarTipo);
router.put('/:id', tiposController.atualizarTipo);
router.delete('/:id', tiposController.eliminarTipo);

module.exports = router;
