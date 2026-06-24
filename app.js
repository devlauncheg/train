const USER = "admin";
const PASS = "123456";


let map = null;
let watchID = null;
let workoutTimer = null;


let distance = 0;
let lastPosition = null;
let startTime = null;


let currentSport = "RUN";



// LOGIN

function login(){


let username =
document.getElementById("username").value;


let password =
document.getElementById("password").value;



if(username === USER && password === PASS){



document.getElementById("login")
.classList.add("hidden");



document.getElementById("app")
.classList.remove("hidden");



page("home");

loadDashboard();

getWeather();

loadProfile();



}

else{


document.getElementById("error")
.innerHTML =
"Wrong Username or Password";


}


}






// PAGE

function page(name){



document.querySelectorAll("section")
.forEach(section=>{

section.classList.add("hidden");

});



document.getElementById(name)
.classList.remove("hidden");



if(name==="train"){

setTimeout(initMap,300);

}



if(name==="activities"){

loadActivities();

}



}







// SPORT

function changeSport(){



currentSport =
document.getElementById("sport").value;



if(currentSport==="RUN" ||
currentSport==="CYCLE"){


document.getElementById("gpsBox")
.classList.remove("hidden");


document.getElementById("manualBox")
.classList.add("hidden");


}

else{


document.getElementById("gpsBox")
.classList.add("hidden");


document.getElementById("manualBox")
.classList.remove("hidden");


}



}








// MAP


function initMap(){


if(map)return;



map =
L.map("map")
.setView(
[30.0444,31.2357],
14
);



L.tileLayer(

"https://tile.openstreetmap.org/{z}/{x}/{y}.png"

).addTo(map);


}









// START


function startWorkout(){



if(currentSport==="RUN" ||
currentSport==="CYCLE"){



initMap();


distance=0;

lastPosition=null;

startTime=new Date();




watchID =
navigator.geolocation.watchPosition(


position=>{


let lat =
position.coords.latitude;


let lon =
position.coords.longitude;



if(lastPosition){


distance += map.distance(

[
lastPosition.lat,
lastPosition.lon
],

[
lat,
lon
]

);


}




lastPosition={lat,lon};



map.setView(
[lat,lon],
16
);



L.marker([lat,lon])
.addTo(map);



updateTraining();



},



()=>{


alert("GPS permission required");


},


{

enableHighAccuracy:true

}


);



workoutTimer =
setInterval(updateTraining,1000);



}

else{


alert("Manual mode");


}



}










function updateTraining(){



let km =
distance/1000;



let seconds =
(new Date()-startTime)/1000;



document.getElementById("distance")
.innerHTML =
km.toFixed(2)+" KM";



document.getElementById("time")
.innerHTML =
formatTime(seconds);



document.getElementById("pace")
.innerHTML =
"PACE "+formatTime(seconds/km);



document.getElementById("speed")
.innerHTML =
"SPEED "+
(km/(seconds/3600))
.toFixed(1)
+" KM/H";



}











// STOP


function stopWorkout(){



if(watchID)

navigator.geolocation.clearWatch(watchID);



clearInterval(workoutTimer);



saveWorkout({


type:currentSport,


distance:
(distance/1000).toFixed(2),


time:
document.getElementById("time").innerHTML,


date:
new Date().toLocaleDateString()


});



loadDashboard();


alert("Workout Saved 🔥");


}









// MANUAL


function saveManual(){


saveWorkout({


type:currentSport,


distance:
document.getElementById("mDistance").value,


time:
document.getElementById("mTime").value,


pace:
document.getElementById("mPace").value,


watts:
document.getElementById("mWatts").value,


stroke:
document.getElementById("mStroke").value,


calories:
document.getElementById("mCalories").value,


date:
new Date().toLocaleDateString()


});



loadDashboard();


alert("Saved 🔥");


}









// STORAGE


function saveWorkout(data){


let workouts=getWorkouts();



workouts.push(data);



localStorage.setItem(

"workouts",

JSON.stringify(workouts)

);



}




function getWorkouts(){


return JSON.parse(

localStorage.getItem("workouts")

)

||[];


}









// DASHBOARD


function loadDashboard(){



let data=getWorkouts();



let total=0;



data.forEach(x=>{


total += Number(x.distance)||0;


});



document.getElementById("totalKm")
.innerHTML =
total.toFixed(1);



document.getElementById("totalWorkouts")
.innerHTML =
data.length;



document.getElementById("load")
.innerHTML =
data.length*85;



analysis(data);



drawChart();



document.getElementById("weeklyGoal")
.value =
Math.min(total,20);



document.getElementById("monthlyGoal")
.value =
Math.min(total,100);



}










// ANALYSIS


function analysis(data){


let box =
document.getElementById("analysis");



if(data.length===0){


box.innerHTML =
"No workouts yet";


return;


}



let total=0;


data.forEach(x=>{


total+=Number(x.distance)||0;


});



box.innerHTML =


`
🏋 Sessions:
${data.length}

<br>

📍 Distance:
${total.toFixed(1)} KM

<br>

🔥 Keep improving

`;



}









// WEATHER


function getWeather(){



let weatherBox =
document.getElementById("weather");



navigator.geolocation.getCurrentPosition(pos=>{


fetch(

`https://api.open-meteo.com/v1/forecast?latitude=${pos.coords.latitude}&longitude=${pos.coords.longitude}&current_weather=true`

)



.then(r=>r.json())


.then(data=>{


weatherBox.innerHTML =

data.current_weather.temperature+
"°C<br>Wind "+
data.current_weather.windspeed+
" km/h";



})

.catch(()=>{


weatherBox.innerHTML =
"Weather unavailable";


});



},()=>{


weatherBox.innerHTML =
"Location disabled";


});



}










// ACTIVITIES + DELETE


function loadActivities(){



let box =
document.getElementById("activityList");


box.innerHTML="";



let data=getWorkouts();



data.reverse().forEach((x,index)=>{


box.innerHTML +=


`

<div class="activity">


<h3>

${x.type}

</h3>


<p>

${x.distance} KM

</p>


<p>

${x.time || ""}

</p>



<small>

${x.date}

</small>



<button onclick="deleteWorkout(${data.length-1-index})">

🗑 Delete

</button>



</div>

`;



});



}









function deleteWorkout(index){



let data=getWorkouts();



if(confirm("Delete this workout?")){


data.splice(index,1);



localStorage.setItem(

"workouts",

JSON.stringify(data)

);



loadActivities();


loadDashboard();



}


}










// PROFILE


function uploadImage(e){



let reader=new FileReader();



reader.onload=function(){


document.getElementById("profileImage")
.src =
reader.result;



localStorage.setItem(

"profileImage",

reader.result

);



};



reader.readAsDataURL(
e.target.files[0]
);



}




function loadProfile(){


let img =
localStorage.getItem("profileImage");



if(img)

document.getElementById("profileImage")
.src=img;



}











// SHARE


function shareWorkout(){



let text =


`
⚡ HIGH PERFORMANCE

${currentSport}

Distance:
${(distance/1000).toFixed(2)} KM

Workout Complete 🔥
`;



if(navigator.share){



navigator.share({

title:"Workout",

text:text


});


}

else{


alert(text);


}



}










// CHART


function drawChart(){



let canvas =
document.getElementById("chart");


if(!canvas)return;



let data=getWorkouts();



new Chart(canvas,{

type:"line",


data:{


labels:
data.map(x=>x.date),



datasets:[{


label:"KM",


data:
data.map(x=>x.distance)


}]


}


});



}








function formatTime(seconds){



if(!isFinite(seconds))

return "00:00";



let min =
Math.floor(seconds/60);


let sec =
Math.floor(seconds%60);



return

(min<10?"0":"")
+min+
":"+
(sec<10?"0":"")
+sec;



}