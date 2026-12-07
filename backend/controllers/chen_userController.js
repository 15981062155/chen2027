// 姓名：【陈曦】 | 学号：【24001010121】 | 时间：2026-12-03 | 大模型：Trae AI
const chen_pool = require('../config/chen_db');
const { chen_md5, chen_passwordMatch } = require('../utils/chen_crypto');

async function chen_register(chen_req, chen_res) {
  const { chen_username, chen_password, chen_nickname } = chen_req.body || {};
  if (!chen_username || !chen_password) {
    return chen_res.json({ code: 1, msg: '用户名和密码不能为空', data: null });
  }
  try {
    const [chen_exist] = await chen_pool.query(
      'SELECT chen_id FROM chen_user WHERE chen_username = ?',
      [chen_username]
    );
    if (chen_exist.length > 0) {
      return chen_res.json({ code: 1, msg: '用户名已存在', data: null });
    }
    const [chen_r] = await chen_pool.query(
      'INSERT INTO chen_user (chen_username, chen_password, chen_nickname) VALUES (?, ?, ?)',
      [chen_username, chen_md5(chen_password), chen_nickname || chen_username]
    );
    chen_res.json({
      code: 0,
      msg: '注册成功',
      data: { chen_id: chen_r.insertId, chen_username, chen_nickname: chen_nickname || chen_username },
    });
  } catch (chen_err) {
    console.error('[chen_user.register]', chen_err.message);
    chen_res.json({ code: 1, msg: '注册失败：' + chen_err.message, data: null });
  }
}

async function chen_login(chen_req, chen_res) {
  const { chen_username, chen_password } = chen_req.body || {};
  if (!chen_username || !chen_password) {
    return chen_res.json({ code: 1, msg: '用户名和密码不能为空', data: null });
  }
  try {
    const [chen_rows] = await chen_pool.query(
      'SELECT chen_id, chen_username, chen_password, chen_nickname, chen_avatar, chen_bio FROM chen_user WHERE chen_username = ?',
      [chen_username]
    );
    if (chen_rows.length === 0 || !chen_passwordMatch(chen_password, chen_rows[0].chen_password)) {
      return chen_res.json({ code: 1, msg: '用户名或密码错误', data: null });
    }
    const chen_u = chen_rows[0];
    chen_res.json({
      code: 0,
      msg: '登录成功',
      data: {
        chen_id: chen_u.chen_id,
        chen_username: chen_u.chen_username,
        chen_nickname: chen_u.chen_nickname,
        chen_avatar: chen_u.chen_avatar,
        chen_bio: chen_u.chen_bio,
      },
    });
  } catch (chen_err) {
    console.error('[chen_user.login]', chen_err.message);
    chen_res.json({ code: 1, msg: '登录失败：' + chen_err.message, data: null });
  }
}

async function chen_getProfile(chen_req, chen_res) {
  const chen_id = parseInt(chen_req.params.chen_id, 10);
  if (!chen_id) return chen_res.json({ code: 1, msg: '参数错误', data: null });
  try {
    const [chen_rows] = await chen_pool.query(
      'SELECT chen_id, chen_username, chen_nickname, chen_avatar, chen_bio, chen_created_at FROM chen_user WHERE chen_id = ?',
      [chen_id]
    );
    if (chen_rows.length === 0) return chen_res.json({ code: 1, msg: '用户不存在', data: null });
    chen_res.json({ code: 0, msg: 'ok', data: chen_rows[0] });
  } catch (chen_err) {
    console.error('[chen_user.profile]', chen_err.message);
    chen_res.json({ code: 1, msg: '查询失败：' + chen_err.message, data: null });
  }
}

async function chen_updateProfile(chen_req, chen_res) {
  const chen_id = parseInt(chen_req.params.chen_id, 10);
  const { chen_nickname, chen_avatar, chen_bio } = chen_req.body || {};
  if (!chen_id) return chen_res.json({ code: 1, msg: '参数错误', data: null });
  try {
    await chen_pool.query(
      'UPDATE chen_user SET chen_nickname = ?, chen_avatar = ?, chen_bio = ? WHERE chen_id = ?',
      [chen_nickname || null, chen_avatar || null, chen_bio || null, chen_id]
    );
    chen_res.json({ code: 0, msg: '更新成功', data: { chen_id } });
  } catch (chen_err) {
    console.error('[chen_user.update]', chen_err.message);
    chen_res.json({ code: 1, msg: '更新失败：' + chen_err.message, data: null });
  }
}

module.exports = { chen_register, chen_login, chen_getProfile, chen_updateProfile };
