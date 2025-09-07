# User Authentication Lambda

AWS Lambda function for user registration and login using AWS Cognito and DynamoDB.

## Folder Structure

- `src/index.js`: Main Lambda function code.
- `test/`: Jest tests and event JSON files.
- `mocks/aws-mocks.js`: Mocks for Cognito and DynamoDB.
- `deploy/lambda.zip`: Deployment package.
- `.env`: Environment variables for local testing.

## Setup

1. Install Node.js and npm.
2. Run `npm install` to install dependencies.
3. (Optional) Install and start local DynamoDB: `dynamodb-local -p 8000`.
4. Create a DynamoDB table: `aws dynamodb create-table ...` (see Step 5).
5. Set up `.env` with environment variables.

## Environment Variables

- `LOCAL_TESTING`: Set to `true` for local testing, `false` for AWS.
- `USER_POOL_ID`: Cognito User Pool ID (mock for local).
- `CLIENT_ID`: Cognito App Client ID (mock for local).
- `USER_TABLE`: DynamoDB table name (default: `Users`).
- `AWS_REGION`: AWS region (default: `us-east-1`).

## Testing Locally

1. Run `npm test` to execute Jest tests.
2. Modify `mocks/aws-mocks.js` for different scenarios (e.g., errors).

## Deploying to AWS

1. Run `npm run package` to create `deploy/lambda.zip`.
2. Create Cognito User Pool and DynamoDB table in AWS.
3. Deploy Lambda function via AWS Console or CLI.
4. Set environment variables in Lambda (remove `LOCAL_TESTING`).
5. Test via API Gateway.

## Dependencies

- `aws-sdk`: AWS SDK for Node.js.
- `uuid`: For generating unique IDs.
- `jest`: Testing framework.
- `aws-sdk-client-mock`: Mocks AWS services.
- `@aws-sdk/client-cognito-identity-provider`: Cognito client.
- `@aws-sdk/client-dynamodb`: DynamoDB client.
