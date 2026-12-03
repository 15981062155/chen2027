// 姓名：【陈曦】 | 学号：【24001010121】 | 时间：2026-12-03 | 大模型：Trae AI
const chen_pool = require('../config/chen_db');

async function chen_list(chen_req, chen_res) {
  const { chen_category, chen_page = 1, chen_size = 8 } = chen_req.query;
  const chen_offset = (parseInt(chen_page, 10) - 1) * parseInt(chen_size, 10);
  const chen_limit = parseInt(chen_size, 10);
  try {
    let chen_sql = 'SELECT chen_id, chen_name, chen_latin, chen_category, chen_image_local, chen_image_url, chen_intro, chen_views, chen_favorites FROM chen_species';
    const chen_params = [];
    if (chen_category) {
      chen_sql += ' WHERE chen_category = ?';
      chen_params.push(chen_category);
    }
    chen_sql += ' ORDER BY chen_sort DESC, chen_id DESC LIMIT ? OFFSET ?';
    chen_params.push(chen_limit, chen_offset);
    const [chen_rows] = await chen_pool.query(chen_sql, chen_params);
    chen_res.json({ code: 0, msg: 'ok', data: chen_rows });
  } catch (chen_err) {
    console.error('[chen_species.list]', chen_err.message);
    chen_res.json({ code: 1, msg: '查询失败：' + chen_err.message, data: null });
  }
}

async function chen_detail(chen_req, chen_res) {
  const chen_id = parseInt(chen_req.params.chen_id, 10);
  if (!chen_id) return chen_res.json({ code: 1, msg: '参数错误', data: null });
  try {
    const [chen_rows] = await chen_pool.query(
      'SELECT * FROM chen_species WHERE chen_id = ?',
      [chen_id]
    );
    if (chen_rows.length === 0) return chen_res.json({ code: 1, msg: '物种不存在', data: null });
    await chen_pool.query('UPDATE chen_species SET chen_views = chen_views + 1 WHERE chen_id = ?', [chen_id]);
    chen_res.json({ code: 0, msg: 'ok', data: chen_rows[0] });
  } catch (chen_err) {
    console.error('[chen_species.detail]', chen_err.message);
    chen_res.json({ code: 1, msg: '查询失败：' + chen_err.message, data: null });
  }
}

async function chen_search(chen_req, chen_res) {
  const { chen_keyword } = chen_req.query;
  if (!chen_keyword) return chen_res.json({ code: 0, msg: 'ok', data: [] });
  try {
    const [chen_rows] = await chen_pool.query(
      "SELECT chen_id, chen_name, chen_latin, chen_category, chen_image_local, chen_intro FROM chen_species WHERE chen_name LIKE ? OR chen_latin LIKE ? OR chen_intro LIKE ? LIMIT 30",
      [`%${chen_keyword}%`, `%${chen_keyword}%`, `%${chen_keyword}%`]
    );
    chen_res.json({ code: 0, msg: 'ok', data: chen_rows });
  } catch (chen_err) {
    console.error('[chen_species.search]', chen_err.message);
    chen_res.json({ code: 1, msg: '搜索失败：' + chen_err.message, data: null });
  }
}

async function chen_categories(chen_req, chen_res) {
  try {
    const [chen_rows] = await chen_pool.query(
      'SELECT chen_category, COUNT(*) AS cnt FROM chen_species GROUP BY chen_category ORDER BY cnt DESC'
    );
    chen_res.json({ code: 0, msg: 'ok', data: chen_rows });
  } catch (chen_err) {
    console.error('[chen_species.categories]', chen_err.message);
    chen_res.json({ code: 1, msg: '查询失败：' + chen_err.message, data: null });
  }
}

module.exports = { chen_list, chen_detail, chen_search, chen_categories };
