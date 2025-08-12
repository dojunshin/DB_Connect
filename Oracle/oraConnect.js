//oracle_Connect By Node.JS
const express = require('express');
const app = express();
const PORT = 4000;

const procedureRouter = require('./routes/procedure');
app.use('/api', procedureRouter);

app.listen(PORT, '0.0.0.0', () => {
  console.log(`API 서버가 http://localhost:${PORT} 에서 실행 중`);
});