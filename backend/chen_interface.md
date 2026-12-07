接口路径 | HTTP 方法 | 请求参数（含示例）| 响应格式（含 JSON 示例）| 修改时间
/api/ping | GET | 无 | { "code": 0, "msg": "后端运行正常", "data": { "time": "2026-12-03T07:41:00.000Z" } } | 2026-12-03
/api/db-test | POST | JSON: { "host": "127.0.0.1", "user": "root", "password": "root", "database": "chenxi_db" } | 成功：{ "code": 0, "msg": "数据库连接成功", "data": { "host": "127.0.0.1", "user": "root", "database": "chenxi_db", "check": { "ok": 1 } } }  失败：{ "code": 1, "msg": "数据库连接失败：Access denied...", "data": null } | 2026-12-03
/api/admin/users | GET | Query: page=1&size=20 | { "code": 0, "msg": "ok", "data": { "chen_list": [{ "chen_id": 10, "chen_username": "jack", "chen_nickname": "Jack", "chen_bio": "海底世界讲解员", "chen_created_at": "2026-12-03T08:41:09.000Z" }], "chen_total": 10 } } | 2026-12-07
/api/admin/behaviors | GET | Query: page=1&size=20 | { "code": 0, "msg": "ok", "data": { "chen_list": [{ "chen_id": 69, "chen_user_id": 6, "chen_username": "frank", "chen_nickname": "Frank船长", "chen_species_id": 136, "chen_name": "水蚤", "chen_action": "view", "chen_created_at": "2026-12-07T11:37:35.000Z" }], "chen_total": 54 } } | 2026-12-07

---

# 完整接口文档（2026-12-08 补全，按模块分组）

统一响应格式：{ "code": 0, "msg": "提示信息", "data": {...} }。code = 0 表示成功，code 非 0（1 / 404 / 500）表示失败，失败时 data 通常为 null。所有路径均挂载在 server.js 中对应前缀之下。

## 基础接口

接口路径 | HTTP 方法 | 请求参数（含示例）| 响应格式（含 JSON 示例）| 修改时间
/api/ping | GET | 无 | { "code": 0, "msg": "后端运行正常", "data": { "time": "2026-12-08T09:00:00.000Z" } } | 2026-12-08
/api/db-test | POST | JSON: { "host": "127.0.0.1", "user": "root", "password": "root", "database": "chenxi_db" }（四项均可省略，缺省取 .env 配置） | 成功：{ "code": 0, "msg": "数据库连接成功", "data": { "host": "127.0.0.1", "user": "root", "database": "chenxi_db", "check": { "ok": 1 } } }；失败：{ "code": 1, "msg": "数据库连接失败：Access denied...", "data": null } | 2026-12-08

## 用户模块 chen_user

接口路径 | HTTP 方法 | 请求参数（含示例）| 响应格式（含 JSON 示例）| 修改时间
/api/user/register | POST | JSON: { "chen_username": "newuser", "chen_password": "123456", "chen_nickname": "海洋爱好者" }（chen_username、chen_password 必填；chen_nickname 可选，默认取用户名） | 成功：{ "code": 0, "msg": "注册成功", "data": { "chen_id": 11, "chen_username": "newuser", "chen_nickname": "海洋爱好者" } }；失败：{ "code": 1, "msg": "用户名已存在", "data": null } | 2026-12-08
/api/user/login | POST | JSON: { "chen_username": "alice", "chen_password": "123456" } | 成功：{ "code": 0, "msg": "登录成功", "data": { "chen_id": 1, "chen_username": "alice", "chen_nickname": "小美人鱼", "chen_avatar": null, "chen_bio": "热爱海洋的潜水员" } }；失败：{ "code": 1, "msg": "用户名或密码错误", "data": null } | 2026-12-08
/api/user/:chen_id | GET | Path: chen_id=1，示例 /api/user/1 | 成功：{ "code": 0, "msg": "ok", "data": { "chen_id": 1, "chen_username": "alice", "chen_nickname": "小美人鱼", "chen_avatar": null, "chen_bio": "热爱海洋的潜水员", "chen_created_at": "2026-12-03T08:41:09.000Z" } }；失败：{ "code": 1, "msg": "用户不存在", "data": null } | 2026-12-08
/api/user/:chen_id | PUT | Path: chen_id=1；JSON: { "chen_nickname": "小美人鱼", "chen_avatar": "/images/avatar/alice.png", "chen_bio": "海洋科普志愿者" }（三项均可选，未传字段置空） | { "code": 0, "msg": "更新成功", "data": { "chen_id": 1 } }；参数错误：{ "code": 1, "msg": "参数错误", "data": null } | 2026-12-08

## 物种模块 chen_species

接口路径 | HTTP 方法 | 请求参数（含示例）| 响应格式（含 JSON 示例）| 修改时间
/api/species/categories | GET | 无 | { "code": 0, "msg": "ok", "data": [{ "chen_category": "鱼类", "cnt": 5 }, { "chen_category": "珊瑚", "cnt": 2 }] } | 2026-12-08
/api/species/search | GET | Query: chen_keyword=水母，示例 /api/species/search?chen_keyword=水母 | { "code": 0, "msg": "ok", "data": [{ "chen_id": 3, "chen_name": "水母", "chen_latin": "Scyphozoa", "chen_category": "其他", "chen_image_local": "/images/species/jellyfish.jpg", "chen_intro": "生活在浅海至深海的浮游生物……" }] }；无关键词时：{ "code": 0, "msg": "ok", "data": [] } | 2026-12-08
/api/species/:chen_id | GET | Path: chen_id=3，示例 /api/species/3；每次访问 chen_views 自动 +1 | { "code": 0, "msg": "ok", "data": { "chen_id": 3, "chen_name": "水母", "chen_latin": "Scyphozoa", "chen_category": "其他", "chen_habitat": "温带浅海", "chen_depth_min": 0, "chen_depth_max": 200, "chen_intro": "生活在浅海至深海的浮游生物……", "chen_fact": "水母没有大脑和心脏……", "chen_image_url": null, "chen_image_local": "/images/species/jellyfish.jpg", "chen_views": 26, "chen_favorites": 8, "chen_sort": 5, "chen_created_at": "2026-12-03T08:41:09.000Z", "chen_updated_at": "2026-12-07T11:37:35.000Z" } }；失败：{ "code": 1, "msg": "物种不存在", "data": null } | 2026-12-08
/api/species/ | GET | Query: chen_category=鱼类&chen_page=1&chen_size=8（三项均可选，默认 chen_page=1、chen_size=8），示例 /api/species/?chen_category=鱼类&chen_page=1&chen_size=8 | { "code": 0, "msg": "ok", "data": [{ "chen_id": 1, "chen_name": "小丑鱼", "chen_latin": "Amphiprion ocellaris", "chen_category": "鱼类", "chen_image_local": "/images/species/clownfish.jpg", "chen_image_url": null, "chen_intro": "栖息于珊瑚礁海域……", "chen_views": 120, "chen_favorites": 30 }] } | 2026-12-08

## 行为模块 chen_behavior

接口路径 | HTTP 方法 | 请求参数（含示例）| 响应格式（含 JSON 示例）| 修改时间
/api/behavior/log | POST | JSON: { "chen_user_id": 1, "chen_species_id": 3, "chen_action": "fav" }（三项必填；chen_action 取值 view / fav / unfav；fav 会使物种收藏数 +1，unfav 会 -1 并删除原 fav 记录） | { "code": 0, "msg": "记录成功", "data": null }；参数缺失：{ "code": 1, "msg": "参数错误", "data": null } | 2026-12-08
/api/behavior/is-fav | GET | Query: chen_user_id=1&chen_species_id=3，示例 /api/behavior/is-fav?chen_user_id=1&chen_species_id=3 | { "code": 0, "msg": "ok", "data": { "chen_fav": true } }；参数缺失时：{ "code": 0, "msg": "ok", "data": { "chen_fav": false } } | 2026-12-08
/api/behavior/favorites/:chen_user_id | GET | Path: chen_user_id=1，示例 /api/behavior/favorites/1 | { "code": 0, "msg": "ok", "data": [{ "chen_id": 3, "chen_name": "水母", "chen_latin": "Scyphozoa", "chen_category": "其他", "chen_image_local": "/images/species/jellyfish.jpg", "chen_intro": "生活在浅海至深海的浮游生物……", "chen_fav_time": "2026-12-07T11:37:35.000Z" }] }；参数错误：{ "code": 1, "msg": "参数错误", "data": null } | 2026-12-08

## 管理后台模块 chen_admin

鉴权说明：/api/admin/login 为公开登录接口；其余所有 /api/admin/* 后台接口（stats、users、behaviors、species 的增删改查）均需在请求 Header 中携带 Authorization: Bearer <token>（token 即登录接口返回的 chen_token；示例：Authorization: Bearer a1b2c3d4a1b2c3d4a1b2c3d4a1b2c3d4a1b2c3d4a1b2c3d4），该 token 为 48 位十六进制随机串，有效期 24 小时，服务重启后失效；缺失、无效或过期均返回 { "code": 1, "msg": "未登录或登录已过期", "data": null }。

接口路径 | HTTP 方法 | 请求参数（含示例）| 响应格式（含 JSON 示例）| 修改时间
/api/admin/login | POST | 无需鉴权；JSON: { "chen_username": "admin", "chen_password": "123456" } | 成功：{ "code": 0, "msg": "登录成功", "data": { "chen_id": 1, "chen_username": "admin", "chen_real_name": "陈曦", "chen_token": "a1b2c3d4a1b2c3d4a1b2c3d4a1b2c3d4a1b2c3d4a1b2c3d4" } }；失败：{ "code": 1, "msg": "管理员账号或密码错误", "data": null } | 2026-12-08
/api/admin/stats | GET | Header: Authorization: Bearer <token>；无其他参数 | { "code": 0, "msg": "ok", "data": { "chen_user_count": 10, "chen_species_count": 12, "chen_behavior_count": 54, "chen_top_species": [{ "chen_id": 1, "chen_name": "小丑鱼", "chen_views": 120, "chen_favorites": 30 }] } } | 2026-12-08
/api/admin/users | GET | Header: Authorization: Bearer <token>；Query: chen_page=1&chen_size=20&chen_query=jack（分页与搜索均可选，默认 1 / 20，chen_size 最大 100；分页兼容 page / size，搜索兼容 query / chen_keyword，可按用户名/昵称/简介模糊搜索），示例 /api/admin/users?chen_page=1&chen_size=20&chen_query=jack | { "code": 0, "msg": "ok", "data": { "chen_list": [{ "chen_id": 10, "chen_username": "jack", "chen_nickname": "Jack", "chen_bio": "海底世界讲解员", "chen_created_at": "2026-12-03T08:41:09.000Z" }], "chen_total": 1 } } | 2026-12-08
/api/admin/users | POST | Header: Authorization: Bearer <token>；JSON: { "chen_username": "newuser", "chen_password": "123456", "chen_nickname": "海洋爱好者", "chen_avatar": "/images/avatar/newuser.png", "chen_bio": "海洋科普志愿者" }（chen_username、chen_password 必填，密码 MD5 存储；其余可选） | 成功：{ "code": 0, "msg": "ok", "data": { "chen_id": 11, "chen_username": "newuser" } }；失败：{ "code": 1, "msg": "用户名已存在", "data": null } | 2026-12-08
/api/admin/users/:chen_id | PUT | Header: Authorization: Bearer <token>；Path: chen_id=11；JSON: { "chen_username": "newuser", "chen_password": "654321", "chen_nickname": "海洋达人", "chen_avatar": "/images/avatar/newuser.png", "chen_bio": "海洋科普志愿者" }（字段按需传入，至少一项；传入 chen_password 时自动 MD5 加密） | 成功：{ "code": 0, "msg": "ok", "data": { "chen_id": 11 } }；失败：{ "code": 1, "msg": "没有可更新的字段", "data": null } | 2026-12-08
/api/admin/users/:chen_id | DELETE | Header: Authorization: Bearer <token>；Path: chen_id=11，示例 /api/admin/users/11（关联行为记录随之级联删除） | 成功：{ "code": 0, "msg": "ok", "data": { "chen_id": 11 } }；失败：{ "code": 1, "msg": "用户不存在", "data": null } | 2026-12-08
/api/admin/behaviors | GET | Header: Authorization: Bearer <token>；Query: chen_page=1&chen_size=20&chen_query=frank（分页与搜索均可选，默认 1 / 20，chen_size 最大 100；分页兼容 page / size，搜索兼容 query / chen_keyword，可按用户名/昵称/物种名/动作模糊搜索），示例 /api/admin/behaviors?chen_page=1&chen_size=20&chen_query=frank | { "code": 0, "msg": "ok", "data": { "chen_list": [{ "chen_id": 69, "chen_user_id": 6, "chen_username": "frank", "chen_nickname": "Frank船长", "chen_species_id": 136, "chen_name": "水蚤", "chen_action": "view", "chen_created_at": "2026-12-07T11:37:35.000Z" }], "chen_total": 1 } } | 2026-12-08
/api/admin/behaviors/:chen_id | DELETE | Header: Authorization: Bearer <token>；Path: chen_id=69，示例 /api/admin/behaviors/69（删除单条行为日志） | 成功：{ "code": 0, "msg": "ok", "data": { "chen_id": 69 } }；失败：{ "code": 1, "msg": "行为日志不存在", "data": null } | 2026-12-08
/api/admin/species | GET | Header: Authorization: Bearer <token>；Query: chen_page=1&chen_size=20&chen_query=小丑鱼（分页与搜索均可选，默认 1 / 20，chen_size 最大 100；分页兼容 page / size，搜索兼容 query / chen_keyword，可按中文名/拉丁名/分类/栖息地模糊搜索），示例 /api/admin/species?chen_page=1&chen_size=20&chen_query=小丑鱼 | { "code": 0, "msg": "ok", "data": { "chen_list": [{ "chen_id": 1, "chen_name": "小丑鱼", "chen_latin": "Amphiprion ocellaris", "chen_category": "鱼类", "chen_habitat": "珊瑚礁海域", "chen_depth_min": 1, "chen_depth_max": 15, "chen_intro": "栖息于珊瑚礁海域……", "chen_fact": "小丑鱼与海葵共生……", "chen_image_url": null, "chen_image_local": "/images/species/clownfish.jpg", "chen_views": 120, "chen_favorites": 30, "chen_sort": 10, "chen_created_at": "2026-12-03T08:41:09.000Z", "chen_updated_at": "2026-12-07T11:37:35.000Z" }], "chen_total": 1 } } | 2026-12-08
/api/admin/species | POST | Header: Authorization: Bearer <token>；JSON: { "chen_name": "蓝鲸", "chen_latin": "Balaenoptera musculus", "chen_category": "哺乳动物", "chen_habitat": "全球各大洋", "chen_depth_min": 0, "chen_depth_max": 500, "chen_intro": "地球上体型最大的动物……", "chen_fact": "蓝鲸的心跳可被数公里外听到……", "chen_image_url": "", "chen_image_local": "/images/species/blue-whale.jpg", "chen_sort": 10 }（chen_name、chen_category 必填，chen_sort 默认 0） | 成功：{ "code": 0, "msg": "创建成功", "data": { "chen_id": 13 } }；失败：{ "code": 1, "msg": "名称和分类必填", "data": null } | 2026-12-08
/api/admin/species/:chen_id | PUT | Header: Authorization: Bearer <token>；Path: chen_id=13；JSON: { "chen_name": "蓝鲸", "chen_latin": "Balaenoptera musculus", "chen_category": "哺乳动物", "chen_habitat": "全球各大洋", "chen_depth_min": 0, "chen_depth_max": 500, "chen_intro": "地球上体型最大的动物……", "chen_fact": "蓝鲸的心跳可被数公里外听到……", "chen_image_url": "", "chen_image_local": "/images/species/blue-whale.jpg", "chen_sort": 10 }（字段同创建接口） | { "code": 0, "msg": "更新成功", "data": { "chen_id": 13 } }；参数错误：{ "code": 1, "msg": "参数错误", "data": null } | 2026-12-08
/api/admin/species/:chen_id | DELETE | Header: Authorization: Bearer <token>；Path: chen_id=13，示例 /api/admin/species/13（同时删除该物种关联的行为记录） | { "code": 0, "msg": "删除成功", "data": { "chen_id": 13 } }；参数错误：{ "code": 1, "msg": "参数错误", "data": null } | 2026-12-08

## AI 识图模块 chen_ai

接口路径 | HTTP 方法 | 请求参数（含示例）| 响应格式（含 JSON 示例）| 修改时间
/api/ai/identify | POST | JSON: { "chen_image": "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQ...", "chen_user_question": "这是什么鱼？" }（chen_image 必填，支持 data URL / 图片 URL；chen_user_question 可选） | 成功：{ "code": 0, "msg": "ok", "data": { "identified": true, "name": "小丑鱼", "latin": "Amphiprion ocellaris", "category": "鱼类", "intro": "栖息于珊瑚礁海域，与海葵共生……", "fact": "小丑鱼体表的黏液可防止海葵刺伤……", "confidence": 0.96 } }；失败：{ "code": 1, "msg": "缺少图片数据", "data": null }；非海洋生物时 data.identified 为 false | 2026-12-08
