// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title Storage
 * @dev Store and retrieve value in a variable
 * This is a simple getter/setter smart contract for educational purposes
 */
contract Storage {
    uint256 private number;
    string private message;
    address public owner;

    // Events
    event NumberUpdated(uint256 indexed oldNumber, uint256 indexed newNumber, address indexed updatedBy);
    event MessageUpdated(string oldMessage, string newMessage, address indexed updatedBy);

    // Constructor
    constructor() {
        owner = msg.sender;
        number = 0;
        message = "Hello, Blockchain!";
    }

    // Modifier to check if caller is owner
    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can call this function");
        _;
    }

    /**
     * @dev Store value in variable
     * @param num value to store
     */
    function setNumber(uint256 num) public {
        uint256 oldNumber = number;
        number = num;
        emit NumberUpdated(oldNumber, num, msg.sender);
    }

    /**
     * @dev Return value 
     * @return value of 'number'
     */
    function getNumber() public view returns (uint256) {
        return number;
    }

    /**
     * @dev Store message in variable
     * @param msg_ message to store
     */
    function setMessage(string memory msg_) public {
        string memory oldMessage = message;
        message = msg_;
        emit MessageUpdated(oldMessage, msg_, msg.sender);
    }

    /**
     * @dev Return message
     * @return value of 'message'
     */
    function getMessage() public view returns (string memory) {
        return message;
    }

    /**
     * @dev Increment the number by 1
     */
    function increment() public {
        uint256 oldNumber = number;
        number += 1;
        emit NumberUpdated(oldNumber, number, msg.sender);
    }

    /**
     * @dev Decrement the number by 1
     */
    function decrement() public {
        require(number > 0, "Number cannot be negative");
        uint256 oldNumber = number;
        number -= 1;
        emit NumberUpdated(oldNumber, number, msg.sender);
    }

    /**
     * @dev Reset the number to 0 (only owner)
     */
    function reset() public onlyOwner {
        uint256 oldNumber = number;
        number = 0;
        emit NumberUpdated(oldNumber, 0, msg.sender);
    }
}
