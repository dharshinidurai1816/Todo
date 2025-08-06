// Shared script for login, register, and todos pages
const SERVER_URL = "http://localhost:8080";
const token = localStorage.getItem("token");

let currentPage = 0; // backend pages are 0-indexed
const pageSize = 5; // adjust this as needed


// Login page logic
function login() {
  const email=document.getElementById("email").value;
  const password=document.getElementById("password").value;

  fetch(`${SERVER_URL}/auth/login`,{
    method:"POST",
    headers:{"Content-Type": "application/json"},
    body: JSON.stringify({email,password}),
  })
  .then(response => {
    if(!response.ok){
     throw new Error(data.message || "login failed");
    }
    return response.json();
  })
  .then(data =>{
    localStorage.setItem("token",data.token);
    window.location.href="todos.html";
  }).catch(error => {
    alert(error.message);
  })


}

// Register page logic
function register() {
  const email=document.getElementById("email").value;
  const password=document.getElementById("password").value;

  fetch(`${SERVER_URL}/auth/register`,{
    method:"POST",
    headers:{"Content-Type": "application/json"},
    body: JSON.stringify({email,password}),
  })
  .then(response => {
    if(response.ok){
      alert("Registeres successfully! please login");
      window.location.href="login.html"
    }else{
      return response.json().then(data => {throw new Error(data.message || "registeration failed")});
    }
  }).catch(error => {
    alert(error.message);
  })


}

// Todos page logic
function createTodoCard(todo) {
  const card=document.createElement("div");
  card.className="todo-card";

  const checkbox=document.createElement("input");
  checkbox.type="checkbox";
  checkbox.checked=todo.isCompleted;
  checkbox.addEventListener("change",function(){
   const updatedTodo={...todo,isCompleted:checkbox.checked}
   updateTodoStatus(updatedTodo);
  });

  const span=document.createElement("span");
  span.textContent=todo.title;

  if(todo.isCompleted){
    span.style.textDecoration="line-through";
    span.style.color="#aaa";
  }
  
  const deleteBtn=document.createElement("button");
  deleteBtn.textContent="X";
  deleteBtn.onclick=function(){
    deleteTodo(todo.id);
  };

  card.appendChild(checkbox);
  card.appendChild(span);
  card.appendChild(deleteBtn);

  return card;
}

function loadTodos() {
  if(!token){
    alert("pls login first");
    window.location.href="login.html";
    return;
  }

  fetch(`${SERVER_URL}/api/v1/todo`,{
    method:"GET",
    headers:{
      Authorization: `Bearer ${token}`},
  })
  .then(response => {
    if(!response.ok){
     throw new Error(data.message || "failed to get todos");
    }
    return response.json();
  })
  .then((todos)=> {
    const todoList=document.getElementById("todo-list");
    todoList.innerHTML="";

    if(!todos || todos.length == 0){
      todoList.innerHTML=`<p id="empty-message>NO TODOS YET.ADD BELOW </p>`;
    }
    else{
      todos.forEach(todo => {
        todoList.appendChild(createTodoCard(todo));
      });
    }
  })
  .catch(error => {
    document.getElementById("todo-list").innerHTML = `<p style="color: red"> filed to load</p>`;
  })


}


function addTodo() {
  const inputElement = document.getElementById("new-todo");
  const todoText = inputElement.value.trim();

  if (!todoText) {
    alert("Todo cannot be empty");
    return;
  }

  fetch(`${SERVER_URL}/api/v1/todo/create`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({
      title: todoText,
      isCompleted: false
    })
  })
    .then(async (response) => {
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to add todo");
      }

      inputElement.value = ""; // clear input
      loadTodos();             // reload todos
    })
    .catch((error) => {
      alert("Error: " + error.message);
    });
}



function updateTodoStatus(todo) {
   fetch(`${SERVER_URL}/api/v1/todo`,{
    method:"PUT",
    headers:{
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`},
      body: JSON.stringify(todo)
  })
  .then(response => {
    if(!response.ok){
     throw new Error(data.message || "failed to update");
    }
    return response.json();
  })
  .then(response => loadTodos())
  .catch(error => {
    alert(error.message);
  })
}

function deleteTodo(id) {
  fetch(`${SERVER_URL}/api/v1/todo/${id}`,{
    method:"DELETE",
    headers:{Authorization: `Bearer ${token}`},
    
  })
  .then(response => {
    if(!response.ok){
     throw new Error(data.message || "failed to delete");
    }
    return response.text();
  })
  .then(response => loadTodos())
  .catch(error => {
    alert(error.message);
  })
}


// Page-specific initializations
document.addEventListener("DOMContentLoaded", function () {
    if (document.getElementById("todo-list")) {
        loadTodos();
    }
});
