接口路径 | HTTP 方法 | 请求参数（含示例）| 响应格式（含 JSON 示例）| 修改时间
/api/ping | GET | 无 | { "code": 0, "msg": "后端运行正常", "data": { "time": "2026-12-03T07:41:00.000Z" } } | 2026-12-03
/api/db-test | POST | JSON: { "host": "127.0.0.1", "user": "root", "password": "root", "database": "chenxi_db" } | 成功：{ "code": 0, "msg": "数据库连接成功", "data": { "host": "127.0.0.1", "user": "root", "database": "chenxi_db", "check": { "ok": 1 } } }  失败：{ "code": 1, "msg": "数据库连接失败：Access denied...", "data": null } | 2026-12-03
