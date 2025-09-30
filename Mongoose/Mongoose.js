const mongoose = require('mongoose')

mongoose.connect('mongodb://localhost:27017/Mongoose_Test')

// import mongoose from 'mongoose';
const { Schema } = mongoose;
const validator = require('validator');

const userSchema = new Schema({
    name: {type:String},
    email : {type:String,required:true,validate:{
        validator: function(e) {
            // if(!e.includes('@')) {
            //     throw new Error('This is not an Email')
            // }
            if(!validator.isEmail(e)) throw new Error('This is not an Email')
        }
    }},
    password : {type:String,required:true,trim:true},
    age: {type:Number,default:0}
})

//모델 만들기
const user = mongoose.model('user',userSchema)

//ex
const newUser = new user({
    name: '근쥐234',
    email: '근쥐@example.com',
    password: 'pw1234',
    // age: 30
})

//DATA SAVE
newUser.save().then((value)=>console.log('value', value))

//DATA SEARCH => find안에 조건 삽입 -_표시를 하면 해당 컬럼은 제외가능
// user.find({name: '찢'}).select('name email -_id')
// .then((value)=>console.log('All_DATA', value))