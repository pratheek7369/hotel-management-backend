const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, 'hotel-management.db');

// Create or initialize database
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error opening database:', err);
        process.exit(1);
    }
    console.log('Connected to SQLite database');
});

// Read and execute schema
const schemaPath = path.join(__dirname, 'schema.sql');
const schema = fs.readFileSync(schemaPath, 'utf8');

db.exec(schema, (err) => {
    if (err) {
        console.error('Error executing schema:', err);
        process.exit(1);
    }
    console.log('Database schema created successfully');

    // Read and execute seeds
    const seedsPath = path.join(__dirname, 'seeds.sql');
    const seeds = fs.readFileSync(seedsPath, 'utf8');

    db.exec(seeds, (err) => {
        if (err) {
            if (err.message.includes('UNIQUE constraint failed')) {
                console.log('Seeds already exist, skipping seed data insertion');
            } else {
                console.error('Error executing seeds:', err);
                process.exit(1);
            }
        } else {
            console.log('Seed data inserted successfully');
        }

        db.close((err) => {
            if (err) {
                console.error('Error closing database:', err);
                process.exit(1);
            }
            console.log('Database initialization complete');
            process.exit(0);
        });
    });
});
