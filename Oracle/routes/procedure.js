const express = require('express');
const router = express.Router();
const oracledb = require('oracledb');
const { getConnection } = require('../db');
const fs = require('fs');
const https = require('https');
const xml2js = require('xml2js');

// 실제 IP 가져오기 (Promise 버전)
function getPublicIP() {
  return new Promise((resolve, reject) => {
    https.get('https://api.ipify.org?format=json', (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const ip = JSON.parse(data).ip;
          resolve(ip);
        } catch (e) {
          reject(e);
        }
      });
    }).on('error', reject);
  });
}

// procedures.xml에서 프로시저 정보 읽기
async function getProcedureInfo(procName) {
  const xml = fs.readFileSync(__dirname + '/../XML/procedures.xml', 'utf-8');
  const result = await xml2js.parseStringPromise(xml);
  const proc = result.procedures.procedure.find(p => p.$.name === procName);
  if (!proc) throw new Error('프로시저 정보 없음');
  return {
    package: proc.package[0],
    proc: proc.proc[0],
    params: proc.params[0].split(',').map(s => s.trim())
  };
}

// DB 커넥션 생성 함수는 db.js에서 import

// 동적으로 쿼리 생성 및 실행
async function callDynamicProcedure(procName, paramValues) {
  const info = await getProcedureInfo(procName);
  const paramPlaceholders = info.params.map(p => `:${p}`).join(', ');
  const sql = `BEGIN ${info.package}.${info.proc}(${paramPlaceholders}); END;`;
  let connection;
  try {
    connection = await getConnection();
    const result = await connection.execute(sql, paramValues);
    if (result.outBinds && result.outBinds.OUT_CURSOR) {
      const resultSet = result.outBinds.OUT_CURSOR;
      const rows = await resultSet.getRows();
      await resultSet.close();
      return rows;
    }
    return result.outBinds || result;
  } finally {
    if (connection) await connection.close();
  }
}

// GET /api/procedure
router.get('/procedure', async (req, res) => {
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
});

router.post('/setuser', async (req, res) => {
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
});

module.exports = router;
