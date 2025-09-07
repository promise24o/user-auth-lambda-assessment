const { mockClient } = require('aws-sdk-client-mock');
const { CognitoIdentityProviderClient, SignUpCommand, InitiateAuthCommand } = require('@aws-sdk/client-cognito-identity-provider');
const { DynamoDBDocumentClient, PutCommand } = require('@aws-sdk/client-dynamodb');

// Mock Cognito client
const cognitoMock = mockClient(CognitoIdentityProviderClient);

// Mock DynamoDB client
const dynamoMock = mockClient(DynamoDBDocumentClient);

// Mock Cognito SignUp response
cognitoMock.on(SignUpCommand).resolves({
    UserSub: 'mock-user-id-123',
    CodeDeliveryDetails: { Destination: 'test@example.com' }
});

// Mock Cognito InitiateAuth response
cognitoMock.on(InitiateAuthCommand).resolves({
    AuthenticationResult: {
        AccessToken: 'mock-access-token',
        IdToken: 'mock-id-token',
        RefreshToken: 'mock-refresh-token'
    }
});

// Mock DynamoDB PutCommand response
dynamoMock.on(PutCommand).resolves({});

module.exports = { cognitoMock, dynamoMock };