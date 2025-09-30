const oracledb = require('oracledb');
const { getPublicIP, callDynamicProcedure } = require('../../utils/procedureUtils');

// GET /api/procedure 핸들러
const getProcedureHandler = async (req, res) => {
  try {
    const ip = await getPublicIP();
    const IN_PTNO = req.query.ptno;
    const paramValues = {
      IN_PTNO,
      IP_IN: ip,
      OUT_CURSOR: { dir: oracledb.BIND_OUT, type: oracledb.CURSOR }
    };
    const rows = await callDynamicProcedure('getUser', paramValues);
    res.json({ success: true, ip, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// POST /api/setuser 핸들러
const setUserHandler = async (req, res) => {
  try {
    const { IN_PTNO, IN_WKID } = req.body; // 프론트에서 보내는 값
    const paramValues = {
      IN_PTNO,
      IN_WKID,
      IO_ERRYN: { dir: oracledb.BIND_INOUT, type: oracledb.STRING, val: '' },
      IO_ERRMSG: { dir: oracledb.BIND_INOUT, type: oracledb.STRING, val: '' }
    };
    const result = await callDynamicProcedure('setUser', paramValues);
    res.json({ success: true, data: result });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

module.exports = {
  getProcedureHandler,
  setUserHandler
};
