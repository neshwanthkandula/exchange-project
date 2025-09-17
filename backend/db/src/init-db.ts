const { Client } = require('pg');

const client = new Client({
    user: 'your_user',
    host: 'localhost',
    database: 'my_database',
    password: 'your_password',
    port: 5432,
});

async function initializeDB() {
    try {
        await client.connect();

        // First drop the materialized view that depends on the table
        await client.query(`
            DROP MATERIALIZED VIEW IF EXISTS klines_1m CASCADE;
        `);

        // Now we can safely drop the table
        await client.query(`
            DROP TABLE IF EXISTS markets CASCADE;
        `);

        // Create the table
        await client.query(`
            CREATE TABLE markets(
                userId   VARCHAR(20),
                trade_time     TIMESTAMP WITH TIME ZONE NOT NULL,
                market  VARCHAR(20) NOT NULL,
                price   DOUBLE PRECISION,
                qty DOUBLE PRECISION,
                volume      DOUBLE PRECISION,
                currency_code   VARCHAR (20),
                f BOOLEAN
            );
            
            SELECT create_hypertable('markets', 'trade_time', 'market', 2);
        `);

        // Recreate the materialized view
        await client.query(`
            CREATE MATERIALIZED VIEW klines_1m AS
            SELECT
                market,
                time_bucket('1 minute', trade_time) AS bucket,
                first(price, trade_time) AS open,
                max(price) AS high,
                min(price) AS low,
                last(price, trade_time) AS close,
                sum(volume) AS volume,
                currency_code
            FROM markets
            GROUP BY bucket, market, currency_code;
        `);

        console.log("Database initialized successfully");
    } catch (error) {
        console.error("Error initializing database:", error);
    } finally {
        await client.end();
    }
}

initializeDB().catch(console.error);