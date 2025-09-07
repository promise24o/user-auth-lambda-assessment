const AWS = require('aws-sdk');
const { v4: uuidv4 } = require('uuid');

// Configure AWS SDK
const isLocal = process.env.LOCAL_TESTING === 'true';
const awsConfig = {
    region: process.env.AWS_REGION || 'us-east-1',
    ...(isLocal && {
        endpoint: 'http://localhost:8000', // Local DynamoDB endpoint
        credentials: { accessKeyId: 'mock', secretAccessKey: 'mock' }
    })
};
AWS.config.update(awsConfig);

const cognito = new AWS.CognitoIdentityServiceProvider({
    ...(isLocal && { endpoint: 'http://localhost:3000' })
});
const dynamodb = new AWS.DynamoDB.DocumentClient();

// Environment variables
const USER_POOL_ID = process.env.USER_POOL_ID || 'mock-user-pool-id';
const CLIENT_ID = process.env.CLIENT_ID || 'mock-client-id';
const USER_TABLE = process.env.USER_TABLE || 'Users';

// Configure logging
const logger = {
    info: (msg) => console.log(`INFO: ${msg}`),
    error: (msg) => console.error(`ERROR: ${msg}`)
};

exports.handler = async (event, context) => {
    try {
        const body = typeof event.body === 'string' ? JSON.parse(event.body) : event.body;
        const action = body.action;

        if (action === 'register') {
            return await handleRegistration(body, context);
        } else if (action === 'login') {
            return await handleLogin(body);
        } else {
            logger.error(`Invalid action: ${action}`);
            return {
                statusCode: 400,
                body: JSON.stringify({ error: 'Invalid action specified' })
            };
        }
    } catch (error) {
        logger.error(`Error processing request: ${error.message}`);
        return {
            statusCode: 500,
            body: JSON.stringify({ error: 'Internal server error' })
        };
    }
};

async function handleRegistration(body, context) {
    const { email, password, username, name } = body;

    if (!email || !password || !username || !name) {
        logger.error('Missing required fields for registration');
        return {
            statusCode: 400,
            body: JSON.stringify({ error: 'Missing required fields' })
        };
    }

    try {
        // Register user in Cognito
        const cognitoParams = {
            ClientId: CLIENT_ID,
            Username: email,
            Password: password,
            UserAttributes: [
                { Name: 'email', Value: email },
                { Name: 'name', Value: name }
            ]
        };

        const cognitoResponse = await cognito.signUp(cognitoParams).promise();
        const userId = cognitoResponse.UserSub;

        // Store user metadata in DynamoDB
        const dynamoParams = {
            TableName: USER_TABLE,
            Item: {
                userId,
                username,
                email,
                name,
                createdAt: new Date().toISOString(),
                requestId: context.awsRequestId || uuidv4()
            }
        };

        await dynamodb.put(dynamoParams).promise();
        logger.info(`User registered: ${email}`);

        return {
            statusCode: 200,
            body: JSON.stringify({ message: 'User registered successfully', userId })
        };
    } catch (error) {
        logger.error(`Registration error: ${error.message}`);
        return {
            statusCode: error.code === 'UsernameExistsException' ? 400 : 500,
            body: JSON.stringify({ error: error.message })
        };
    }
}

async function handleLogin(body) {
    const { email, password } = body;

    if (!email || !password) {
        logger.error('Missing required fields for login');
        return {
            statusCode: 400,
            body: JSON.stringify({ error: 'Missing required fields' })
        };
    }

    try {
        const params = {
            AuthFlow: 'USER_PASSWORD_AUTH',
            ClientId: CLIENT_ID,
            AuthParameters: {
                USERNAME: email,
                PASSWORD: password
            }
        };

        const response = await cognito.initiateAuth(params).promise();
        logger.info(`User logged in: ${email}`);

        return {
            statusCode: 200,
            body: JSON.stringify({
                message: 'Login successful',
                accessToken: response.AuthenticationResult.AccessToken,
                idToken: response.AuthenticationResult.IdToken,
                refreshToken: response.AuthenticationResult.RefreshToken
            })
        };
    } catch (error) {
        logger.error(`Login error: ${error.message}`);
        return {
            statusCode: error.code === 'NotAuthorizedException' ? 401 : 500,
            body: JSON.stringify({ error: error.message })
        };
    }
}