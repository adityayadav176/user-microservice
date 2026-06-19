import dotenv from "dotenv"
import {app} from "./app.js"
import { connectToMongo } from "./src/db/db.js";
import { APP_NAME } from "./src/constant/constant.js";

dotenv.config();

const PORT = process.env.PORT

connectToMongo()
.then(() => {
    app.listen(process.env.PORT || 9000, () => {
         console.log(`${APP_NAME} is Running On Port : ${PORT || 9000}`);
         console.log(`Server URL: http://localhost:${PORT || 9000}`);
    })
}).catch((error) => {
    console.log(`MongoDb Connection Failed : ${error?.message || error}`)
})