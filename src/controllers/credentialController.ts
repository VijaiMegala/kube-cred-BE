import { Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { Credential, CreateCredentialRequest, VerifyCredentialRequest, CredentialResponse } from '../models/Credential';
import { CredentialService } from '../services/credentialService';
import { validateCredentialData } from '../validators/credentialValidator';

export class CredentialController {
  private credentialService: CredentialService;

  constructor() {
    this.credentialService = new CredentialService();
  }

  public issueCredential = async (req: Request, res: Response): Promise<void> => {
    try {
      const { credentialData }: CreateCredentialRequest = req.body;
      const workerId = process.env.WORKER_ID || 'worker-1';

      // Validate input
      const validation = validateCredentialData(credentialData);
      if (!validation.isValid) {
        res.status(400).json({
          success: false,
          message: validation.error,
          workerId
        });
        return;
      }

      // Check if credential already exists
      const existingCredential = await this.credentialService.findByCredentialData(credentialData);
      if (existingCredential) {
        res.status(409).json({
          success: false,
          message: 'Credential already issued',
          data: existingCredential,
          workerId,
          timestamp: new Date()
        });
        return;
      }

      // Create new credential
      const newCredential: Omit<Credential, 'id'> = {
        credentialData,
        issuedBy: workerId,
        issuedAt: new Date(),
        isVerified: false
      };

      const createdCredential = await this.credentialService.create(newCredential);

      const response: CredentialResponse = {
        success: true,
        message: 'Credential issued successfully',
        data: createdCredential,
        workerId,
        timestamp: new Date()
      };

      res.status(201).json(response);
    } catch (error) {
      console.error('Error issuing credential:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error',
        workerId: process.env.WORKER_ID || 'worker-1'
      });
    }
  };

  public verifyCredential = async (req: Request, res: Response): Promise<void> => {
    try {
      const { credentialData }: VerifyCredentialRequest = req.body;
      const workerId = process.env.WORKER_ID || 'worker-1';

      // Validate input
      const validation = validateCredentialData(credentialData);
      if (!validation.isValid) {
        res.status(400).json({
          success: false,
          message: validation.error,
          workerId
        });
        return;
      }

      // Find credential
      const credential = await this.credentialService.findByCredentialData(credentialData);
      if (!credential) {
        res.status(404).json({
          success: false,
          message: 'Credential not found',
          workerId,
          timestamp: new Date()
        });
        return;
      }

      // Mark as verified if not already
      if (!credential.isVerified) {
        await this.credentialService.markAsVerified(credential.id, workerId);
        credential.isVerified = true;
        credential.verifiedBy = workerId;
        credential.verifiedAt = new Date();
      }

      const response: CredentialResponse = {
        success: true,
        message: 'Credential verified successfully',
        data: credential,
        workerId,
        timestamp: new Date()
      };

      res.status(200).json(response);
    } catch (error) {
      console.error('Error verifying credential:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error',
        workerId: process.env.WORKER_ID || 'worker-1'
      });
    }
  };

  public getCredentialById = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const workerId = process.env.WORKER_ID || 'worker-1';

      const credential = await this.credentialService.findById(id);
      if (!credential) {
        res.status(404).json({
          success: false,
          message: 'Credential not found',
          workerId
        });
        return;
      }

      res.status(200).json({
        success: true,
        message: 'Credential retrieved successfully',
        data: credential,
        workerId
      });
    } catch (error) {
      console.error('Error retrieving credential:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error',
        workerId: process.env.WORKER_ID || 'worker-1'
      });
    }
  };
}
