# Kube Credential Backend

A robust Node.js/TypeScript backend API for managing Kubernetes credentials in a microservices architecture. This service provides secure credential issuance, verification, and management capabilities.

## 🚀 Features

- **Credential Management**: Issue and verify Kubernetes credentials
- **Database Integration**: PostgreSQL with connection pooling
- **Security**: Helmet.js for security headers, CORS support
- **Monitoring**: Health check endpoints and request logging
- **Testing**: Jest test suite with TypeScript support
- **Docker Support**: Containerized deployment with health checks
- **Worker Support**: Multi-worker architecture ready

## 📋 Prerequisites

- Node.js 18+ 
- PostgreSQL 12+
- npm or yarn
- Docker (optional)

## 🛠️ Installation

### 1. Clone the Repository

```bash
git clone https://github.com/VijaiMegala/kube-cred-BE.git
cd kube-cred-BE
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Environment Configuration

Copy the example environment file and configure your settings:

```bash
cp env.example .env
```

Edit `.env` with your configuration:

```env
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=kube_credentials
DB_USER=postgres
DB_PASSWORD=your_password

# Server Configuration
PORT=3000
NODE_ENV=development

# Worker Configuration
WORKER_ID=worker-1
```

### 4. Database Setup

#### Option A: Using Docker (Recommended)

```bash
# Start PostgreSQL with Docker
docker run --name kube-cred-db \
  -e POSTGRES_DB=kube_credentials \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=password \
  -p 5432:5432 \
  -d postgres:15-alpine
```

#### Option B: Local PostgreSQL

1. Install PostgreSQL locally
2. Create database: `createdb kube_credentials`
3. Update `.env` with your PostgreSQL credentials

### 5. Initialize Database

```bash
# Run database initialization script
npm run build
node dist/scripts/initDatabase.js
```

## 🚀 Running the Application

### Development Mode

```bash
npm run dev
```

The server will start on `http://localhost:3000` with hot reload enabled.

### Production Mode

```bash
# Build the application
npm run build

# Start the application
npm start
```

### Using Docker

```bash
# Build Docker image
docker build -t kube-cred-backend .

# Run container
docker run -p 3000:3000 \
  -e DB_HOST=host.docker.internal \
  -e DB_USER=postgres \
  -e DB_PASSWORD=password \
  kube-cred-backend
```

## 🧪 Testing

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch
```

## 📚 API Documentation

### Base URL
```
http://localhost:3000
```

### Health Check
```http
GET /health
```

**Response:**
```json
{
  "success": true,
  "message": "Service is healthy",
  "workerId": "worker-1",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

### Credential Management

#### Issue Credential
```http
POST /api/credentials/issue
Content-Type: application/json

{
  "credentialData": {
    "namespace": "default",
    "serviceAccount": "my-service-account",
    "permissions": ["get", "list", "watch"]
  }
}
```

**Response:**
```json
{
  "success": true,
  "message": "Credential issued successfully",
  "data": {
    "id": "uuid-here",
    "credentialData": { ... },
    "issuedBy": "worker-1",
    "issuedAt": "2024-01-01T00:00:00.000Z",
    "isVerified": false
  },
  "workerId": "worker-1",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

#### Verify Credential
```http
POST /api/credentials/verify
Content-Type: application/json

{
  "credentialData": {
    "namespace": "default",
    "serviceAccount": "my-service-account"
  }
}
```

#### Get Credential by ID
```http
GET /api/credentials/{id}
```

## 🏗️ Project Structure

```
src/
├── config/
│   └── database.ts          # Database configuration
├── controllers/
│   └── credentialController.ts  # API controllers
├── middleware/
│   └── errorHandler.ts      # Error handling middleware
├── models/
│   └── Credential.ts        # TypeScript interfaces
├── routes/
│   └── credentialRoutes.ts  # API routes
├── scripts/
│   └── initDatabase.ts      # Database initialization
├── services/
│   └── credentialService.ts # Business logic
├── validators/
│   └── credentialValidator.ts # Input validation
└── server.ts                # Application entry point
```

## 🔧 Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `DB_HOST` | Database host | `localhost` |
| `DB_PORT` | Database port | `5432` |
| `DB_NAME` | Database name | `kube_credentials` |
| `DB_USER` | Database user | `postgres` |
| `DB_PASSWORD` | Database password | `password` |
| `PORT` | Server port | `3000` |
| `NODE_ENV` | Environment | `development` |
| `WORKER_ID` | Worker identifier | `worker-1` |

### Database Schema

The application uses a single `credentials` table with the following structure:

```sql
CREATE TABLE credentials (
  id UUID PRIMARY KEY,
  credential_data JSONB NOT NULL,
  issued_by VARCHAR(255) NOT NULL,
  issued_at TIMESTAMP WITH TIME ZONE NOT NULL,
  is_verified BOOLEAN DEFAULT FALSE,
  verified_by VARCHAR(255),
  verified_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

## 🚀 Deployment

### Docker Deployment

1. Build the image:
```bash
docker build -t kube-cred-backend .
```

2. Run with environment variables:
```bash
docker run -d \
  --name kube-cred-backend \
  -p 3000:3000 \
  -e DB_HOST=your-db-host \
  -e DB_USER=your-db-user \
  -e DB_PASSWORD=your-db-password \
  kube-cred-backend
```

### Kubernetes Deployment

Create a deployment YAML:

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: kube-cred-backend
spec:
  replicas: 3
  selector:
    matchLabels:
      app: kube-cred-backend
  template:
    metadata:
      labels:
        app: kube-cred-backend
    spec:
      containers:
      - name: kube-cred-backend
        image: kube-cred-backend:latest
        ports:
        - containerPort: 3000
        env:
        - name: DB_HOST
          value: "postgres-service"
        - name: DB_USER
          valueFrom:
            secretKeyRef:
              name: db-secret
              key: username
        - name: DB_PASSWORD
          valueFrom:
            secretKeyRef:
              name: db-secret
              key: password
        livenessProbe:
          httpGet:
            path: /health
            port: 3000
          initialDelaySeconds: 30
          periodSeconds: 10
        readinessProbe:
          httpGet:
            path: /health
            port: 3000
          initialDelaySeconds: 5
          periodSeconds: 5
```

## 🔍 Monitoring

The application includes built-in health checks and logging:

- **Health Check**: `GET /health` - Returns service status
- **Request Logging**: Morgan middleware for HTTP request logging
- **Error Handling**: Centralized error handling with proper HTTP status codes

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Commit your changes: `git commit -am 'Add some feature'`
4. Push to the branch: `git push origin feature-name`
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:

- Create an issue in the GitHub repository
- Check the API documentation above
- Review the test files for usage examples

## 🔄 Changelog

### v1.0.0
- Initial release
- Credential issuance and verification
- PostgreSQL integration
- Docker support
- Health check endpoints
- Comprehensive test suite
