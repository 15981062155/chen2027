// 姓名：【陈曦】 | 学号：【24001010121】 | 时间：2026-12-03 | 大模型：Trae AI
const chen_pool = require('../config/chen_db');

async function chen_adminLogin(chen_req, chen_res) {
  const { chen_username, chen_password } = chen_req.body || {};
  if (!chen_username || !chen_password) {
    return chen_res.json({ code: 1, msg: '账号密码不能为空', data: null });
  }
  try {
    const [chen_rows] = await chen_pool.query(
      'SELECT chen_id, chen_username, chen_real_name FROM chen_admin WHERE chen_username = ? AND chen_password = ?',
      [chen_username, chen_password]
    );
    if (chen_rows.length === 0) {
      return chen_res.json({ code: 1, msg: '管理员账号或密码错误', data: null });
    }
    chen_res.json({ code: 0, msg: '登录成功', data: chen_rows[0] });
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
  const { chen_page = 1, chen_size = 10 } = chen_req.query;
  const chen_offset = (parseInt(chen_page, 10) - 1) * parseInt(chen_size, 10);
  try {
    const [chen_rows] = await chen_pool.query(
      'SELECT * FROM chen_species ORDER BY chen_id DESC LIMIT ? OFFSET ?',
      [parseInt(chen_size, 10), chen_offset]
    );
    const [chen_total] = await chen_pool.query('SELECT COUNT(*) AS cnt FROM chen_species');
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
  const { chen_page = 1, chen_size = 20 } = chen_req.query;
  const chen_offset = (parseInt(chen_page, 10) - 1) * parseInt(chen_size, 10);
  try {
    const [chen_rows] = await chen_pool.query(
      'SELECT chen_id, chen_username, chen_nickname, chen_bio, chen_created_at FROM chen_user ORDER BY chen_id DESC LIMIT ? OFFSET ?',
      [parseInt(chen_size, 10), chen_offset]
    );
    const [chen_total] = await chen_pool.query('SELECT COUNT(*) AS cnt FROM chen_user');
    chen_res.json({ code: 0, msg: 'ok', data: { chen_list: chen_rows, chen_total: chen_total[0].cnt } });
  } catch (chen_err) {
    console.error('[chen_admin.userList]', chen_err.message);
    chen_res.json({ code: 1, msg: '查询失败：' + chen_err.message, data: null });
  }
}

async function chen_behaviorList(chen_req, chen_res) {
  const { chen_page = 1, chen_size = 20 } = chen_req.query;
  const chen_offset = (parseInt(chen_page, 10) - 1) * parseInt(chen_size, 10);
  try {
    const [chen_rows] = await chen_pool.query(
      `SELECT b.chen_id, b.chen_user_id, u.chen_username, u.chen_nickname,
              b.chen_species_id, s.chen_name, b.chen_action, b.chen_created_at
       FROM chen_behavior b
       LEFT JOIN chen_user u ON u.chen_id = b.chen_user_id
       LEFT JOIN chen_species s ON s.chen_id = b.chen_species_id
       ORDER BY b.chen_id DESC LIMIT ? OFFSET ?`,
      [parseInt(chen_size, 10), chen_offset]
    );
    const [chen_total] = await chen_pool.query('SELECT COUNT(*) AS cnt FROM chen_behavior');
    chen_res.json({ code: 0, msg: 'ok', data: { chen_list: chen_rows, chen_total: chen_total[0].cnt } });
  } catch (chen_err) {
    console.error('[chen_admin.behaviorList]', chen_err.message);
    chen_res.json({ code: 1, msg: '查询失败：' + chen_err.message, data: null });
  }
}

module.exports = {
  chen_adminLogin, chen_stats,
  chen_userList, chen_behaviorList,
  chen_speciesList, chen_speciesCreate, chen_speciesUpdate, chen_speciesDelete,
};
