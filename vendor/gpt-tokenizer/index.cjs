const tokenizer = require('./o200k_base.js');
// 桌面只使用文本计数；不提供模型聊天消息计数等完整上游 API。
exports.countTokens = (text, options) => {
  if (typeof text !== 'string') throw new TypeError('Desktop tokenizer supports text counting only');
  return tokenizer.countTokens(text, options);
};
