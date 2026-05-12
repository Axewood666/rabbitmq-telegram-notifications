import * as Joi from 'joi';

export const baseEnvValidationSchema = Joi.object({
  RABBITMQ_URI: Joi.string().uri().required(),
  LOG_LEVEL: Joi.string()
    .valid('trace', 'debug', 'info', 'warn', 'error', 'fatal')
    .default('info'),
  NODE_ENV: Joi.string()
    .valid('development', 'production', 'test')
    .default('development'),
});
