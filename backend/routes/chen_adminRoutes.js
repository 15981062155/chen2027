// 姓名：【陈曦】 | 学号：【24001010121】 | 时间：2026-12-03 | 大模型：Trae AI
const chen_router = require('express').Router();
const C = require('../controllers/chen_adminController');

chen_router.post('/login',                  C.chen_adminLogin);
chen_router.get('/stats',                   C.chen_stats);
chen_router.get('/users',                   C.chen_userList);
chen_router.get('/behaviors',               C.chen_behaviorList);
chen_router.get('/species',                 C.chen_speciesList);
chen_router.post('/species',                C.chen_speciesCreate);
chen_router.put('/species/:chen_id',         C.chen_speciesUpdate);
chen_router.delete('/species/:chen_id',     C.chen_speciesDelete);

module.exports = chen_router;
