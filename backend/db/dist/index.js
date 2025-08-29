"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
const pg_1 = require("pg");
const redis_1 = require("redis");
const pgClient = new pg_1.Client({
    user: 'your_user',
    host: 'localhost',
    database: 'my_database',
    password: 'your_password',
    port: 5432,
});
pgClient.connect();
exports.default = pgClient;
function main() {
    return __awaiter(this, void 0, void 0, function* () {
        const redisClient = (0, redis_1.createClient)();
        yield redisClient.connect();
        console.log("connected to redis");
        while (true) {
            const response = yield redisClient.rPop("db_processor");
            if (!response) {
            }
            else {
                const data = JSON.parse(response);
                if (data.type === "TRADE_ADDED") {
                    console.log("adding trade data");
                    console.log(data);
                    const price = parseFloat(data.data.price);
                    const timestamp = new Date(data.data.timestamp);
                    const qty = parseFloat(data.data.quantity);
                    let id = data.data.id;
                    const query = 'INSERT INTO markets (userId , trade_time, market , price , qty , volume , currency_code , f) VALUES ($1, $2 ,$3, $4, $5 , $6 ,$7 , $8)';
                    const values = [id, timestamp, data.data.market, price, qty, parseFloat(data.data.quoteQuantity), "INR", data.data.isBuyerMaker];
                    yield pgClient.query(query, values);
                }
            }
        }
    });
}
main();
