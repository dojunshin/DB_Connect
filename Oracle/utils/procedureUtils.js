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

module.exports = {
  getPublicIP,
  getProcedureInfo,
  callDynamicProcedure
};