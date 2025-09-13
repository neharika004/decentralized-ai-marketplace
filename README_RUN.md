# Decentralized AI Marketplace — Run Instructions (summary)

1. Install root deps (hardhat):
   - npm install

2. Compile & start local Hardhat node:
   - npx hardhat compile
   - npx hardhat node

3. In another terminal deploy contracts:
   - node scripts/deploy.js

4. Start worker (stub mode):
   - cd worker
   - pip install -r requirements.txt
   - uvicorn app:app --host 0.0.0.0 --port 8001

5. Configure gateway/.env with MARKETPLACE_ADDRESS from deploy output, then:
   - cd gateway
   - npm install
   - node index.js

6. Configure frontend/.env.local with REACT_APP_MARKETPLACE_ADDRESS and REACT_APP_TOKEN_ADDRESS, then:
   - cd frontend
   - npm install
   - npm start

7. Import a Hardhat account into MetaMask (private key printed by npx hardhat node) and connect frontend. Approve token then Run a model.

See the main chat for full detailed instructions and troubleshooting tips.
