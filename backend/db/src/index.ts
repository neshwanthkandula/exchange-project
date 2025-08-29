import { Client } from 'pg';
import { createClient } from 'redis';  
import { DbMessage } from './type';

const pgClient = new Client({
    user: 'your_user',
    host: 'localhost',
    database: 'my_database',
    password: 'your_password',
    port: 5432,
});
pgClient.connect();

export default pgClient;

async function main() {
    const redisClient = createClient();
    await redisClient.connect();
    console.log("connected to redis");

    while (true) {
        const response = await redisClient.rPop("db_processor" as string)
        if (!response) {

        }  else {
            const data: DbMessage = JSON.parse(response);
            if (data.type === "TRADE_ADDED") {
                console.log("adding trade data");
                console.log(data);
                const price =  parseFloat(data.data.price);
                const timestamp = new Date(data.data.timestamp);
                const qty = parseFloat(data.data.quantity);
                let id = data.data.id;
                const query = 'INSERT INTO markets (userId , trade_time, market , price , qty , volume , currency_code , f) VALUES ($1, $2 ,$3, $4, $5 , $6 ,$7 , $8)';
                
                const values = [id, timestamp, data.data.market , price , qty , parseFloat(data.data.quoteQuantity) , "INR" , data.data.isBuyerMaker];
                await pgClient.query(query, values);
            }
        }
    }

}

main();