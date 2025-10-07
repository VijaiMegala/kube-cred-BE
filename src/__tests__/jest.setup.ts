// Test setup file
process.env.NODE_ENV = 'test';
process.env.WORKER_ID = 'test-worker';
process.env.DB_HOST = 'localhost';
process.env.DB_PORT = '5432';
process.env.DB_NAME = 'kube_credentials_test';
process.env.DB_USER = 'postgres';
process.env.DB_PASSWORD = 'password';
