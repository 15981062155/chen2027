// 姓名：【陈曦】 | 学号：【24001010121】 | 时间：2026-12-03 | 大模型：Trae AI
const chen_pool = require('../config/chen_db');
const { chen_md5, chen_passwordMatch } = require('../utils/chen_crypto');
const { chen_issueToken } = require('../middleware/chen_auth');

// 统一解析分页参数，避免负数或过大的分页值
function chen_pageArgs(chen_query) {
  // 优先使用 chen_ 前缀参数，同时兼容已有页面的 page / size 传参
  const chen_pageValue = chen_query.chen_page !== undefined ? chen_query.chen_page : chen_query.page;
  const chen_sizeValue = chen_query.chen_size !== undefined ? chen_query.chen_size : chen_query.size;
  let chen_page = parseInt(chen_pageValue, 10);
  let chen_size = parseInt(chen_sizeValue, 10);
  if (!Number.isFinite(chen_page) || chen_page < 1) chen_page = 1;
  if (!Number.isFinite(chen_size) || chen_size < 1) chen_size = 20;
  if (chen_size > 100) chen_size = 100;
  return { chen_page, chen_size, chen_offset: (chen_page - 1) * chen_size };
}

// 兼容 chen_query / query / chen_keyword 三种搜索关键字传参
function chen_keyword(chen_query) {
  const chen_value = chen_query.chen_query || chen_query.query || chen_query.chen_keyword || '';
  return String(chen_value).trim();
}

// 转义 LIKE 中的通配符，防止用户输入被当作模糊匹配语法
function chen_like(chen_text) {
  return '%' + chen_text.replace(/[\\%_]/g, '\\$&') + '%';
}

async function chen_adminLogin(chen_req, chen_res) {
  const { chen_username, chen_password } = chen_req.body || {};
  if (!chen_username || !chen_password) {
    return chen_res.json({ code: 1, msg: '账号密码不能为空', data: null });
  }
  try {
    const [chen_rows] = await chen_pool.query(
      'SELECT chen_id, chen_username, chen_password, chen_real_name FROM chen_admin WHERE chen_username = ?',
      [chen_username]
    );
    if (chen_rows.length === 0 || !chen_passwordMatch(chen_password, chen_rows[0].chen_password)) {
      return chen_res.json({ code: 1, msg: '管理员账号或密码错误', data: null });
    }
    const chen_admin = chen_rows[0];
    const chen_token = chen_issueToken(chen_admin);
    chen_res.json({
      code: 0,
      msg: '登录成功',
      data: {
        chen_id: chen_admin.chen_id,
        chen_username: chen_admin.chen_username,
        chen_real_name: chen_admin.chen_real_name,
        chen_token,
      },
    });
  } catch (chen_err) {
    console.error('[chen_admin.login]', chen_err.message);
    chen_res.json({ code: 1, msg: '登录失败：' + chen_err.message, data: null });
  }
}

async function chen_stats(chen_req, chen_res) {
  try {
    const [chen_userCnt]    = await chen_pool.query('SELECT COUNT(*) AS cnt FROM chen_user');
    const [chen_speciesCnt] = await chen_pool.query('SELECT COUNT(*) AS cnt FROM chen_species');
    const [chen_behaviorCnt]= await chen_pool.query('SELECT COUNT(*) AS cnt FROM chen_behavior');
    const [chen_top]       = await chen_pool.query('SELECT chen_id, chen_name, chen_views, chen_favorites FROM chen_species ORDER BY chen_views DESC LIMIT 5');
    chen_res.json({
      code: 0,
      msg: 'ok',
      data: {
        chen_user_count: chen_userCnt[0].cnt,
        chen_species_count: chen_speciesCnt[0].cnt,
        chen_behavior_count: chen_behaviorCnt[0].cnt,
        chen_top_species: chen_top,
      },
    });
  } catch (chen_err) {
    console.error('[chen_admin.stats]', chen_err.message);
    chen_res.json({ code: 1, msg: '查询失败：' + chen_err.message, data: null });
  }
}

async function chen_speciesList(chen_req, chen_res) {
  const { chen_size, chen_offset } = chen_pageArgs(chen_req.query);
  const chen_kw = chen_keyword(chen_req.query);
  const chen_where = chen_kw
    ? 'WHERE chen_name LIKE ? OR chen_latin LIKE ? OR chen_category LIKE ? OR chen_habitat LIKE ?'
    : '';
  const chen_likeValue = chen_kw ? chen_like(chen_kw) : '';
  const chen_countParams = chen_kw ? [chen_likeValue, chen_likeValue, chen_likeValue, chen_likeValue] : [];
  try {
    const [chen_rows] = await chen_pool.query(
      `SELECT * FROM chen_species ${chen_where} ORDER BY chen_id DESC LIMIT ? OFFSET ?`,
      [...chen_countParams, chen_size, chen_offset]
    );
    const [chen_total] = await chen_pool.query(
      `SELECT COUNT(*) AS cnt FROM chen_species ${chen_where}`,
      chen_countParams
    );
    chen_res.json({ code: 0, msg: 'ok', data: { chen_list: chen_rows, chen_total: chen_total[0].cnt } });
  } catch (chen_err) {
    console.error('[chen_admin.speciesList]', chen_err.message);
    chen_res.json({ code: 1, msg: '查询失败：' + chen_err.message, data: null });
  }
}

async function chen_speciesCreate(chen_req, chen_res) {
  const b = chen_req.body || {};
  if (!b.chen_name || !b.chen_category) return chen_res.json({ code: 1, msg: '名称和分类必填', data: null });
  try {
    const [chen_r] = await chen_pool.query(
      `INSERT INTO chen_species
       (chen_name, chen_latin, chen_category, chen_habitat, chen_depth_min, chen_depth_max,
        chen_intro, chen_fact, chen_image_url, chen_image_local, chen_sort)
       VALUES (?,?,?,?,?,?,?,?,?,?,?)`,
      [b.chen_name, b.chen_latin, b.chen_category, b.chen_habitat, b.chen_depth_min, b.chen_depth_max,
       b.chen_intro, b.chen_fact, b.chen_image_url, b.chen_image_local, b.chen_sort || 0]
    );
    chen_res.json({ code: 0, msg: '创建成功', data: { chen_id: chen_r.insertId } });
  } catch (chen_err) {
    console.error('[chen_admin.speciesCreate]', chen_err.message);
    chen_res.json({ code: 1, msg: '创建失败：' + chen_err.message, data: null });
  }
}

async function chen_speciesUpdate(chen_req, chen_res) {
  const chen_id = parseInt(chen_req.params.chen_id, 10);
  const b = chen_req.body || {};
  if (!chen_id) return chen_res.json({ code: 1, msg: '参数错误', data: null });
  try {
    await chen_pool.query(
      `UPDATE chen_species SET chen_name=?, chen_latin=?, chen_category=?, chen_habitat=?,
       chen_depth_min=?, chen_depth_max=?, chen_intro=?, chen_fact=?,
       chen_image_url=?, chen_image_local=?, chen_sort=? WHERE chen_id=?`,
      [b.chen_name, b.chen_latin, b.chen_category, b.chen_habitat, b.chen_depth_min, b.chen_depth_max,
       b.chen_intro, b.chen_fact, b.chen_image_url, b.chen_image_local, b.chen_sort, chen_id]
    );
    chen_res.json({ code: 0, msg: '更新成功', data: { chen_id } });
  } catch (chen_err) {
    console.error('[chen_admin.speciesUpdate]', chen_err.message);
    chen_res.json({ code: 1, msg: '更新失败：' + chen_err.message, data: null });
  }
}

async function chen_speciesDelete(chen_req, chen_res) {
  const chen_id = parseInt(chen_req.params.chen_id, 10);
  if (!chen_id) return chen_res.json({ code: 1, msg: '参数错误', data: null });
  try {
    await chen_pool.query('DELETE FROM chen_behavior WHERE chen_species_id = ?', [chen_id]);
    await chen_pool.query('DELETE FROM chen_species WHERE chen_id = ?', [chen_id]);
    chen_res.json({ code: 0, msg: '删除成功', data: { chen_id } });
  } catch (chen_err) {
    console.error('[chen_admin.speciesDelete]', chen_err.message);
    chen_res.json({ code: 1, msg: '删除失败：' + chen_err.message, data: null });
  }
}

async function chen_userList(chen_req, chen_res) {
  const { chen_size, chen_offset } = chen_pageArgs(chen_req.query);
  const chen_kw = chen_keyword(chen_req.query);
  const chen_where = chen_kw
    ? 'WHERE chen_username LIKE ? OR chen_nickname LIKE ? OR chen_bio LIKE ?'
    : '';
  const chen_likeValue = chen_kw ? chen_like(chen_kw) : '';
  const chen_countParams = chen_kw ? [chen_likeValue, chen_likeValue, chen_likeValue] : [];
  try {
    const [chen_rows] = await chen_pool.query(
      `SELECT chen_id, chen_username, chen_nickname, chen_bio, chen_created_at
       FROM chen_user ${chen_where} ORDER BY chen_id DESC LIMIT ? OFFSET ?`,
      [...chen_countParams, chen_size, chen_offset]
    );
    const [chen_total] = await chen_pool.query(
      `SELECT COUNT(*) AS cnt FROM chen_user ${chen_where}`,
      chen_countParams
    );
    chen_res.json({ code: 0, msg: 'ok', data: { chen_list: chen_rows, chen_total: chen_total[0].cnt } });
  } catch (chen_err) {
    console.error('[chen_admin.userList]', chen_err.message);
    chen_res.json({ code: 1, msg: '查询失败：' + chen_err.message, data: null });
  }
}

async function chen_userCreate(chen_req, chen_res) {
  const b = chen_req.body || {};
  if (!b.chen_username || !b.chen_password) {
    return chen_res.json({ code: 1, msg: '用户名和密码必填', data: null });
  }
  try {
    const [chen_exist] = await chen_pool.query(
      'SELECT chen_id FROM chen_user WHERE chen_username = ?',
      [b.chen_username]
    );
    if (chen_exist.length > 0) {
      return chen_res.json({ code: 1, msg: '用户名已存在', data: null });
    }
    const [chen_r] = await chen_pool.query(
      `INSERT INTO chen_user (chen_username, chen_password, chen_nickname, chen_avatar, chen_bio)
       VALUES (?, ?, ?, ?, ?)`,
      [b.chen_username, chen_md5(b.chen_password), b.chen_nickname || b.chen_username,
       b.chen_avatar || null, b.chen_bio || null]
    );
    chen_res.json({ code: 0, msg: 'ok', data: { chen_id: chen_r.insertId, chen_username: b.chen_username } });
  } catch (chen_err) {
    console.error('[chen_admin.userCreate]', chen_err.message);
    chen_res.json({ code: 1, msg: '创建失败：' + chen_err.message, data: null });
  }
}

async function chen_userUpdate(chen_req, chen_res) {
  const chen_id = parseInt(chen_req.params.chen_id, 10);
  if (!chen_id) return chen_res.json({ code: 1, msg: '参数错误', data: null });
  const b = chen_req.body || {};
  const chen_sets = [];
  const chen_values = [];
  try {
    if (b.chen_username) {
      const [chen_same] = await chen_pool.query(
        'SELECT chen_id FROM chen_user WHERE chen_username = ? AND chen_id <> ?',
        [b.chen_username, chen_id]
      );
      if (chen_same.length > 0) {
        return chen_res.json({ code: 1, msg: '用户名已存在', data: null });
      }
      chen_sets.push('chen_username = ?');
      chen_values.push(b.chen_username);
    }
    if (b.chen_password) {
      chen_sets.push('chen_password = ?');
      chen_values.push(chen_md5(b.chen_password));
    }
    if (b.chen_nickname !== undefined) {
      chen_sets.push('chen_nickname = ?');
      chen_values.push(b.chen_nickname || null);
    }
    if (b.chen_avatar !== undefined) {
      chen_sets.push('chen_avatar = ?');
      chen_values.push(b.chen_avatar || null);
    }
    if (b.chen_bio !== undefined) {
      chen_sets.push('chen_bio = ?');
      chen_values.push(b.chen_bio || null);
    }
    if (chen_sets.length === 0) {
      return chen_res.json({ code: 1, msg: '没有可更新的字段', data: null });
    }
    chen_values.push(chen_id);
    const [chen_r] = await chen_pool.query(
      `UPDATE chen_user SET ${chen_sets.join(', ')} WHERE chen_id = ?`,
      chen_values
    );
    if (chen_r.affectedRows === 0) {
      return chen_res.json({ code: 1, msg: '用户不存在', data: null });
    }
    chen_res.json({ code: 0, msg: 'ok', data: { chen_id } });
  } catch (chen_err) {
    console.error('[chen_admin.userUpdate]', chen_err.message);
    chen_res.json({ code: 1, msg: '更新失败：' + chen_err.message, data: null });
  }
}

async function chen_userDelete(chen_req, chen_res) {
  const chen_id = parseInt(chen_req.params.chen_id, 10);
  if (!chen_id) return chen_res.json({ code: 1, msg: '参数错误', data: null });
  try {
    const [chen_r] = await chen_pool.query('DELETE FROM chen_user WHERE chen_id = ?', [chen_id]);
    if (chen_r.affectedRows === 0) {
      return chen_res.json({ code: 1, msg: '用户不存在', data: null });
    }
    chen_res.json({ code: 0, msg: 'ok', data: { chen_id } });
  } catch (chen_err) {
    console.error('[chen_admin.userDelete]', chen_err.message);
    chen_res.json({ code: 1, msg: '删除失败：' + chen_err.message, data: null });
  }
}

async function chen_behaviorList(chen_req, chen_res) {
  const { chen_size, chen_offset } = chen_pageArgs(chen_req.query);
  const chen_kw = chen_keyword(chen_req.query);
  const chen_where = chen_kw
    ? `WHERE u.chen_username LIKE ? OR u.chen_nickname LIKE ? OR s.chen_name LIKE ? OR b.chen_action LIKE ?`
    : '';
  const chen_likeValue = chen_kw ? chen_like(chen_kw) : '';
  const chen_countParams = chen_kw ? [chen_likeValue, chen_likeValue, chen_likeValue, chen_likeValue] : [];
  try {
    const [chen_rows] = await chen_pool.query(
      `SELECT b.chen_id, b.chen_user_id, u.chen_username, u.chen_nickname,
              b.chen_species_id, s.chen_name, b.chen_action, b.chen_created_at
       FROM chen_behavior b
       LEFT JOIN chen_user u ON u.chen_id = b.chen_user_id
       LEFT JOIN chen_species s ON s.chen_id = b.chen_species_id
       ${chen_where}
       ORDER BY b.chen_id DESC LIMIT ? OFFSET ?`,
      [...chen_countParams, chen_size, chen_offset]
    );
    const [chen_total] = await chen_pool.query(
      `SELECT COUNT(*) AS cnt FROM chen_behavior b
       LEFT JOIN chen_user u ON u.chen_id = b.chen_user_id
       LEFT JOIN chen_species s ON s.chen_id = b.chen_species_id
       ${chen_where}`,
      chen_countParams
    );
    chen_res.json({ code: 0, msg: 'ok', data: { chen_list: chen_rows, chen_total: chen_total[0].cnt } });
  } catch (chen_err) {
    console.error('[chen_admin.behaviorList]', chen_err.message);
    chen_res.json({ code: 1, msg: '查询失败：' + chen_err.message, data: null });
  }
}

async function chen_behaviorDelete(chen_req, chen_res) {
  const chen_id = parseInt(chen_req.params.chen_id, 10);
  if (!chen_id) return chen_res.json({ code: 1, msg: '参数错误', data: null });
  try {
    const [chen_r] = await chen_pool.query('DELETE FROM chen_behavior WHERE chen_id = ?', [chen_id]);
    if (chen_r.affectedRows === 0) {
      return chen_res.json({ code: 1, msg: '行为日志不存在', data: null });
    }
    chen_res.json({ code: 0, msg: 'ok', data: { chen_id } });
  } catch (chen_err) {
    console.error('[chen_admin.behaviorDelete]', chen_err.message);
    chen_res.json({ code: 1, msg: '删除失败：' + chen_err.message, data: null });
  }
}

module.exports = {
  chen_adminLogin, chen_stats,
  chen_userList, chen_userCreate, chen_userUpdate, chen_userDelete,
  chen_behaviorList, chen_behaviorDelete,
  chen_speciesList, chen_speciesCreate, chen_speciesUpdate, chen_speciesDelete,
};
