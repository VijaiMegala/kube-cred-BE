import { Router } from 'express';
import { CredentialController } from '../controllers/credentialController';

const router = Router();
const credentialController = new CredentialController();

// Issue credential endpoint
router.post('/issue', credentialController.issueCredential);

// Verify credential endpoint
router.post('/verify', credentialController.verifyCredential);

// Get credential by ID endpoint
router.get('/:id', credentialController.getCredentialById);

export default router;
