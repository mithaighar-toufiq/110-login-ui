"use strict";
var $=function(id){return document.getElementById(id);};
var mode="login";
var USERS_KEY="loginui-users", SESSION_KEY="loginui-session";
function loadUsers(){try{return JSON.parse(localStorage.getItem(USERS_KEY)||"{}");}catch(e){return {};}}
function saveUsers(u){localStorage.setItem(USERS_KEY,JSON.stringify(u));}
async function hashPassword(email,password){
  var data=new TextEncoder().encode(email.toLowerCase()+"::"+password);
  var buf=await crypto.subtle.digest("SHA-256",data);
  return Array.prototype.map.call(new Uint8Array(buf),function(b){return b.toString(16).padStart(2,"0");}).join("");
}
function setMode(m){
  mode=m;
  $("tabLogin").className=m==="login"?"on":"";
  $("tabSignup").className=m==="signup"?"on":"";
  $("nameField").hidden=m!=="signup";
  $("pwHint").hidden=m!=="signup";
  $("loginExtras").style.display=m==="login"?"flex":"none";
  $("formTitle").textContent=m==="login"?"Welcome back":"Create your account";
  $("formSub").textContent=m==="login"?"Log in with the account you created here.":"One minute, no email verification — this is a local demo.";
  $("submitBtn").textContent=m==="login"?"Log in":"Create account";
  $("password").autocomplete=m==="login"?"current-password":"new-password";
  $("err").textContent="";$("ok").textContent="";
}
$("tabLogin").onclick=function(){setMode("login");};
$("tabSignup").onclick=function(){setMode("signup");};
$("togglePw").onclick=function(){
  var p=$("password"),show=p.type==="password";
  p.type=show?"text":"password";
  $("togglePw").textContent=show?"Hide":"Show";
};
function validEmail(e){return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);}
function showDash(user,remembered){
  $("authPanel").hidden=true;$("dashPanel").hidden=false;
  $("avatar").textContent=(user.name||user.email).trim().charAt(0).toUpperCase();
  $("dashHello").textContent="Hello, "+(user.name||"there");
  $("dashEmail").textContent=user.email;
  $("dashSince").textContent=new Date(user.created).toLocaleDateString("en-IN");
  $("dashLogins").textContent=user.logins;
  $("dashSession").textContent=remembered?"Remembered":"This visit";
}
$("authForm").addEventListener("submit",async function(e){
  e.preventDefault();
  var name=$("name").value.trim(),email=$("email").value.trim().toLowerCase(),pw=$("password").value;
  $("err").textContent="";$("ok").textContent="";
  if(!validEmail(email)){$("err").textContent="Enter a valid email address.";$("email").focus();return;}
  if(!pw){$("err").textContent="Enter your password.";$("password").focus();return;}
  if(!window.crypto||!crypto.subtle){$("err").textContent="WebCrypto is unavailable in this browser context, so hashing cannot run.";return;}
  var users=loadUsers();
  if(mode==="signup"){
    if(name.length<2){$("err").textContent="Enter your name (at least 2 characters).";$("name").focus();return;}
    if(pw.length<8||!/[A-Za-z]/.test(pw)||!/[0-9]/.test(pw)){
      $("err").textContent="Password needs at least 8 characters, including a letter and a number.";return;}
    if(users[email]){$("err").textContent="An account with this email already exists here. Log in instead.";return;}
    users[email]={name:name,email:email,hash:await hashPassword(email,pw),created:Date.now(),logins:1};
    saveUsers(users);
    localStorage.setItem(SESSION_KEY,JSON.stringify({email:email,remembered:true}));
    showDash(users[email],true);
  }else{
    var user=users[email];
    if(!user){$("err").textContent="No account with this email on this device. Sign up first.";return;}
    var hash=await hashPassword(email,pw);
    if(hash!==user.hash){$("err").textContent="Wrong password. Try again.";$("password").focus();return;}
    user.logins=(user.logins||0)+1;users[email]=user;saveUsers(users);
    var remember=$("remember").checked;
    if(remember)localStorage.setItem(SESSION_KEY,JSON.stringify({email:email,remembered:true}));
    else{localStorage.removeItem(SESSION_KEY);sessionStorage.setItem(SESSION_KEY,JSON.stringify({email:email,remembered:false}));}
    showDash(user,remember);
  }
});
$("logout").onclick=function(){
  localStorage.removeItem(SESSION_KEY);sessionStorage.removeItem(SESSION_KEY);
  $("dashPanel").hidden=true;$("authPanel").hidden=false;
  $("password").value="";setMode("login");
  $("ok").textContent="Logged out. See you again.";
};
(function restore(){
  var raw=localStorage.getItem(SESSION_KEY)||sessionStorage.getItem(SESSION_KEY);
  if(!raw)return;
  try{
    var s=JSON.parse(raw),user=loadUsers()[s.email];
    if(user)showDash(user,!!s.remembered);
  }catch(e){/* corrupted session ignored */}
})();
