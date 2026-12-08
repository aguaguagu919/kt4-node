const Joi = require('joi');
const id = Joi.number().integer().positive().max(2147483647);
function idParam(req, res, next) {
  const result = id.required().validate(req.params.id);
  if (result.error) return res.status(400).json({ error: 'Invalid id' });
  req.itemId = result.value;
  next();
}
function paging(req, res, next) {
  const fields = { page: id.max(1000000).default(1), limit: id.max(100).default(10), search: Joi.string().max(200) };
  if (req.baseUrl === '/api/posts') Object.assign(fields, { published: Joi.boolean(), authorId: id });
  const { value, error } = Joi.object(fields).validate(req.query);
  if (error) return res.status(400).json({ error: error.message });
  req.filters = value;
  next();
}
module.exports = { idParam, paging };
