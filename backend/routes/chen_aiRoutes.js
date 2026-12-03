// 姓名：【陈曦】 | 学号：【24001010121】 | 时间：2026-12-03 | 大模型：Trae AI
const chen_router = require('express').Router();
const C = require('../controllers/chen_aiController');

chen_router.post('/identify', C.chen_identify);

module.exports = chen_router;
