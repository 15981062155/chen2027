// 姓名：【陈曦】 | 学号：【24001010121】 | 时间：2026-12-03 | 大模型：Trae AI

const chen_systemPrompt = `你是一位专业的海洋生物科普助手。请对用户上传的图片进行分析，严格按以下JSON格式返回结果：
{
  "identified": true 或 false,
  "name": "中文名称（若无法识别则填空字符串）",
  "latin": "拉丁学名（若无法识别则填空字符串）",
  "category": "分类（鱼类/珊瑚/甲壳类/软体/海鸟/哺乳动物/爬行动物/植物/其他/非海洋生物）",
  "intro": "100字以内科普介绍，涵盖栖息深度、分布海域、有趣事实",
  "fact": "一句有趣的冷知识",
  "confidence": 0.0 到 1.0 的置信度
}
如果图片不是海洋生物，identified 设为 false，intro 中友好提示用户重新拍摄。
只返回 JSON，不要任何额外文字或 Markdown 代码块标记。`;

async function chen_identify(chen_req, chen_res) {
  const { chen_image, chen_user_question } = chen_req.body || {};
  if (!chen_image) return chen_res.json({ code: 1, msg: '缺少图片数据', data: null });

  const chen_apiKey = process.env.SILICONFLOW_API_KEY;
  const chen_model = process.env.SILICONFLOW_MODEL || 'deepseek-ai/DeepSeek-V4-Flash';
  const chen_url = process.env.SILICONFLOW_URL;
  if (!chen_apiKey || !chen_url) {
    return chen_res.json({ code: 1, msg: 'AI 服务未配置（缺少 API Key）', data: null });
  }

  const chen_userMsg = chen_user_question
    ? `用户补充问题：${chen_user_question}\n请结合图片回答。`
    : '请识别这张图片中的海洋生物，并给出科普介绍。';

  const chen_body = JSON.stringify({
    model: chen_model,
    messages: [
      { role: 'system', content: chen_systemPrompt },
      {
        role: 'user',
        content: [
          { type: 'text', text: chen_userMsg },
          { type: 'image_url', image_url: { url: chen_image } },
        ],
      },
    ],
    temperature: 0.3,
    max_tokens: 800,
  });

  try {
    const chen_ctrl = new AbortController();
    const chen_timer = setTimeout(() => chen_ctrl.abort(), 30000);
    const chen_resp = await fetch(chen_url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${chen_apiKey}`,
      },
      body: chen_body,
      signal: chen_ctrl.signal,
    });
    clearTimeout(chen_timer);
    const chen_json = await chen_resp.json();
    console.log('[chen_ai.raw]', JSON.stringify(chen_json).slice(0, 300));

    const chen_content = chen_json.choices && chen_json.choices[0] && chen_json.choices[0].message && chen_json.choices[0].message.content;
    if (!chen_content) {
      return chen_res.json({ code: 1, msg: 'AI 返回为空', data: chen_json });
    }

    let chen_parsed = null;
    try {
      let chen_clean = chen_content.trim();
      chen_clean = chen_clean.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/i, '');
      const chen_match = chen_clean.match(/\{[\s\S]*\}/);
      if (chen_match) chen_clean = chen_match[0];
      chen_parsed = JSON.parse(chen_clean);
    } catch (chen_pErr) {
      console.warn('[chen_ai.parse]', chen_pErr.message);
      chen_parsed = { identified: false, name: '', intro: chen_content };
    }

    chen_res.json({
      code: 0,
      msg: 'ok',
      data: chen_parsed,
    });
  } catch (chen_err) {
    console.error('[chen_ai]', chen_err.message);
    chen_res.json({ code: 1, msg: 'AI 服务调用失败：' + chen_err.message, data: null });
  }
}

module.exports = { chen_identify };
