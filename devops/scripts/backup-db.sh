#!/bin/bash
# Daily database backup to S3
DATE=$(date +%Y-%m-%d-%H%M)
BACKUP_FILE="backup-$DATE.sql"

pg_dump -h $DB_HOST -U $DB_USER -d $DB_NAME > /tmp/$BACKUP_FILE
aws s3 cp /tmp/$BACKUP_FILE s3://$S3_BUCKET/backups/$BACKUP_FILE
rm /tmp/$BACKUP_FILE

echo "✅ Backup $BACKUP_FILE uploaded to S3"
