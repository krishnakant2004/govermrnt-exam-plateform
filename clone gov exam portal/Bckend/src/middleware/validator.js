const Joi = require('joi');

const validateRequest = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.body, { abortEarly: false });
    
    if (error) {
      const errors = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message
      }));
      
      return res.status(400).json({
        error: 'Validation failed',
        details: errors
      });
    }
    
    next();
  };
};

// Validation Schemas
const schemas = {
  register: Joi.object({
    email: Joi.string().email().required(),
    username: Joi.string().alphanum().min(3).max(50).required(),
    password: Joi.string().min(6).required(),
    firstName: Joi.string().max(100),
    lastName: Joi.string().max(100),
    role: Joi.string().valid('student', 'educator').default('student')
  }),

  login: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required()
  }),

  createQuestion: Joi.object({
    subjectId: Joi.string().uuid().required(),
    topicId: Joi.string().uuid(),
    questionText: Joi.string().required(),
    optionA: Joi.string().required(),
    optionB: Joi.string().required(),
    optionC: Joi.string(),
    optionD: Joi.string(),
    optionE: Joi.string(),
    correctAnswer: Joi.string().valid('A', 'B', 'C', 'D', 'E').required(),
    explanation: Joi.string(),
    difficulty: Joi.string().valid('easy', 'medium', 'hard', 'expert'),
    tags: Joi.array().items(Joi.string()),
    timeLimitSeconds: Joi.number().min(10).max(600),
    examTypeIds: Joi.array().items(Joi.string().uuid())
  }),

  createContest: Joi.object({
    title: Joi.string().min(5).max(255).required(),
    description: Joi.string(),
    examTypeId: Joi.string().uuid(),
    contestType: Joi.string().valid('practice', 'mock_test', 'contest', 'championship'),
    visibility: Joi.string().valid('public', 'private', 'restricted'),
    startTime: Joi.date().iso().required(),
    endTime: Joi.date().iso().greater(Joi.ref('startTime')).required(),
    durationMinutes: Joi.number().min(1).max(300).required(),
    questionIds: Joi.array().items(Joi.string().uuid()).min(1).required(),
    negativeMarking: Joi.boolean(),
    negativeMarksPerQuestion: Joi.number().min(0).max(1)
  })
};

module.exports = { validateRequest, schemas };