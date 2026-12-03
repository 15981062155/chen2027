// 姓名：【陈曦】 | 学号：【24001010121】 | 时间：2026-12-03 | 大模型：Trae AI
const chen_router = require('express').Router();
const C = require('../controllers/chen_behaviorController');

chen_router.post('/log',                  C.chen_log);
chen_router.get('/is-fav',                C.chen_isFav);
chen_router.get('/favorites/:chen_user_id', C.chen_favorites);

module.exports = chen_router;
