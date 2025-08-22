import Web3 from 'web3';
import { AbiItem } from 'web3-utils';

// Contract ABIs
import policyRegistryAbi from '../contracts/PolicyRegistry.json';
import underwriterAbi from '../contracts/Underwriter.json';
import claimsProcessorAbi from '../contracts/ClaimsProcessor.json';

export class InsuranceContracts {
  private web3: Web3;
  private policyRegistry: any;
  private underwriter: any;
  private claimsProcessor: any;

  constructor() {
    if (typeof window !== 'undefined' && typeof window.ethereum !== 'undefined') {
      this.web3 = new Web3(window.ethereum);
      this.initializeContracts();
    } else {
      throw new Error('Please install MetaMask');
    }
  }

  private initializeContracts() {
    const networkId = '5777'; // Local development network
    const networkSettings = {
      policyRegistry: {
        address: '0x...PolicyRegistryAddress...',
      },
      underwriter: {
        address: '0x...UnderwriterAddress...',
      },
      claimsProcessor: {
        address: '0x...ClaimsProcessorAddress...',
      },
    };

    this.policyRegistry = new this.web3.eth.Contract(
      policyRegistryAbi as AbiItem[],
      networkSettings.policyRegistry.address
    );

    this.underwriter = new this.web3.eth.Contract(
      underwriterAbi as AbiItem[],
      networkSettings.underwriter.address
    );

    this.claimsProcessor = new this.web3.eth.Contract(
      claimsProcessorAbi as AbiItem[],
      networkSettings.claimsProcessor.address
    );
  }

  // Policy creation
  async createPolicy(
    beneficiary: string,
    coverageAmount: string,
    startDate: string,
    endDate: string
  ) {
    const accounts = await this.web3.eth.getAccounts();
    const policyId = `POLICY-${Date.now()}`;
    
    try {
      await this.policyRegistry.methods.createPolicy(
        policyId,
        beneficiary,
        coverageAmount,
        startDate,
        endDate
      ).send({ from: accounts[0] });

      return policyId;
    } catch (error) {
      throw new Error(`Failed to create policy: ${error.message}`);
    }
  }

  // Underwriting simulation
  async processUnderwriting(policyId: string) {
    const accounts = await this.web3.eth.getAccounts();
    const randomApproval = Math.random() > 0.3; // 70% approval rate
    
    try {
      if (randomApproval) {
        await this.underwriter.methods.approvePolicy(policyId).send({ from: accounts[0] });
        await this.policyRegistry.methods.updatePolicyStatus(policyId, 1).send({ from: accounts[0] });
        return true;
      } else {
        await this.policyRegistry.methods.updatePolicyStatus(policyId, 2).send({ from: accounts[0] });
        return false;
      }
    } catch (error) {
      throw new Error(`Underwriting failed: ${error.message}`);
    }
  }

  // Claim submission
  async submitClaim(policyId: string) {
    const accounts = await this.web3.eth.getAccounts();
    
    try {
      await this.claimsProcessor.methods.submitClaim(policyId).send({ from: accounts[0] });
      return true;
    } catch (error) {
      throw new Error(`Claim submission failed: ${error.message}`);
    }
  }

  // Get policy status
  async getPolicyStatus(policyId: string) {
    const status = await this.policyRegistry.methods.policiesById(policyId).call();
    return status.status;
  }
}