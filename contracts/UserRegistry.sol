// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract UserRegistry {
    struct User {
        string encryptedData;    // Encrypted user information
        string dataHash;         // Hash of the original data for verification
        uint256 timestamp;       // Registration timestamp
        bool isActive;          // User status
        string qrCodeData;      // QR code data
    }
    
    mapping(address => User) public users;
    mapping(string => address) public emailToAddress; // Email hash to address mapping
    address[] public userAddresses;
    
    event UserRegistered(
        address indexed userAddress, 
        string dataHash, 
        uint256 timestamp,
        string qrCodeData
    );
    
    event UserUpdated(
        address indexed userAddress, 
        string newDataHash, 
        uint256 timestamp
    );
    
    modifier onlyRegisteredUser() {
        require(users[msg.sender].isActive, "User not registered or inactive");
        _;
    }
    
    modifier userExists(address userAddress) {
        require(users[userAddress].isActive, "User does not exist");
        _;
    }
    
    /**
     * @dev Register a new user with encrypted data and QR code
     * @param _encryptedData Encrypted user information
     * @param _dataHash Hash of the original user data
     * @param _emailHash Hash of user's email for unique identification
     * @param _qrCodeData QR code data containing user verification info
     */
    function registerUser(
        string memory _encryptedData,
        string memory _dataHash,
        string memory _emailHash,
        string memory _qrCodeData
    ) public {
        require(!users[msg.sender].isActive, "User already registered");
        require(emailToAddress[_emailHash] == address(0), "Email already registered");
        require(bytes(_encryptedData).length > 0, "Encrypted data cannot be empty");
        require(bytes(_dataHash).length > 0, "Data hash cannot be empty");
        require(bytes(_qrCodeData).length > 0, "QR code data cannot be empty");
        
        users[msg.sender] = User({
            encryptedData: _encryptedData,
            dataHash: _dataHash,
            timestamp: block.timestamp,
            isActive: true,
            qrCodeData: _qrCodeData
        });
        
        emailToAddress[_emailHash] = msg.sender;
        userAddresses.push(msg.sender);
        
        emit UserRegistered(msg.sender, _dataHash, block.timestamp, _qrCodeData);
    }
    
    /**
     * @dev Update user data (only by the user themselves)
     * @param _newEncryptedData New encrypted user information
     * @param _newDataHash Hash of the new data
     * @param _newQrCodeData Updated QR code data
     */
    function updateUserData(
        string memory _newEncryptedData,
        string memory _newDataHash,
        string memory _newQrCodeData
    ) public onlyRegisteredUser {
        require(bytes(_newEncryptedData).length > 0, "Encrypted data cannot be empty");
        require(bytes(_newDataHash).length > 0, "Data hash cannot be empty");
        
        users[msg.sender].encryptedData = _newEncryptedData;
        users[msg.sender].dataHash = _newDataHash;
        users[msg.sender].qrCodeData = _newQrCodeData;
        users[msg.sender].timestamp = block.timestamp;
        
        emit UserUpdated(msg.sender, _newDataHash, block.timestamp);
    }
    
    /**
     * @dev Get user data by address
     * @param userAddress Address of the user
     * @return User struct containing all user information
     */
    function getUserData(address userAddress) 
        public 
        view 
        userExists(userAddress) 
        returns (User memory) 
    {
        return users[userAddress];
    }
    
    /**
     * @dev Get user's own data
     * @return User struct containing caller's information
     */
    function getMyData() public view onlyRegisteredUser returns (User memory) {
        return users[msg.sender];
    }
    
    /**
     * @dev Verify user data integrity using hash
     * @param userAddress Address of the user to verify
     * @param originalDataHash Hash to verify against
     * @return bool indicating if the hash matches
     */
    function verifyUserData(address userAddress, string memory originalDataHash) 
        public 
        view 
        userExists(userAddress) 
        returns (bool) 
    {
        return keccak256(abi.encodePacked(users[userAddress].dataHash)) == 
               keccak256(abi.encodePacked(originalDataHash));
    }
    
    /**
     * @dev Get user address by email hash
     * @param emailHash Hash of the email
     * @return address of the user
     */
    function getUserByEmail(string memory emailHash) public view returns (address) {
        return emailToAddress[emailHash];
    }
    
    /**
     * @dev Check if user is registered
     * @param userAddress Address to check
     * @return bool indicating if user is registered and active
     */
    function isUserRegistered(address userAddress) public view returns (bool) {
        return users[userAddress].isActive;
    }
    
    /**
     * @dev Get total number of registered users
     * @return uint256 total user count
     */
    function getTotalUsers() public view returns (uint256) {
        return userAddresses.length;
    }
    
    /**
     * @dev Deactivate user (only by the user themselves)
     */
    function deactivateUser() public onlyRegisteredUser {
        users[msg.sender].isActive = false;
    }
    
    /**
     * @dev Get user's QR code data
     * @param userAddress Address of the user
     * @return string QR code data
     */
    function getUserQRCode(address userAddress) 
        public 
        view 
        userExists(userAddress) 
        returns (string memory) 
    {
        return users[userAddress].qrCodeData;
    }
}