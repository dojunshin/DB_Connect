const { MongoClient, ServerApiVersion } = require("mongodb");

const uri = 'mongodb://localhost:27017'

const client = new MongoClient(uri)

async function run () {
    try {
        await client.connect();
        const database = client.db('first_DB');
        const users = database.collection('users')

        //DATA INSERT
        // const doc = { name: "Jun", age : 36 };
        // const userData = await users.insertOne(doc)

        const userlist = [
            {
                name: "A_USER",
                age : 20
            },
            {
                name: "B_USER",
                age : 30
            }]

        // const userData = await users.insertMany(userlist)
        // console.log(userData)

        //CRUD Study
        // const userDataFind = await users.find({age:{$gte:30, $lt:40}}).toArray()
        // const userDataFindName = await users.find({name: /U/ }).toArray()
        // const userUpdate = await users.updateOne({name:'A_USER'},{$set:{age: 21}})
        // const usersUpdate = await users.updateMany({name: /U/i},{$set:{age:22}})
        // const usersFind = await users.find({name:{$in:[/u/,/U/]}}).toArray()
        // const userDelete = await users.deleteOne({name:'B_USER'})
        console.log(userDelete)

    } finally {
        await client.close();
    }
}

run()


