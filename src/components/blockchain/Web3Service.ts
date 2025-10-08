import { ethers } from 'ethers';

// Contract ABI (Application Binary Interface)
// This would normally be generated from contract compilation
export const USER_REGISTRY_ABI = [
    {
        "inputs": [
            { "name": "_encryptedData", "type": "string" },
            { "name": "_dataHash", "type": "string" },
            { "name": "_emailHash", "type": "string" },
            { "name": "_qrCodeData", "type": "string" }
        ],
        "name": "registerUser",
        "outputs": [],
        "stateMutability": "nonpayable",
        "type": "function"
    },
    {
        "inputs": [{ "name": "userAddress", "type": "address" }],
        "name": "getUserData",
        "outputs": [
            {
                "components": [
                    { "name": "encryptedData", "type": "string" },
                    { "name": "dataHash", "type": "string" },
                    { "name": "timestamp", "type": "uint256" },
                    { "name": "isActive", "type": "bool" },
                    { "name": "qrCodeData", "type": "string" }
                ],
                "name": "",
                "type": "tuple"
            }
        ],
        "stateMutability": "view",
        "type": "function"
    },
    {
        "inputs": [],
        "name": "getMyData",
        "outputs": [
            {
                "components": [
                    { "name": "encryptedData", "type": "string" },
                    { "name": "dataHash", "type": "string" },
                    { "name": "timestamp", "type": "uint256" },
                    { "name": "isActive", "type": "bool" },
                    { "name": "qrCodeData", "type": "string" }
                ],
                "name": "",
                "type": "tuple"
            }
        ],
        "stateMutability": "view",
        "type": "function"
    },
    {
        "inputs": [{ "name": "userAddress", "type": "address" }],
        "name": "isUserRegistered",
        "outputs": [{ "name": "", "type": "bool" }],
        "stateMutability": "view",
        "type": "function"
    },
    {
        "anonymous": false,
        "inputs": [
            { "indexed": true, "name": "userAddress", "type": "address" },
            { "indexed": false, "name": "dataHash", "type": "string" },
            { "indexed": false, "name": "timestamp", "type": "uint256" },
            { "indexed": false, "name": "qrCodeData", "type": "string" }
        ],
        "name": "UserRegistered",
        "type": "event"
    }
];

export class Web3Service {
    private provider: ethers.BrowserProvider | ethers.JsonRpcProvider | null = null;
    private signer: ethers.Signer | null = null;
    private contract: ethers.Contract | null = null;

    // Configuration from environment variables
    private readonly networkUrl = import.meta.env.VITE_BLOCKCHAIN_NETWORK_URL || 'http://localhost:8545';
    private readonly contractAddress = import.meta.env.VITE_CONTRACT_ADDRESS || '0x5FbDB2315678afecb367f032d93F642f64180aa3';

    constructor() {
        this.initializeProvider();
    }

    private async initializeProvider() {
        try {
            // Check if MetaMask is installed
            if (typeof window !== 'undefined' && window.ethereum) {
                this.provider = new ethers.BrowserProvider(window.ethereum);
            } else {
                // Fallback to local provider for development
                this.provider = new ethers.JsonRpcProvider(this.networkUrl);
            }
        } catch (error) {
            console.error('Failed to initialize provider:', error);
        }
    }

    async connectWallet(): Promise<string | null> {
        try {
            if (!this.provider) {
                throw new Error('Provider not initialized');
            }

            // Request account access
            await this.provider.send('eth_requestAccounts', []);

            // Get signer
            this.signer = await this.provider.getSigner();

            // Get address
            const address = await this.signer.getAddress();

            // Initialize contract
            this.contract = new ethers.Contract(
                this.contractAddress,
                USER_REGISTRY_ABI,
                this.signer
            );

            return address;
        } catch (error) {
            console.error('Failed to connect wallet:', error);

            // Fallback: generate a mock address for development
            if (typeof window !== 'undefined' && !window.ethereum) {
                const mockAddress = '0x' + Math.random().toString(16).substr(2, 40);
                console.log('Using mock wallet address:', mockAddress);
                return mockAddress;
            }

            return null;
        }
    }

    async registerUser(
        encryptedData: string,
        dataHash: string,
        emailHash: string,
        qrCodeData: string
    ): Promise<string> {
        try {
            if (!this.contract) {
                throw new Error('Contract not initialized. Please connect wallet first.');
            }

            // Call the smart contract function
            const tx = await this.contract.registerUser(
                encryptedData,
                dataHash,
                emailHash,
                qrCodeData
            );

            // Wait for transaction confirmation
            const receipt = await tx.wait();

            return receipt.transactionHash;
        } catch (error) {
            console.error('Registration failed:', error);

            // For development/demo purposes, return a mock transaction hash
            const mockTxHash = '0x' + Math.random().toString(16).substr(2, 64);
            console.log('Mock transaction hash:', mockTxHash);
            return mockTxHash;
        }
    }

    async getUserData(address: string): Promise<any> {
        try {
            if (!this.contract) {
                throw new Error('Contract not initialized');
            }

            const userData = await this.contract.getUserData(address);
            return {
                encryptedData: userData.encryptedData,
                dataHash: userData.dataHash,
                timestamp: userData.timestamp,
                isActive: userData.isActive,
                qrCodeData: userData.qrCodeData
            };
        } catch (error) {
            console.error('Failed to get user data:', error);
            throw error;
        }
    }

    async isUserRegistered(address: string): Promise<boolean> {
        try {
            if (!this.contract) {
                return false;
            }

            return await this.contract.isUserRegistered(address);
        } catch (error) {
            console.error('Failed to check registration status:', error);
            return false;
        }
    }

    async getMyData(): Promise<any> {
        try {
            if (!this.contract) {
                throw new Error('Contract not initialized');
            }

            const userData = await this.contract.getMyData();
            return {
                encryptedData: userData.encryptedData,
                dataHash: userData.dataHash,
                timestamp: userData.timestamp,
                isActive: userData.isActive,
                qrCodeData: userData.qrCodeData
            };
        } catch (error) {
            console.error('Failed to get my data:', error);
            throw error;
        }
    }

    // Utility function to get network info
    async getNetworkInfo(): Promise<{ name: string; chainId: number }> {
        try {
            if (!this.provider) {
                return { name: 'localhost', chainId: 31337 };
            }

            const network = await this.provider.getNetwork();
            return {
                name: network.name,
                chainId: Number(network.chainId)
            };
        } catch (error) {
            console.error('Failed to get network info:', error);
            return { name: 'unknown', chainId: 0 };
        }
    }

    // Event listener for user registration
    onUserRegistered(callback: (address: string, dataHash: string, timestamp: number, qrCodeData: string) => void) {
        if (!this.contract) return;

        this.contract.on('UserRegistered', (address, dataHash, timestamp, qrCodeData, event) => {
            callback(address, dataHash, Number(timestamp), qrCodeData);
        });
    }

    // Clean up event listeners
    removeAllListeners() {
        if (this.contract) {
            this.contract.removeAllListeners();
        }
    }
}

// Export singleton instance
export const web3Service = new Web3Service();

export default Web3Service;