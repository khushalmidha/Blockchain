// Global variables
let provider;
let signer;
let contract;
let userAddress;

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    initializeEventListeners();
    checkWalletConnection();
    displayContractAddress();
});

// Initialize event listeners
function initializeEventListeners() {
    document.getElementById('connectWallet').addEventListener('click', connectWallet);
    document.getElementById('getNumber').addEventListener('click', getNumber);
    document.getElementById('setNumber').addEventListener('click', setNumber);
    document.getElementById('getMessage').addEventListener('click', getMessage);
    document.getElementById('setMessage').addEventListener('click', setMessage);
}

// Check if wallet is already connected
async function checkWalletConnection() {
    if (typeof window.ethereum !== 'undefined') {
        try {
            const accounts = await window.ethereum.request({ method: 'eth_accounts' });
            if (accounts.length > 0) {
                await connectWallet();
            }
        } catch (error) {
            console.error('Error checking wallet connection:', error);
        }
    }
}

// Connect to MetaMask wallet
async function connectWallet() {
    try {
        if (typeof window.ethereum === 'undefined') {
            showStatus('Please install MetaMask to use this application!', 'error');
            return;
        }

        showStatus('Connecting to wallet...', 'loading');

        // Request account access
        await window.ethereum.request({ method: 'eth_requestAccounts' });

        // Create provider and signer
        provider = new ethers.providers.Web3Provider(window.ethereum);
        signer = provider.getSigner();
        userAddress = await signer.getAddress();

        // Initialize contract
        if (typeof CONTRACT_ADDRESS === 'undefined' || typeof CONTRACT_ABI === 'undefined') {
            showStatus('Contract not deployed. Please deploy the contract first using: npm run deploy', 'error');
            return;
        }

        contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);

        // Get network info
        const network = await provider.getNetwork();
        
        // Update UI
        document.getElementById('walletAddress').textContent = formatAddress(userAddress);
        document.getElementById('networkName').textContent = network.name === 'unknown' ? 'Localhost' : network.name;
        document.getElementById('walletInfo').classList.remove('hidden');
        document.getElementById('connectWallet').textContent = 'Connected';
        document.getElementById('connectWallet').disabled = true;

        showStatus('Wallet connected successfully!', 'success');

        // Load initial data
        await loadContractData();

        // Listen for events
        setupEventListeners();

        // Listen for account changes
        window.ethereum.on('accountsChanged', handleAccountsChanged);
        window.ethereum.on('chainChanged', handleChainChanged);

    } catch (error) {
        console.error('Error connecting wallet:', error);
        showStatus('Error connecting wallet: ' + error.message, 'error');
    }
}

// Handle account changes
function handleAccountsChanged(accounts) {
    if (accounts.length === 0) {
        showStatus('Please connect to MetaMask', 'error');
        location.reload();
    } else {
        location.reload();
    }
}

// Handle chain changes
function handleChainChanged() {
    location.reload();
}

// Load initial contract data
async function loadContractData() {
    try {
        await getNumber();
        await getMessage();
        await getOwner();
    } catch (error) {
        console.error('Error loading contract data:', error);
        showStatus('Error loading contract data: ' + error.message, 'error');
    }
}

// Get the current number from the contract
async function getNumber() {
    try {
        if (!contract) {
            showStatus('Please connect your wallet first', 'error');
            return;
        }

        showStatus('Fetching number...', 'loading');
        const number = await contract.getNumber();
        document.getElementById('currentNumber').textContent = number.toString();
        showStatus('Number retrieved successfully!', 'success');
    } catch (error) {
        console.error('Error getting number:', error);
        showStatus('Error getting number: ' + error.message, 'error');
    }
}

// Set a new number in the contract
async function setNumber() {
    try {
        if (!contract) {
            showStatus('Please connect your wallet first', 'error');
            return;
        }

        const numberInput = document.getElementById('numberInput');
        const newNumber = numberInput.value;

        if (!newNumber || newNumber === '') {
            showStatus('Please enter a number', 'error');
            return;
        }

        showStatus('Setting number... Please confirm the transaction', 'loading');
        const tx = await contract.setNumber(newNumber);
        
        showStatus('Transaction submitted. Waiting for confirmation...', 'loading');
        await tx.wait();
        
        showStatus('Number set successfully!', 'success');
        numberInput.value = '';
        
        // Refresh the displayed number
        await getNumber();
    } catch (error) {
        console.error('Error setting number:', error);
        if (error.code === 4001) {
            showStatus('Transaction rejected by user', 'error');
        } else {
            showStatus('Error setting number: ' + error.message, 'error');
        }
    }
}

// Get the current message from the contract
async function getMessage() {
    try {
        if (!contract) {
            showStatus('Please connect your wallet first', 'error');
            return;
        }

        showStatus('Fetching message...', 'loading');
        const message = await contract.getMessage();
        document.getElementById('currentMessage').textContent = message;
        showStatus('Message retrieved successfully!', 'success');
    } catch (error) {
        console.error('Error getting message:', error);
        showStatus('Error getting message: ' + error.message, 'error');
    }
}

// Set a new message in the contract
async function setMessage() {
    try {
        if (!contract) {
            showStatus('Please connect your wallet first', 'error');
            return;
        }

        const messageInput = document.getElementById('messageInput');
        const newMessage = messageInput.value;

        if (!newMessage || newMessage.trim() === '') {
            showStatus('Please enter a message', 'error');
            return;
        }

        showStatus('Setting message... Please confirm the transaction', 'loading');
        const tx = await contract.setMessage(newMessage);
        
        showStatus('Transaction submitted. Waiting for confirmation...', 'loading');
        await tx.wait();
        
        showStatus('Message set successfully!', 'success');
        messageInput.value = '';
        
        // Refresh the displayed message
        await getMessage();
    } catch (error) {
        console.error('Error setting message:', error);
        if (error.code === 4001) {
            showStatus('Transaction rejected by user', 'error');
        } else {
            showStatus('Error setting message: ' + error.message, 'error');
        }
    }
}

// Get the owner address
async function getOwner() {
    try {
        if (!contract) return;
        
        const owner = await contract.owner();
        document.getElementById('ownerAddress').textContent = formatAddress(owner);
    } catch (error) {
        console.error('Error getting owner:', error);
    }
}

// Display contract address
function displayContractAddress() {
    if (typeof CONTRACT_ADDRESS !== 'undefined') {
        document.getElementById('contractAddress').textContent = formatAddress(CONTRACT_ADDRESS);
    }
}

// Setup event listeners for contract events
function setupEventListeners() {
    if (!contract) return;

    // Listen for NumberUpdated events
    contract.on('NumberUpdated', (oldNumber, newNumber, updatedBy) => {
        addEventToList('NumberUpdated', `Number changed from ${oldNumber} to ${newNumber} by ${formatAddress(updatedBy)}`);
    });

    // Listen for MessageUpdated events
    contract.on('MessageUpdated', (oldMessage, newMessage, updatedBy) => {
        addEventToList('MessageUpdated', `Message changed from "${oldMessage}" to "${newMessage}" by ${formatAddress(updatedBy)}`);
    });
}

// Add event to the events list
function addEventToList(eventName, eventData) {
    const eventsList = document.getElementById('eventsList');
    const noEvents = eventsList.querySelector('.no-events');
    if (noEvents) {
        noEvents.remove();
    }

    const eventItem = document.createElement('div');
    eventItem.className = 'event-item';
    eventItem.innerHTML = `
        <strong>${eventName}</strong><br>
        ${eventData}
        <div class="event-time">${new Date().toLocaleString()}</div>
    `;
    
    eventsList.insertBefore(eventItem, eventsList.firstChild);

    // Keep only last 10 events
    while (eventsList.children.length > 10) {
        eventsList.removeChild(eventsList.lastChild);
    }
}

// Show status message
function showStatus(message, type) {
    const statusElement = document.getElementById('statusMessage');
    statusElement.textContent = message;
    statusElement.className = `status ${type}`;
    statusElement.classList.remove('hidden');

    // Auto-hide success and error messages after 5 seconds
    if (type === 'success' || type === 'error') {
        setTimeout(() => {
            statusElement.classList.add('hidden');
        }, 5000);
    }
}

// Format address to show only first and last few characters
function formatAddress(address) {
    if (!address) return '';
    return `${address.substring(0, 6)}...${address.substring(address.length - 4)}`;
}
