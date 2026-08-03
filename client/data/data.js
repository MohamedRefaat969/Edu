  // Import the functions you need from the SDKs you need
  import { initializeApp } from "https://www.gstatic.com/firebasejs/12.13.0/firebase-app.js";
  import { getAnalytics } from "https://www.gstatic.com/firebasejs/12.13.0/firebase-analytics.js";
  import { GetDatabase } from "https://www.gstatic.com/firebasejs/12.13.0/firebase-database.js";

  // Your web app's Firebase configuration
  // For Firebase JS SDK v7.20.0 and later, measurementId is optional
  const firebaseConfig = {
    apiKey: "AIzaSyDiXoY9Q3EQDUpigi7ldO-PaBjkFGWSc9k",
    authDomain: "dashboard-db8a3.firebaseapp.com",
    databaseURL: "https://dashboard-db8a3-default-rtdb.firebaseio.com",
    projectId: "dashboard-db8a3",
    storageBucket: "dashboard-db8a3.firebasestorage.app",
    messagingSenderId: "1059988105926",
    appId: "1:1059988105926:web:9fa4629ef3aa98c7bd45c7",
    measurementId: "G-XDJP7DW27J"
  };

  // Initialize Firebase
  const app = initializeApp(firebaseConfig);
  const analytics = getAnalytics(app);
  const database = GetDatabase(app);

  export { database };