import { Pool } from 'pg';
import { v4 as uuidv4 } from 'uuid';
import pool from '../config/database';
import { Credential } from '../models/Credential';

export class CredentialService {
  private db: Pool;

  constructor() {
    this.db = pool;
  }

  public async create(credentialData: Omit<Credential, 'id'>): Promise<Credential> {
    const id = uuidv4();
    const query = `
      INSERT INTO credentials (id, credential_data, issued_by, issued_at, is_verified)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `;
    
    const values = [
      id,
      JSON.stringify(credentialData.credentialData),
      credentialData.issuedBy,
      credentialData.issuedAt,
      credentialData.isVerified
    ];

    const result = await this.db.query(query, values);
    return this.mapRowToCredential(result.rows[0]);
  }

  public async findById(id: string): Promise<Credential | null> {
    const query = 'SELECT * FROM credentials WHERE id = $1';
    const result = await this.db.query(query, [id]);
    
    if (result.rows.length === 0) {
      return null;
    }
    
    return this.mapRowToCredential(result.rows[0]);
  }

  public async findByCredentialData(credentialData: Record<string, any>): Promise<Credential | null> {
    const query = 'SELECT * FROM credentials WHERE credential_data = $1';
    const result = await this.db.query(query, [JSON.stringify(credentialData)]);
    
    if (result.rows.length === 0) {
      return null;
    }
    
    return this.mapRowToCredential(result.rows[0]);
  }

  public async markAsVerified(id: string, verifiedBy: string): Promise<void> {
    const query = `
      UPDATE credentials 
      SET is_verified = true, verified_by = $1, verified_at = NOW()
      WHERE id = $2
    `;
    
    await this.db.query(query, [verifiedBy, id]);
  }

  public async getAllCredentials(): Promise<Credential[]> {
    const query = 'SELECT * FROM credentials ORDER BY issued_at DESC';
    const result = await this.db.query(query);
    
    return result.rows.map(row => this.mapRowToCredential(row));
  }

  private mapRowToCredential(row: any): Credential {
    // Handle both string and object credential_data
    let credentialData;
    if (typeof row.credential_data === 'string') {
      credentialData = JSON.parse(row.credential_data);
    } else {
      credentialData = row.credential_data;
    }

    return {
      id: row.id,
      credentialData,
      issuedBy: row.issued_by,
      issuedAt: new Date(row.issued_at),
      isVerified: row.is_verified,
      verifiedBy: row.verified_by || undefined,
      verifiedAt: row.verified_at ? new Date(row.verified_at) : undefined
    };
  }
}
