FROM node:24.1.0

WORKDIR /app

COPY . .
RUN npm install kerberos @mongodb-js/zstd @aws-sdk/credential-providers snappy socks aws4 mongodb-client-encryption
RUN npm ci --legacy-peer-deps  && npx mastra build
# Install deps AND kerberos (required by MongoDB driver during bundling)

COPY .env* ./

CMD ["npm", "start"]