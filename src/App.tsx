import React, { useState } from 'react';
import { InsuranceContracts } from './contracts/InsuranceContracts';
import './App.css';

function App() {
  const [contracts, setContracts] = useState<InsuranceContracts | null>(null);
  const [policyId, setPolicyId] = useState<string>('');
  const [beneficiary, setBeneficiary] = useState<string>('');
  const [coverageAmount, setCoverageAmount] = useState<string>('');
  const [status, setStatus] = useState<string>('');

  // Initialize contracts on component mount
  React.useEffect(() => {
    const initContracts = async () => {
      try {
        const insuranceContracts = new InsuranceContracts();
        setContracts(insuranceContracts);
      } catch (error) {
        setStatus(`Error: ${error.message}`);
      }
    };
    initContracts();
  }, []);

  // Policy creation handler
  const handleCreatePolicy = async () => {
    if (!contracts) return;
    
    try {
      const newPolicyId = await contracts.createPolicy(
        beneficiary,
        coverageAmount,
        Date.now().toString(),
        (Date.now() + 31536000000).toString() // One year from now
      );
      setPolicyId(newPolicyId);
      setStatus('Policy created successfully');
      
      // Simulate underwriting process
      const approved = await contracts.processUnderwriting(newPolicyId);
      setStatus(approved ? 'Policy approved' : 'Policy denied');
    } catch (error) {
      setStatus(`Error: ${error.message}`);
    }
  };

  // Claim submission handler
  const handleClaimSubmission = async () => {
    if (!contracts || !policyId) return;
    
    try {
      await contracts.submitClaim(policyId);
      setStatus('Claim submitted successfully');
    } catch (error) {
      setStatus(`Error: ${error.message}`);
    }
  };

  return (
    <div className="app">
      <h1>Insurance Policy Management</h1>
      
      <div className="policy-creation">
        <h2>Create New Policy</h2>
        <input
          type="text"
          placeholder="Beneficiary Address"
          value={beneficiary}
          onChange={(e) => setBeneficiary(e.target.value)}
        />
        <input
          type="number"
          placeholder="Coverage Amount (ETH)"
          value={coverageAmount}
          onChange={(e) => setCoverageAmount(e.target.value)}
        />
        <button onClick={handleCreatePolicy}>
          Create Policy
        </button>
      </div>

      {policyId && (
        <div className="policy-status">
          <h2>Policy Status</h2>
          <p>Policy ID: {policyId}</p>
          <p>Status: {status}</p>
          <button onClick={handleClaimSubmission}>
            Submit Death Claim
          </button>
        </div>
      )}
    </div>
  );
}

export default App;