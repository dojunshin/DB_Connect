const oracledb = require('oracledb');

async function getConnection() {
  return await oracledb.getConnection({
    user: 'userid',
    password: 'password',
    connectString: 'localhost:1521/xe'
  });
}

module.exports = { getConnection };
