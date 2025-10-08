import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Loader2, Shield, User, Phone, Mail, MapPin, AlertCircle, CheckCircle2, Download } from 'lucide-react';
import QRCodeGenerator from './QRCodeGenerator';
import { BlockchainUtils, UserData } from './CryptoUtils';
import { web3Service } from './Web3Service';

interface RegistrationFormData extends UserData {
    confirmEmail: string;
    termsAccepted: boolean;
}

const BlockchainRegistration: React.FC = () => {
    const [formData, setFormData] = useState<RegistrationFormData>({
        name: '',
        email: '',
        confirmEmail: '',
        phone: '',
        address: '',
        emergencyContact: '',
        dateOfBirth: '',
        nationalId: '',
        medicalInfo: '',
        insuranceInfo: '',
        termsAccepted: false
    });

    const [currentStep, setCurrentStep] = useState(1);
    const [isRegistering, setIsRegistering] = useState(false);
    const [registrationComplete, setRegistrationComplete] = useState(false);
    const [error, setError] = useState('');
    const [walletAddress, setWalletAddress] = useState('');
    const [qrCodeData, setQrCodeData] = useState('');
    const [blockchainData, setBlockchainData] = useState<any>(null);

    // Wallet connection using Web3Service
    const connectWallet = useCallback(async () => {
        try {
            const address = await web3Service.connectWallet();
            if (address) {
                setWalletAddress(address);
                return address;
            } else {
                setError('Failed to connect wallet');
                return null;
            }
        } catch (err) {
            setError('Failed to connect wallet');
            return null;
        }
    }, []);

    const handleInputChange = (field: keyof RegistrationFormData, value: string | boolean) => {
        setFormData(prev => ({ ...prev, [field]: value }));
        setError('');
    };

    const validateForm = (): boolean => {
        const { name, email, confirmEmail, phone, termsAccepted } = formData;

        if (!name.trim()) {
            setError('Name is required');
            return false;
        }

        if (!email.trim() || !/\S+@\S+\.\S+/.test(email)) {
            setError('Valid email is required');
            return false;
        }

        if (email !== confirmEmail) {
            setError('Email addresses do not match');
            return false;
        }

        if (!phone.trim()) {
            setError('Phone number is required');
            return false;
        }

        if (!termsAccepted) {
            setError('Please accept the terms and conditions');
            return false;
        }

        return true;
    };

    const handleRegistration = async () => {
        if (!validateForm()) return;

        setIsRegistering(true);
        setError('');

        try {
            // Connect wallet if not already connected
            let address = walletAddress;
            if (!address) {
                address = await connectWallet();
                if (!address) return;
            }

            // Prepare data for blockchain
            const { name, email, phone, address: userAddress, emergencyContact, dateOfBirth, nationalId, medicalInfo, insuranceInfo } = formData;

            const userData: UserData = {
                name,
                email,
                phone,
                address: userAddress,
                emergencyContact,
                dateOfBirth,
                nationalId,
                medicalInfo,
                insuranceInfo
            };

            const prepared = BlockchainUtils.prepareUserDataForBlockchain(userData, address);

            // Register user on blockchain
            const txHash = await web3Service.registerUser(
                prepared.encryptedData,
                prepared.dataHash,
                prepared.emailHash,
                prepared.qrCodeData
            );

            console.log('Registration transaction:', txHash);

            // Store the prepared data
            setBlockchainData({ ...prepared, transactionHash: txHash });
            setQrCodeData(prepared.qrCodeData);
            setRegistrationComplete(true);

        } catch (err) {
            console.error('Registration error:', err);
            setError('Registration failed. Please try again.');
        } finally {
            setIsRegistering(false);
        }
    };

    const nextStep = () => {
        if (currentStep === 1 && (!formData.name || !formData.email || !formData.confirmEmail)) {
            setError('Please fill in all required basic information');
            return;
        }
        setCurrentStep(prev => prev + 1);
        setError('');
    };

    const prevStep = () => {
        setCurrentStep(prev => prev - 1);
        setError('');
    };

    // Registration Success View
    if (registrationComplete) {
        return (
            <div className="max-w-4xl mx-auto p-6 space-y-6">
                <Alert className="border-green-200 bg-green-50">
                    <CheckCircle2 className="h-4 w-4 text-green-600" />
                    <AlertDescription className="text-green-800">
                        Registration successful! Your data has been securely stored on the blockchain.
                    </AlertDescription>
                </Alert>

                <div className="grid md:grid-cols-2 gap-6">
                    {/* User Information Card */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <User className="h-5 w-5" />
                                Registration Details
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div>
                                <Label className="text-sm font-medium">Name</Label>
                                <p className="text-sm text-gray-600">{formData.name}</p>
                            </div>
                            <div>
                                <Label className="text-sm font-medium">Email</Label>
                                <p className="text-sm text-gray-600">{formData.email}</p>
                            </div>
                            <div>
                                <Label className="text-sm font-medium">Wallet Address</Label>
                                <p className="text-xs text-gray-600 break-all font-mono">{walletAddress}</p>
                            </div>
                            <div>
                                <Label className="text-sm font-medium">Registration Date</Label>
                                <p className="text-sm text-gray-600">{new Date().toLocaleString()}</p>
                            </div>

                            <Badge className="bg-green-100 text-green-800">
                                <Shield className="h-3 w-3 mr-1" />
                                Blockchain Protected
                            </Badge>
                        </CardContent>
                    </Card>

                    {/* QR Code Card */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Shield className="h-5 w-5" />
                                Your Digital ID
                            </CardTitle>
                            <CardDescription>
                                Scan this QR code to access your verified travel profile
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            {qrCodeData && (
                                <QRCodeGenerator
                                    data={qrCodeData}
                                    size={200}
                                    className="w-full"
                                    onGenerated={(dataUrl) => console.log('QR generated:', dataUrl)}
                                />
                            )}

                            <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                                <p className="text-xs text-blue-800">
                                    <Shield className="h-3 w-3 inline mr-1" />
                                    This QR code contains encrypted verification data linked to your blockchain record.
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                <div className="flex gap-4 justify-center">
                    <Button
                        onClick={() => window.location.reload()}
                        variant="outline"
                    >
                        Register Another User
                    </Button>
                    <Button
                        onClick={() => window.print()}
                        className="bg-blue-600 hover:bg-blue-700"
                    >
                        <Download className="h-4 w-4 mr-2" />
                        Print Verification
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-2xl mx-auto p-6">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Shield className="h-6 w-6 text-blue-600" />
                        Blockchain User Registration
                    </CardTitle>
                    <CardDescription>
                        Secure your travel profile with blockchain technology
                    </CardDescription>

                    {/* Progress Steps */}
                    <div className="flex items-center justify-between mt-4 px-4">
                        {[1, 2, 3].map((step) => (
                            <div key={step} className="flex items-center">
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${currentStep >= step
                                        ? 'bg-blue-600 text-white'
                                        : 'bg-gray-200 text-gray-500'
                                    }`}>
                                    {step}
                                </div>
                                {step < 3 && (
                                    <div className={`h-1 w-16 mx-2 ${currentStep > step ? 'bg-blue-600' : 'bg-gray-200'
                                        }`} />
                                )}
                            </div>
                        ))}
                    </div>
                </CardHeader>

                <CardContent className="space-y-6">
                    {error && (
                        <Alert className="border-red-200 bg-red-50">
                            <AlertCircle className="h-4 w-4 text-red-600" />
                            <AlertDescription className="text-red-800">{error}</AlertDescription>
                        </Alert>
                    )}

                    {/* Step 1: Basic Information */}
                    {currentStep === 1 && (
                        <div className="space-y-4">
                            <h3 className="text-lg font-semibold">Basic Information</h3>

                            <div className="grid grid-cols-1 gap-4">
                                <div>
                                    <Label htmlFor="name">Full Name *</Label>
                                    <Input
                                        id="name"
                                        value={formData.name}
                                        onChange={(e) => handleInputChange('name', e.target.value)}
                                        placeholder="Enter your full name"
                                    />
                                </div>

                                <div>
                                    <Label htmlFor="email">Email Address *</Label>
                                    <Input
                                        id="email"
                                        type="email"
                                        value={formData.email}
                                        onChange={(e) => handleInputChange('email', e.target.value)}
                                        placeholder="Enter your email"
                                    />
                                </div>

                                <div>
                                    <Label htmlFor="confirmEmail">Confirm Email *</Label>
                                    <Input
                                        id="confirmEmail"
                                        type="email"
                                        value={formData.confirmEmail}
                                        onChange={(e) => handleInputChange('confirmEmail', e.target.value)}
                                        placeholder="Confirm your email"
                                    />
                                </div>

                                <div>
                                    <Label htmlFor="phone">Phone Number *</Label>
                                    <Input
                                        id="phone"
                                        value={formData.phone}
                                        onChange={(e) => handleInputChange('phone', e.target.value)}
                                        placeholder="Enter your phone number"
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Step 2: Additional Details */}
                    {currentStep === 2 && (
                        <div className="space-y-4">
                            <h3 className="text-lg font-semibold">Additional Details</h3>

                            <div className="grid grid-cols-1 gap-4">
                                <div>
                                    <Label htmlFor="address">Address</Label>
                                    <Textarea
                                        id="address"
                                        value={formData.address}
                                        onChange={(e) => handleInputChange('address', e.target.value)}
                                        placeholder="Enter your address"
                                        rows={3}
                                    />
                                </div>

                                <div>
                                    <Label htmlFor="emergencyContact">Emergency Contact</Label>
                                    <Input
                                        id="emergencyContact"
                                        value={formData.emergencyContact}
                                        onChange={(e) => handleInputChange('emergencyContact', e.target.value)}
                                        placeholder="Emergency contact number"
                                    />
                                </div>

                                <div>
                                    <Label htmlFor="dateOfBirth">Date of Birth</Label>
                                    <Input
                                        id="dateOfBirth"
                                        type="date"
                                        value={formData.dateOfBirth}
                                        onChange={(e) => handleInputChange('dateOfBirth', e.target.value)}
                                    />
                                </div>

                                <div>
                                    <Label htmlFor="nationalId">National ID/Passport</Label>
                                    <Input
                                        id="nationalId"
                                        value={formData.nationalId}
                                        onChange={(e) => handleInputChange('nationalId', e.target.value)}
                                        placeholder="Enter ID number"
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Step 3: Final Details & Confirmation */}
                    {currentStep === 3 && (
                        <div className="space-y-4">
                            <h3 className="text-lg font-semibold">Final Details & Confirmation</h3>

                            <div className="grid grid-cols-1 gap-4">
                                <div>
                                    <Label htmlFor="medicalInfo">Medical Information (Optional)</Label>
                                    <Textarea
                                        id="medicalInfo"
                                        value={formData.medicalInfo}
                                        onChange={(e) => handleInputChange('medicalInfo', e.target.value)}
                                        placeholder="Any relevant medical information"
                                        rows={2}
                                    />
                                </div>

                                <div>
                                    <Label htmlFor="insuranceInfo">Travel Insurance Details (Optional)</Label>
                                    <Input
                                        id="insuranceInfo"
                                        value={formData.insuranceInfo}
                                        onChange={(e) => handleInputChange('insuranceInfo', e.target.value)}
                                        placeholder="Insurance policy details"
                                    />
                                </div>
                            </div>

                            <div className="flex items-start space-x-2 mt-6">
                                <input
                                    type="checkbox"
                                    id="terms"
                                    checked={formData.termsAccepted}
                                    onChange={(e) => handleInputChange('termsAccepted', e.target.checked)}
                                    className="mt-1"
                                />
                                <Label htmlFor="terms" className="text-sm">
                                    I agree to store my information securely on the blockchain and understand that this data will be encrypted and protected. *
                                </Label>
                            </div>

                            {!walletAddress && (
                                <Button
                                    onClick={connectWallet}
                                    variant="outline"
                                    className="w-full"
                                >
                                    Connect Wallet
                                </Button>
                            )}

                            {walletAddress && (
                                <div className="p-3 bg-green-50 rounded-lg">
                                    <p className="text-sm text-green-800">
                                        Wallet Connected: {walletAddress.substring(0, 6)}...{walletAddress.substring(-4)}
                                    </p>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Navigation Buttons */}
                    <div className="flex justify-between pt-6 border-t">
                        <Button
                            onClick={prevStep}
                            variant="outline"
                            disabled={currentStep === 1}
                        >
                            Previous
                        </Button>

                        {currentStep < 3 ? (
                            <Button onClick={nextStep}>
                                Next
                            </Button>
                        ) : (
                            <Button
                                onClick={handleRegistration}
                                disabled={isRegistering || !formData.termsAccepted}
                                className="bg-blue-600 hover:bg-blue-700"
                            >
                                {isRegistering ? (
                                    <>
                                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                        Registering...
                                    </>
                                ) : (
                                    <>
                                        <Shield className="h-4 w-4 mr-2" />
                                        Register on Blockchain
                                    </>
                                )}
                            </Button>
                        )}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};

export default BlockchainRegistration;