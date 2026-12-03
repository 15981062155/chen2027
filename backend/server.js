// 姓名：【陈曦】 | 学号：【24001010121】 | 时间：2026-12-03 | 大模型：Trae AI
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const chen_app = express();
const chen_port = parseInt(process.env.PORT, 10) || 9121;

chen_app.use(cors({ origin: true, credentials: true }));
chen_app.use(express.json({ limit: '10mb' }));
chen_app.use(express.urlencoded({ extended: true, limit: '10mb' }));

chen_app.use(express.static(path.join(__dirname, '..', 'frontend')));

const chen_baseRouter = express.Router();
chen_baseRouter.get('/ping', (chen_req, chen_res) => {
  chen_res.json({ code: 0, msg: '后端运行正常', data: { time: new Date().toISOString() } });
});
chen_app.use('/api', chen_baseRouter);

chen_app.use((chen_req, chen_res) => {
  chen_res.status(404).json({ code: 404, msg: '接口不存在', data: null });
});

chen_app.use((chen_err, chen_req, chen_res, chen_next) => {
  console.error('[chen_error]', chen_err);
  chen_res.status(500).json({ code: 500, msg: chen_err.message || '服务器内部错误', data: null });
});

chen_app.listen(chen_port, () => {
  console.log(`chenxi backend running at http://localhost:${chen_port}`);
});
