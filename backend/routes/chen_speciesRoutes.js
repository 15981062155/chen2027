// 姓名：【陈曦】 | 学号：【24001010121】 | 时间：2026-12-03 | 大模型：Trae AI
const chen_router = require('express').Router();
const C = require('../controllers/chen_speciesController');

chen_router.get('/categories', C.chen_categories);
chen_router.get('/search',     C.chen_search);
chen_router.get('/:chen_id',   C.chen_detail);
chen_router.get('/',           C.chen_list);

module.exports = chen_router;
