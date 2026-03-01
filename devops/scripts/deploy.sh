#!/bin/bash
# Brave & Bright Co. — One-command deploy script
set -e

echo "🚀 Deploying Brave & Bright Co..."

cd /var/www/bravebright

echo "📥 Pulling latest code..."
git pull origin main

echo "📦 Installing dependencies..."
npm install --production

echo "🗄️  Running migrations..."
npx sequelize-cli db:migrate

echo "♻️  Restarting server..."
pm2 reload ecosystem.config.js --update-env

echo "✅ Deployment complete!"
pm2 status
