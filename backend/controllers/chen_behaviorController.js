// 姓名：【陈曦】 | 学号：【24001010121】 | 时间：2026-12-03 | 大模型：Trae AI
const chen_pool = require('../config/chen_db');

async function chen_log(chen_req, chen_res) {
  const { chen_user_id, chen_species_id, chen_action } = chen_req.body || {};
  if (!chen_user_id || !chen_species_id || !chen_action) {
    return chen_res.json({ code: 1, msg: '参数错误', data: null });
  }
  try {
    await chen_pool.query(
      'INSERT INTO chen_behavior (chen_user_id, chen_species_id, chen_action) VALUES (?, ?, ?)',
      [chen_user_id, chen_species_id, chen_action]
    );
    if (chen_action === 'fav') {
      await chen_pool.query('UPDATE chen_species SET chen_favorites = chen_favorites + 1 WHERE chen_id = ?', [chen_species_id]);
    } else if (chen_action === 'unfav') {
      await chen_pool.query(
        'UPDATE chen_species SET chen_favorites = GREATEST(chen_favorites - 1, 0) WHERE chen_id = ?',
        [chen_species_id]
      );
      await chen_pool.query(
        'DELETE FROM chen_behavior WHERE chen_user_id = ? AND chen_species_id = ? AND chen_action = ?',
        [chen_user_id, chen_species_id, 'fav']
      );
    }
    chen_res.json({ code: 0, msg: '记录成功', data: null });
  } catch (chen_err) {
    console.error('[chen_behavior.log]', chen_err.message);
    chen_res.json({ code: 1, msg: '记录失败：' + chen_err.message, data: null });
  }
}

async function chen_favorites(chen_req, chen_res) {
  const chen_user_id = parseInt(chen_req.params.chen_user_id, 10);
  if (!chen_user_id) return chen_res.json({ code: 1, msg: '参数错误', data: null });
  try {
    const [chen_rows] = await chen_pool.query(
      `SELECT s.chen_id, s.chen_name, s.chen_latin, s.chen_category, s.chen_image_local, s.chen_intro, b.chen_created_at AS chen_fav_time
       FROM chen_behavior b
       JOIN chen_species s ON b.chen_species_id = s.chen_id
       WHERE b.chen_user_id = ? AND b.chen_action = 'fav'
       ORDER BY b.chen_created_at DESC`,
      [chen_user_id]
    );
    chen_res.json({ code: 0, msg: 'ok', data: chen_rows });
  } catch (chen_err) {
    console.error('[chen_behavior.favorites]', chen_err.message);
    chen_res.json({ code: 1, msg: '查询失败：' + chen_err.message, data: null });
  }
}

async function chen_isFav(chen_req, chen_res) {
  const chen_user_id = parseInt(chen_req.query.chen_user_id, 10);
  const chen_species_id = parseInt(chen_req.query.chen_species_id, 10);
  if (!chen_user_id || !chen_species_id) return chen_res.json({ code: 0, msg: 'ok', data: { chen_fav: false } });
  try {
    const [chen_rows] = await chen_pool.query(
      "SELECT chen_id FROM chen_behavior WHERE chen_user_id = ? AND chen_species_id = ? AND chen_action = 'fav' LIMIT 1",
      [chen_user_id, chen_species_id]
    );
    chen_res.json({ code: 0, msg: 'ok', data: { chen_fav: chen_rows.length > 0 } });
  } catch (chen_err) {
    chen_res.json({ code: 1, msg: '查询失败', data: null });
  }
}

module.exports = { chen_log, chen_favorites, chen_isFav };
