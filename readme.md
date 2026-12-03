# 陈曦的课程项目

- 姓名：陈曦
- 学号：24001010121

## 技术栈

- 前端：原生 HTML + CSS + JavaScript（零框架、零 CDN，ECharts / Supabase 可用）
- 后端：Node.js + Express，端口 9121，所有接口 `/api/` 前缀
- 数据库：MySQL
- 风格：RESTful + MVC

## 目录结构

```
24001010121-陈曦/
├── AGENTS.md                 项目开发规则
├── chenxi_prompt.md          提示词记录（追加）
├── readme.md                 本文件
├── frontend/                 前端静态资源
│   ├── index.html
│   ├── css/
│   ├── js/
│   ├── fonts/
│   └── images/
└── backend/                  Node.js + Express 后端
    ├── .env                  数据库配置（不入库）
    ├── chen_interface.md     接口文档（追加）
    ├── chen_database.md      数据库 SQL（追加）
    ├── server.js             入口
    ├── config/               配置（如数据库连接池）
    ├── controllers/          控制层
    ├── models/               数据层
    └── routes/               路由
```

## 快速开始

```bash
# 1. 安装后端依赖
cd backend
npm install

# 2. 启动后端（同时托管 frontend 目录到同一端口）
npm start

# 3. 浏览器访问
#    前端首页：http://localhost:9121/
#    健康检查：http://localhost:9121/api/ping
```

## 数据库

- 用户名：root
- 密码：root
- 配置写入 `backend/.env`，变量名：`DB_USER` / `DB_PASSWORD` / `DB_HOST` / `DB_NAME`

## 统一 JSON 响应格式

```json
{ "code": 0, "msg": "提示信息", "data": {} }
```

`code = 0` 表示成功，非 0 表示失败。
