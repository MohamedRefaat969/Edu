import { database } from ' ./data.js';
import { ref, set } from "https://www.gstatic.com/firebasejs/12.13.0/firebase-database.js" ;

import { getDatabase, ref, set } from "firebase/database";

function writeUserData(userId, firstname, lastname,) {
  set(ref(db, 'users/' + userId), {
    firstname: firstname,
    lastname: lastname,
  })
   .then (()  =>{
    alert ('data send successfully');

   })
   .catch ((error)  =>{
    alert (error);
   })

}

document.getElementById('UserForm').addEventListener ('Submit' , event =>  {
event.preventDefault();
const firstname = document.getElementById('fname').value;
const lastname = document.getElementById('lname').value;
const userId = new Date().getTime().toString();
writeUserData(userId , firstname , lastmame );


});



