// 姓名：【陈曦】 | 学号：【24001010121】 | 时间：2026-12-03 | 大模型：Trae AI
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const chen_app = express();
const chen_port = parseInt(process.env.PORT, 10) || 9121;

chen_app.use(cors({ origin: true, credentials: true }));
chen_app.use(express.json({ limit: '15mb' }));
chen_app.use(express.urlencoded({ extended: true, limit: '15mb' }));

chen_app.use(express.static(path.join(__dirname, '..', 'frontend')));

const chen_mysql = require('mysql2/promise');

const chen_baseRouter = express.Router();
chen_baseRouter.get('/ping', (chen_req, chen_res) => {
  chen_res.json({ code: 0, msg: '后端运行正常', data: { time: new Date().toISOString() } });
});

chen_baseRouter.post('/db-test', async (chen_req, chen_res) => {
  const chen_user = (chen_req.body && chen_req.body.user) || 'root';
  const chen_password = (chen_req.body && chen_req.body.password) || 'root';
  const chen_host = (chen_req.body && chen_req.body.host) || process.env.DB_HOST || '127.0.0.1';
  const chen_database = (chen_req.body && chen_req.body.database) || process.env.DB_NAME || 'chenxi_db';

  let chen_conn = null;
  try {
    chen_conn = await chen_mysql.createConnection({
      host: chen_host,
      user: chen_user,
      password: chen_password,
      database: chen_database,
      waitForConnections: true,
      connectTimeout: 8000,
    });
    const [chen_rows] = await chen_conn.query('SELECT 1 AS ok');
    await chen_conn.end();
    chen_res.json({
      code: 0,
      msg: '数据库连接成功',
      data: { host: chen_host, user: chen_user, database: chen_database, check: chen_rows[0] },
    });
  } catch (chen_err) {
    console.error('[chen_db_test]', chen_err.message);
    if (chen_conn) { try { await chen_conn.end(); } catch (_) {} }
    chen_res.json({ code: 1, msg: '数据库连接失败：' + chen_err.message, data: null });
  }
});

chen_app.use('/api', chen_baseRouter);
chen_app.use('/api/user',      require('./routes/chen_userRoutes'));
chen_app.use('/api/species',   require('./routes/chen_speciesRoutes'));
chen_app.use('/api/behavior',  require('./routes/chen_behaviorRoutes'));
chen_app.use('/api/ai',        require('./routes/chen_aiRoutes'));
chen_app.use('/api/admin',     require('./routes/chen_adminRoutes'));

chen_app.use((chen_req, chen_res) => {
  chen_res.status(404).json({ code: 404, msg: '接口不存在', data: null });
});

chen_app.use((chen_err, chen_req, chen_res, chen_next) => {
  console.error('[chen_error]', chen_err);
  chen_res.status(500).json({ code: 500, msg: chen_err.message || '服务器内部错误', data: null });
});

chen_app.listen(chen_port, () => {
  console.log(`chenxi backend running at http://localhost:${chen_port}`);
  console.log(`routes: /ping /db-test /user /species /behavior /ai /admin`);
});
