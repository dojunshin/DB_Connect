const express = require('express');
const router = express.Router();
const { getProcedureHandler, setUserHandler } = require('./handlers/procedureHandlers');

// GET /api/procedure
router.get('/procedure', getProcedureHandler);

// POST /api/setuser
router.post('/setuser', setUserHandler);

module.exports = router;
