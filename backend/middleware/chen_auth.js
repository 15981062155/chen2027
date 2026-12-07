// 姓名：【陈曦】 | 学号：【24001010121】 | 时间：2026-12-08 | 大模型：Tencent Hunyuan Hy
const chen_crypto = require('crypto');

// 管理员 token 保存在内存中，服务重启后自动失效
const chen_tokenMap = new Map();
const chen_tokenTtl = 24 * 60 * 60 * 1000;

// 管理员登录成功后签发 token
function chen_issueToken(chen_adminInfo) {
  const chen_token = chen_crypto.randomBytes(24).toString('hex');
  chen_tokenMap.set(chen_token, {
    chen_admin_id: chen_adminInfo.chen_id,
    chen_username: chen_adminInfo.chen_username,
    chen_expire_at: Date.now() + chen_tokenTtl,
  });
  return chen_token;
}

// 后台接口鉴权：请求头需携带 Authorization: Bearer <token>
function chen_auth(chen_req, chen_res, chen_next) {
  const chen_header = chen_req.headers.authorization || '';
  const chen_matched = /^Bearer\s+(.+)$/i.exec(String(chen_header).trim());
  const chen_token = chen_matched ? chen_matched[1].trim() : '';
  const chen_session = chen_token ? chen_tokenMap.get(chen_token) : null;

  if (!chen_session) {
    return chen_res.json({ code: 1, msg: '未登录或登录已过期', data: null });
  }
  if (chen_session.chen_expire_at <= Date.now()) {
    chen_tokenMap.delete(chen_token);
    return chen_res.json({ code: 1, msg: '未登录或登录已过期', data: null });
  }

  chen_req.chen_admin = chen_session;
  chen_next();
}

module.exports = { chen_auth, chen_issueToken };
