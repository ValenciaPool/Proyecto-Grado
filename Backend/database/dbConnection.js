import mongoose from "mongoose";
import logger from "../utils/logger.js";

export const dbConnection = () => {
    mongoose.connect(process.env.MONGO_URI, {
        dbName: "system_ips_db"
    }).then(() => {
        logger.info('Connected to Database')
    }).catch(err => {
        logger.error('Some error occured while connecting to Database:', err)
    })
}