require('dotenv').config();
const { MongoClient } = require('mongodb');
(async function(){
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/readnchoose';
  const client = new MongoClient(uri);
  try{
    await client.connect();
    const db = client.db();
    const colNames = await db.listCollections().toArray();
    console.log('Collections:', colNames.map(c=>c.name).join(', '));
    const coll = db.collection('sessions');
    const docs = await coll.find({}).toArray();
    console.log('Total sessions:', docs.length);
    const target = '69f308703c360e571ae32cd6';
    const matched = docs.filter(d=>{
      try{
        const s = JSON.parse(d.session);
        return JSON.stringify(s).includes(target);
      }catch(e){return false}
    });
    console.log('Sessions containing test user id:', matched.length);
    matched.forEach((d,i)=>{
      console.log('--- session', i, d._id);
      try{ console.log(JSON.parse(d.session)); } catch(e){ console.log(d.session); }
    });
  }catch(e){
    console.error('ERR', e);
  }finally{
    await client.close();
  }
})();
