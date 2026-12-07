// 姓名：【陈曦】 | 学号：【24001010121】 | 时间：2026-12-08 | 大模型：Tencent Hunyuan Hy
const chen_crypto = require('crypto');

// 将明文密码转换为 32 位 MD5 摘要
function chen_md5(chen_text) {
  const chen_value = chen_text === null || chen_text === undefined ? '' : String(chen_text);
  return chen_crypto.createHash('md5').update(chen_value, 'utf8').digest('hex');
}

// 兼容历史明文数据：输入密码的 MD5 与库中值一致，或库中仍为明文且完全一致时均视为通过
function chen_passwordMatch(chen_input, chen_stored) {
  if (chen_input === null || chen_input === undefined || chen_stored === null || chen_stored === undefined) {
    return false;
  }
  const chen_inputText = String(chen_input);
  const chen_storedText = String(chen_stored);
  return chen_storedText === chen_md5(chen_inputText) || chen_storedText === chen_inputText;
}

module.exports = { chen_md5, chen_passwordMatch };
