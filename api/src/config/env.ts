import dotenv from 'dotenv';

dotenv.config();

export const config = {
  port: process.env.PORT || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  mongodbUri:
    process.env.MONGODB_URI ||
    'mongodb+srv://younesabourrig_db_user:c2Xyh6i4SXOH4fu7@cluster0.y8um8tz.mongodb.net/cases_management?retryWrites=true&w=majority',
};
