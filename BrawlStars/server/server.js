const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const morgan = require('morgan');
require('dotenv').config();

const app = express();
const port = Number(process.env.PORT) || 6700;
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

app.use('/api/brawlers', require('./routes/brawlers'));

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB connected');
    app.listen(port, () =>
      console.log(`Server on http://localhost:${port}`)
    );
  })
  .catch(err => console.error(err));