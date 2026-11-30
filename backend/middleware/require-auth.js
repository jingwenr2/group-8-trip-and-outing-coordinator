import { CognitoJwtVerifier } from 'aws-jwt-verify';

const userPoolId = process.env.COGNITO_USER_POOL_ID?.trim();
const clientId = process.env.COGNITO_APP_CLIENT_ID?.trim();
const verifier = userPoolId && clientId
  ? CognitoJwtVerifier.create({ userPoolId, clientId, tokenUse: 'access' })
  : null;

export default async function requireAuth(req, res, next) {
  const authorization = req.get('Authorization') ?? '';
  const token = /^Bearer ([^\s,]+)$/i.exec(authorization)?.[1];
  if (!token) {
    res.set('WWW-Authenticate', 'Bearer');
    return res.status(401).json({ message: 'A Cognito access token is required.' });
  }
  if (!verifier) {
    return res.status(503).json({ message: 'Authentication is not configured.' });
  }

  try {
    req.auth = await verifier.verify(token);
  } catch {
    res.set('WWW-Authenticate', 'Bearer error="invalid_token"');
    return res.status(401).json({ message: 'The Cognito access token is invalid or expired.' });
  }

  return next();
}
