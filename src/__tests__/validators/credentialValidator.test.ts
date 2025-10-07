import { validateCredentialData } from '../../validators/credentialValidator';

describe('CredentialValidator', () => {
  describe('validateCredentialData', () => {
    it('should validate valid credential data', () => {
      const validData = {
        name: 'John Doe',
        email: 'john@example.com',
        role: 'developer'
      };

      const result = validateCredentialData(validData);
      expect(result.isValid).toBe(true);
      expect(result.error).toBeUndefined();
    });

    it('should reject empty object', () => {
      const emptyData = {};

      const result = validateCredentialData(emptyData);
      expect(result.isValid).toBe(false);
      expect(result.error).toBeDefined();
    });

    it('should reject null data', () => {
      const result = validateCredentialData(null);
      expect(result.isValid).toBe(false);
      expect(result.error).toBeDefined();
    });

    it('should reject undefined data', () => {
      const result = validateCredentialData(undefined);
      expect(result.isValid).toBe(false);
      expect(result.error).toBeDefined();
    });

    it('should validate complex nested data', () => {
      const complexData = {
        user: {
          id: 123,
          profile: {
            name: 'Jane Doe',
            preferences: ['email', 'sms']
          }
        },
        metadata: {
          created: '2023-01-01',
          version: '1.0'
        }
      };

      const result = validateCredentialData(complexData);
      expect(result.isValid).toBe(true);
    });
  });
});
