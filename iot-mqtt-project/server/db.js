// Luu tru: uu tien MongoDB, neu khong ket noi duoc thi dung file JSON (khong can cai gi them)
const fs = require('fs');
const path = require('path');
const { MongoClient } = require('mongodb');
const cfg = require('../config');

const FILE = path.join(__dirname, 'data.json');
const MAX_FILE_ROWS = 5000;

async function createStore() {
  try {
    const client = new MongoClient(cfg.MONGO_URI, { serverSelectionTimeoutMS: 2000 });
    await client.connect();
    const col = client.db(cfg.MONGO_DB).collection('readings');
    await col.createIndex({ time: -1 });
    console.log('[DB] Dang dung MongoDB:', cfg.MONGO_URI);
    return {
      type: 'mongodb',
      async insert(doc) { await col.insertOne({ ...doc }); },
      async latest(limit) {
        const rows = await col.find({}, { projection: { _id: 0 } }).sort({ time: -1 }).limit(limit).toArray();
        return rows.reverse();
      },
    };
  } catch (e) {
    console.log('[DB] Khong co MongoDB (' + e.message + ') -> dung file JSON:', FILE);
    let rows = [];
    try { rows = JSON.parse(fs.readFileSync(FILE, 'utf8')); } catch (_) {}
    let timer = null;
    const save = () => {
      clearTimeout(timer);
      timer = setTimeout(() => fs.writeFile(FILE, JSON.stringify(rows), () => {}), 1000);
    };
    return {
      type: 'json-file',
      async insert(doc) {
        rows.push({ ...doc });
        if (rows.length > MAX_FILE_ROWS) rows.shift();
        save();
      },
      async latest(limit) { return rows.slice(-limit); },
    };
  }
}

module.exports = { createStore };
