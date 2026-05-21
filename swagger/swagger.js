const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Users REST API',
      version: '1.0.0',
      description: 'CRUD API for managing users — Node.js + Express + MySQL',
    },
    servers: [
      {
        url: process.env.BASE_URL || 'http://localhost:3000',
        description: 'Development server',
      },
    ],
    components: {
      schemas: {
        User: {
          type: 'object',
          properties: {
            id:         { type: 'integer', example: 1 },
            name:       { type: 'string',  example: 'Alice Smith' },
            email:      { type: 'string',  example: 'alice@example.com' },
            age:        { type: 'integer', example: 28, nullable: true },
            created_at: { type: 'string',  format: 'date-time' },
          },
        },
        UserInput: {
          type: 'object',
          required: ['name', 'email'],
          properties: {
            name:  { type: 'string',  example: 'Alice Smith' },
            email: { type: 'string',  example: 'alice@example.com' },
            age:   { type: 'integer', example: 28 },
          },
        },
        UserUpdate: {
          type: 'object',
          properties: {
            name:  { type: 'string',  example: 'Alice Updated' },
            email: { type: 'string',  example: 'alice2@example.com' },
            age:   { type: 'integer', example: 30 },
          },
        },
        SuccessResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: true },
            data:    { $ref: '#/components/schemas/User' },
          },
        },
        ErrorResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            message: { type: 'string',  example: 'User not found' },
          },
        },
      },
    },
  },
  apis: ['./routes/*.js'],
};

module.exports = swaggerJsdoc(options);