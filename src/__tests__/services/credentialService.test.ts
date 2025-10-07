import { CredentialService } from '../../services/credentialService';
import pool from '../../config/database';

// Mock the database pool
jest.mock('../../config/database', () => ({
  query: jest.fn(),
}));

const mockPool = pool as jest.Mocked<typeof pool>;

describe('CredentialService', () => {
  let credentialService: CredentialService;

  beforeEach(() => {
    credentialService = new CredentialService();
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a new credential', async () => {
      const credentialData = {
        credentialData: { name: 'John Doe', email: 'john@example.com' },
        issuedBy: 'worker-1',
        issuedAt: new Date('2023-01-01'),
        isVerified: false
      };

      const mockResult = {
        rows: [{
          id: 'test-id',
          credential_data: JSON.stringify(credentialData.credentialData),
          issued_by: credentialData.issuedBy,
          issued_at: credentialData.issuedAt,
          is_verified: credentialData.isVerified,
          verified_by: null,
          verified_at: null
        }]
      };

      (mockPool.query as jest.Mock).mockResolvedValueOnce(mockResult);

      const result = await credentialService.create(credentialData);

      expect(result.id).toBe('test-id');
      expect(result.credentialData).toEqual(credentialData.credentialData);
      expect(result.issuedBy).toBe(credentialData.issuedBy);
      expect(mockPool.query).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO credentials'),
        expect.arrayContaining([
          expect.any(String),
          JSON.stringify(credentialData.credentialData),
          credentialData.issuedBy,
          credentialData.issuedAt,
          credentialData.isVerified
        ])
      );
    });
  });

  describe('findByCredentialData', () => {
    it('should find credential by data', async () => {
      const credentialData = { name: 'John Doe', email: 'john@example.com' };
      const mockResult = {
        rows: [{
          id: 'test-id',
          credential_data: JSON.stringify(credentialData),
          issued_by: 'worker-1',
          issued_at: new Date('2023-01-01'),
          is_verified: false,
          verified_by: null,
          verified_at: null
        }]
      };

      (mockPool.query as jest.Mock).mockResolvedValueOnce(mockResult);

      const result = await credentialService.findByCredentialData(credentialData);

      expect(result).not.toBeNull();
      expect(result?.id).toBe('test-id');
      expect(result?.credentialData).toEqual(credentialData);
    });

    it('should return null when credential not found', async () => {
      const credentialData = { name: 'John Doe', email: 'john@example.com' };
      const mockResult = { rows: [] };

      (mockPool.query as jest.Mock).mockResolvedValueOnce(mockResult);

      const result = await credentialService.findByCredentialData(credentialData);

      expect(result).toBeNull();
    });
  });

  describe('markAsVerified', () => {
    it('should mark credential as verified', async () => {
      const id = 'test-id';
      const verifiedBy = 'worker-2';

      (mockPool.query as jest.Mock).mockResolvedValueOnce({ rows: [] });

      await credentialService.markAsVerified(id, verifiedBy);

      expect(mockPool.query).toHaveBeenCalledWith(
        expect.stringContaining('UPDATE credentials'),
        [verifiedBy, id]
      );
    });
  });
});
