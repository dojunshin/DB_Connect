const oracledb = require('oracledb');

async function getConnection() {
  return await oracledb.getConnection({
    user: 'dojunapi',
    password: 'dojunapi1',
    connectString: 'do-dul.kro.kr:1521/orcl'
  });
}

module.exports = { getConnection };
