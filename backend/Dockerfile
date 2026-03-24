# WHY node:20-alpine?
# - node:20 = LTS version (stable, long-term support)
# - alpine = tiny Linux (~5MB vs ~900MB for full Ubuntu)
# - smaller image = faster download, less attack surface
FROM node:20-alpine

# WHY /app?
# - sets the directory inside the container where our code lives
# - all subsequent commands run from here
WORKDIR /app

# WHY copy package.json FIRST, before the rest of the code?
# - Docker caches each step (layer). If package.json hasn't changed,
#   Docker skips npm install on rebuild = MUCH faster builds.
# - This is called "layer caching" — interviewers love this answer.
COPY package.json package-lock.json ./

# WHY copy prisma/ before npm install?
# - Our package.json has "postinstall": "prisma generate"
# - npm ci triggers postinstall, which needs the schema file
# - If we don't copy it now, prisma generate fails
COPY prisma ./prisma

# Install production dependencies only (no devDependencies like jest/nodemon)
# This also runs postinstall → prisma generate (schema is already copied above)
RUN npm ci --omit=dev

# NOW copy the rest of the application code
# This layer changes frequently (every code change), but npm install
# layer above is cached — so rebuilds are fast.
COPY . .

# Tell Docker this container listens on port 8080
# (documentation only — doesn't actually open the port)
EXPOSE 8080

# Start the app: first run migrations, then start the server
CMD ["npm", "start"]
