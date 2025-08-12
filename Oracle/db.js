const oracledb = require('oracledb');

async function getConnection() {
  return await oracledb.getConnection({
    user: 'dojunapi',
    password: '비밀번호',
    connectString: 'do-dul.kro.kr:1521/orcl'
  });
}

module.exports = { getConnection };
