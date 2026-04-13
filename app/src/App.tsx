import { useState } from 'react'
import { ethers } from 'ethers'
import './App.css'

type Contract = ethers.Contract;

const ABI = [
  "function balanceOf(address owner) view returns (uint256)",
  "function decimals() view returns (uint8)",
  "function symbol() view returns (string)",
  "function transfer(address to, uint amount) returns (bool)",
  "event Transfer(address indexed from, address indexed to, uint amount)"
];

const CONTRACT_ADDRESS = "0x5FbDB2315678afecb367f032d93F642f64180aa3";

function App() {
  const [account, setAccount] = useState<string>('');
  const [tokens, setTokens] = useState<string>('no');
  const [signer, setSigner] = useState<ethers.providers.JsonRpcSigner | null>(null);
  const [contract, setContract] = useState<Contract | null>(null);

  async function updateAccount() {
    try {

      if (!window.ethereum) {
        alert("Please install MetaMask!");
        return;
      }

      const provider = new ethers.providers.Web3Provider(window.ethereum);
      const accounts = await provider.send('eth_requestAccounts', []);
      const account = accounts[0];
      setAccount(account);

      const signer = provider.getSigner();
      setSigner(signer);

      const contract = new ethers.Contract(CONTRACT_ADDRESS, ABI, signer);
      setContract(contract);

      const tokens = await contract.balanceOf(account);
      setTokens(tokens.toString());
    } catch (error) {
      console.error("Error:", error);
      alert("Error connecting to contract. Make sure Hardhat node is running.");
    }
  }

  async function transferToken() {
    try {
      const address = (document.getElementById("address") as HTMLInputElement).value;
      const amount = (document.getElementById("amount") as HTMLInputElement).value;
      
      if (!address || !amount) {
        alert("Please fill both fields");
        return;
      }

      if (!signer || !contract) {
        alert("Please connect to the contract first (click Update Balance)");
        return;
      }

      console.log("Signer: ", signer);
      console.log("Contract: ", contract);

      const trx = await contract.connect(signer).transfer(address, amount);
      console.log("Transaction: ", trx);
      await trx.wait();
      alert("Transfer successful!");
      updateAccount();
    } catch (error) {
      console.error("Transfer error:", error);
      alert("Transfer failed. Check console for details.");
    }
  }

  return (
    <>
      <h1>Token vending machine</h1>
      <h3>Current account {account} has {tokens} Tokens</h3>
      
      <button onClick={(e) => { e.preventDefault(); updateAccount(); }}>
        Update Balance
      </button>
      
      <div>
        <label>
          Send to: 
          <input type="text" id="address" placeholder="0x..." />
        </label>
        <label>
          Amount: 
          <input type="text" id="amount" placeholder="100" />
        </label>
        <button onClick={(e) => { e.preventDefault(); transferToken(); }}>
          Transfer
        </button>
      </div>
    </>
  )
}

export default App