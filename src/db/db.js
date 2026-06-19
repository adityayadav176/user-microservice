import mongoose from "mongoose";
import { MONGO_DB_NAME } from "../constant/constant.js";

const connectToMongo = async() => {
    try {
       const connection = await mongoose.connect(`${process.env.MONGO_URL}/${MONGO_DB_NAME}`);
        console.log(`MongoDb Connected Successfully`, connection.connection.name);
    } catch (error) {
        console.log(`MongoDb Connecition Failed : ${error.message || error}`);
        process.exit(1);
    }
}

export {connectToMongo};