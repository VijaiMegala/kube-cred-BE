export interface Credential {
  id: string;
  credentialData: Record<string, any>;
  issuedBy: string;
  issuedAt: Date;
  isVerified: boolean;
  verifiedBy?: string;
  verifiedAt?: Date;
}

export interface CreateCredentialRequest {
  credentialData: Record<string, any>;
}

export interface VerifyCredentialRequest {
  credentialData: Record<string, any>;
}

export interface CredentialResponse {
  success: boolean;
  message: string;
  data?: Credential;
  workerId?: string;
  timestamp?: Date;
}
