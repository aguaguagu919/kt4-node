const Joi = require('joi');
const fields = { title: Joi.string().trim().max(200), content: Joi.string().allow('', null), published: Joi.boolean(), tags: Joi.array().items(Joi.string().trim().min(1).max(40)).max(25) };
const schemas = {
  post: Joi.object({ ...fields, title: fields.title.required(), tags: fields.tags.default([]) }).required(),
  postUpdate: Joi.object(fields).min(1).required()
};
exports.validate = name => (req, res, next) => {
  const { error, value } = schemas[name].validate(req.body);
  if (error) return res.status(400).json({ error: error.message });
  req.body = value;
  next();
};
