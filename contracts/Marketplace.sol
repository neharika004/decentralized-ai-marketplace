// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

interface IERC20 {
    function transferFrom(address from, address to, uint256 amount) external returns (bool);
}

contract Marketplace {
    address public owner;
    uint256 public modelCount;

    struct Model {
        uint256 id;
        address payable author;
        string name;
        uint256 price;
        string metadataURI;
        bool active;
    }

    IERC20 public token;

    mapping(uint256 => Model) public models;
    mapping(uint256 => uint256) public runs; // counts

    event ModelRegistered(uint256 indexed id, address indexed author, string name, uint256 price);
    event ModelRun(uint256 indexed id, address indexed user, string clientTxHash);

    constructor(address tokenAddress) {
        owner = msg.sender;
        token = IERC20(tokenAddress);
        modelCount = 0;
    }

    function registerModel(string memory name, uint256 price, string memory metadataURI) public {
        modelCount += 1;
        models[modelCount] = Model({
            id: modelCount,
            author: payable(msg.sender),
            name: name,
            price: price,
            metadataURI: metadataURI,
            active: true
        });
        emit ModelRegistered(modelCount, msg.sender, name, price);
    }

    // User must approve this contract for transferFrom before calling
    function payAndRun(uint256 modelId, string memory clientTxHash) public {
        Model storage m = models[modelId];
        require(m.active, "inactive model");
        require(m.price > 0, "price zero");

        bool ok = token.transferFrom(msg.sender, m.author, m.price);
        require(ok, "token transfer failed");

        runs[modelId] += 1;
        emit ModelRun(modelId, msg.sender, clientTxHash);
    }

    function getModel(uint256 id) public view returns (Model memory) {
        return models[id];
    }
}
