const { handler } = require('../src/index');
const { cognitoMock, dynamoMock } = require('../mocks/aws-mocks');
require('dotenv').config();

// Test events
const registerEvent = require('./events/register.json');
const loginEvent = require('./events/login.json');
const invalidEvent = require('./events/invalid.json');

// Mock context
const context = { awsRequestId: 'mock-request-id-123' };

describe('Lambda Handler', () => {
    beforeEach(() => {
        cognitoMock.reset();
        dynamoMock.reset();
        process.env.LOCAL_TESTING = 'true';
        process.env.USER_POOL_ID = 'mock-user-pool-id';
        process.env.CLIENT_ID = 'mock-client-id';
        process.env.USER_TABLE = 'Users';
        process.env.AWS_REGION = 'us-east-1';
    });

    test('should register a user successfully', async () => {
        const result = await handler(registerEvent, context);
        expect(result.statusCode).toBe(200);
        expect(JSON.parse(result.body)).toEqual({
            message: 'User registered successfully',
            userId: 'mock-user-id-123'
        });
    });

    test('should login a user successfully', async () => {
        const result = await handler(loginEvent, context);
        expect(result.statusCode).toBe(200);
        const body = JSON.parse(result.body);
        expect(body.message).toBe('Login successful');
        expect(body.accessToken).toBe('mock-access-token');
    });

    test('should handle invalid action', async () => {
        const result = await handler(invalidEvent, context);
        expect(result.statusCode).toBe(400);
        expect(JSON.parse(result.body)).toEqual({ error: 'Invalid action specified' });
    });

    test('should handle missing fields in registration', async () => {
        const invalidRegisterEvent = {
            body: JSON.stringify({ action: 'register', email: 'test@example.com' })
        };
        const result = await handler(invalidRegisterEvent, context);
        expect(result.statusCode).toBe(400);
        expect(JSON.parse(result.body)).toEqual({ error: 'Missing required fields' });
    });
});