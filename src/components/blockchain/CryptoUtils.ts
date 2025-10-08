import CryptoJS from 'crypto-js';

// Encryption/Decryption utilities
export class CryptoUtils {
    private static SECRET_KEY = 'suraksha-yatra-secret-key-2024'; // In production, use environment variables

    /**
     * Encrypt sensitive user data
     */
    static encryptData(data: string): string {
        try {
            const encrypted = CryptoJS.AES.encrypt(data, this.SECRET_KEY).toString();
            return encrypted;
        } catch (error) {
            console.error('Encryption failed:', error);
            throw new Error('Failed to encrypt data');
        }
    }

    /**
     * Decrypt user data
     */
    static decryptData(encryptedData: string): string {
        try {
            const decrypted = CryptoJS.AES.decrypt(encryptedData, this.SECRET_KEY);
            return decrypted.toString(CryptoJS.enc.Utf8);
        } catch (error) {
            console.error('Decryption failed:', error);
            throw new Error('Failed to decrypt data');
        }
    }

    /**
     * Generate hash of data for verification
     */
    static generateHash(data: string): string {
        return CryptoJS.SHA256(data).toString();
    }

    /**
     * Generate hash of email for unique identification
     */
    static hashEmail(email: string): string {
        return CryptoJS.SHA256(email.toLowerCase().trim()).toString();
    }

    /**
     * Generate random salt
     */
    static generateSalt(): string {
        return CryptoJS.lib.WordArray.random(128 / 8).toString();
    }

    /**
     * Generate QR code data with user information
     */
    static generateQRData(userInfo: {
        name: string;
        email: string;
        phone?: string;
        address?: string;
        emergencyContact?: string;
        walletAddress: string;
        registrationDate: string;
    }): string {
        const qrData = {
            name: userInfo.name,
            email: userInfo.email,
            phone: userInfo.phone || '',
            walletAddress: userInfo.walletAddress,
            registrationDate: userInfo.registrationDate,
            emergencyContact: userInfo.emergencyContact || '',
            verificationHash: this.generateHash(
                `${userInfo.name}-${userInfo.email}-${userInfo.walletAddress}`
            )
        };

        return JSON.stringify(qrData);
    }

    /**
     * Parse and verify QR code data
     */
    static parseQRData(qrString: string): any {
        try {
            const parsed = JSON.parse(qrString);

            // Verify the hash
            const expectedHash = this.generateHash(
                `${parsed.name}-${parsed.email}-${parsed.walletAddress}`
            );

            if (parsed.verificationHash !== expectedHash) {
                throw new Error('QR code verification failed');
            }

            return parsed;
        } catch (error) {
            console.error('Failed to parse QR data:', error);
            throw new Error('Invalid QR code data');
        }
    }
}

// User data structure for blockchain storage
export interface UserData {
    name: string;
    email: string;
    phone?: string;
    address?: string;
    emergencyContact?: string;
    dateOfBirth?: string;
    nationalId?: string;
    medicalInfo?: string;
    insuranceInfo?: string;
}

// Blockchain interaction utilities
export class BlockchainUtils {
    /**
     * Prepare user data for blockchain storage
     */
    static prepareUserDataForBlockchain(userData: UserData, walletAddress: string): {
        encryptedData: string;
        dataHash: string;
        emailHash: string;
        qrCodeData: string;
    } {
        // Convert user data to JSON
        const userDataJson = JSON.stringify(userData);

        // Encrypt the data
        const encryptedData = CryptoUtils.encryptData(userDataJson);

        // Generate hash for verification
        const dataHash = CryptoUtils.generateHash(userDataJson);

        // Generate email hash for unique identification
        const emailHash = CryptoUtils.hashEmail(userData.email);

        // Generate QR code data
        const qrCodeData = CryptoUtils.generateQRData({
            name: userData.name,
            email: userData.email,
            phone: userData.phone,
            address: userData.address,
            emergencyContact: userData.emergencyContact,
            walletAddress,
            registrationDate: new Date().toISOString()
        });

        return {
            encryptedData,
            dataHash,
            emailHash,
            qrCodeData
        };
    }

    /**
     * Verify user data integrity
     */
    static verifyUserData(encryptedData: string, expectedHash: string): boolean {
        try {
            const decryptedData = CryptoUtils.decryptData(encryptedData);
            const actualHash = CryptoUtils.generateHash(decryptedData);
            return actualHash === expectedHash;
        } catch (error) {
            return false;
        }
    }

    /**
     * Decrypt and parse user data from blockchain
     */
    static parseUserDataFromBlockchain(encryptedData: string): UserData {
        const decryptedJson = CryptoUtils.decryptData(encryptedData);
        return JSON.parse(decryptedJson);
    }
}

export default { CryptoUtils, BlockchainUtils };