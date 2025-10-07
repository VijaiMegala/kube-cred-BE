import Joi from 'joi';

export interface ValidationResult {
  isValid: boolean;
  error?: string;
}

const credentialDataSchema = Joi.object().min(1).unknown(true).required();

export const validateCredentialData = (credentialData: any): ValidationResult => {
  // Handle null/undefined cases explicitly
  if (credentialData === null || credentialData === undefined) {
    return {
      isValid: false,
      error: 'Credential data is required'
    };
  }

  const { error } = credentialDataSchema.validate(credentialData);
  
  if (error) {
    return {
      isValid: false,
      error: error.details[0].message
    };
  }
  
  return { isValid: true };
};
