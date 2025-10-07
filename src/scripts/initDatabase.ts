import pool from '../config/database';

const initDatabase = async () => {
  try {
    console.log('🔄 Initializing database...');
    
    // Create credentials table
    const createTableQuery = `
      CREATE TABLE IF NOT EXISTS credentials (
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
    `;

    await pool.query(createTableQuery);
    console.log('✅ Credentials table created successfully');

    // Create indexes for better performance
    const createIndexesQuery = `
      CREATE INDEX IF NOT EXISTS idx_credentials_credential_data ON credentials USING GIN (credential_data);
      CREATE INDEX IF NOT EXISTS idx_credentials_issued_by ON credentials (issued_by);
      CREATE INDEX IF NOT EXISTS idx_credentials_issued_at ON credentials (issued_at);
      CREATE INDEX IF NOT EXISTS idx_credentials_is_verified ON credentials (is_verified);
    `;

    await pool.query(createIndexesQuery);
    console.log('✅ Database indexes created successfully');

    console.log('🎉 Database initialization completed successfully');
  } catch (error) {
    console.error('❌ Database initialization failed:', error);
    throw error;
  }
};

// Run initialization if this file is executed directly
if (require.main === module) {
  initDatabase()
    .then(() => {
      console.log('Database initialization completed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Database initialization failed:', error);
      process.exit(1);
    });
}

export default initDatabase;
