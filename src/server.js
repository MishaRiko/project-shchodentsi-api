import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import 'dotenv/config';
import { errors } from 'celebrate';
import routes from './routes/index.js';
import { connectMongoDB } from './db/connectToMongoDB.js';
import routes from './routes/index.js';
import { notFoundHandler, errorHandler } from './middlewares/index.js';


const app = express();
const PORT = process.env.PORT || 3000;

app.use(helmet());
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use(cookieParser());

app.use('/api', routes);

app.use(notFoundHandler);
app.use(errors());
app.use(errorHandler);

const start = async () => {
  await connectMongoDB();
  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
};

start();