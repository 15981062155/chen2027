// 姓名：【陈曦】 | 学号：【24001010121】 | 时间：2026-12-03 | 大模型：Trae AI
const chen_router = require('express').Router();
const C = require('../controllers/chen_userController');

chen_router.post('/register', C.chen_register);
chen_router.post('/login',    C.chen_login);
chen_router.get('/:chen_id',  C.chen_getProfile);
chen_router.put('/:chen_id',  C.chen_updateProfile);

module.exports = chen_router;
