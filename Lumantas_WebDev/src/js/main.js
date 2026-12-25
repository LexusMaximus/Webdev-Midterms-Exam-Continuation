const API_URL = "http://127.0.0.1:8000";

// js navigate through webpage (from index.html)
function goToLogin() {
  // index.html is outside the pages folder so we need pages/ first
  document.location.href = 'pages/login.html';
}

function goToSignup() {
  document.location.href = 'pages/signup.html';
}

// sends you to login if you are not logged in
function checkLogin() {
  if (!localStorage.getItem('username')) {
    alert('please login first');
    document.location.href = 'login.html';
    return false;
  }
  return true;
}

// ---------- login ----------

async function doLogin() {
  var user = document.getElementById('username').value;
  var pass = document.getElementById('password').value;

  try {
    var res = await axios.post(API_URL + '/login', { username: user, password: pass });
    localStorage.setItem('username', res.data.username);
    localStorage.setItem('role', res.data.role);
    document.location.href = 'feed.html';
  } catch (error) {
    if (error.response) {
      document.getElementById('error_msg').innerHTML = error.response.data.detail;
    } else {
      document.getElementById('error_msg').innerHTML = 'cant reach the server';
    }
  }
}

// ---------- signup ----------

async function doSignup() {
  var name = document.getElementById('signup_name').value;
  var email = document.getElementById('signup_email').value;
  var pass1 = document.getElementById('signup_pass').value;
  var pass2 = document.getElementById('signup_pass2').value;

  if (name == '' || email == '' || pass1 == '') {
    document.getElementById('error_msg').innerHTML = 'fill in everything pls';
    return;
  }

  if (pass1 != pass2) {
    document.getElementById('error_msg').innerHTML = 'passwords dont match';
    return;
  }

  try {
    var res = await axios.post(API_URL + '/register', { username: name, password: pass1 });
    localStorage.setItem('username', res.data.username);
    localStorage.setItem('role', res.data.role);
    alert('account made for ' + res.data.username + '!');
    document.location.href = 'feed.html';
  } catch (error) {
    if (error.response) {
      document.getElementById('error_msg').innerHTML = error.response.data.detail;
    } else {
      document.getElementById('error_msg').innerHTML = 'cant reach the server';
    }
  }
}

// ---------- logout ----------

function doLogout() {
  localStorage.clear();
  document.location.href = 'login.html';
}

// ---------- feed ----------

// makes a new post when you click the post button
function makePost() {
  var text = document.getElementById('new_post_text').value;

  // dont post if its empty
  if (text == '') {
    alert('type something first');
    return;
  }

  // build the html for the new post as a string
  var newPost = "<div class='post'>";
  newPost = newPost + "<div id='row'>";
  newPost = newPost + "<div class='avatar_small'></div>";
  newPost = newPost + "<div class='post_name'>admin</div>";
  newPost = newPost + "</div>";
  newPost = newPost + "<div class='post_text'>" + text + "</div>";
  newPost = newPost + "<button onclick='likePost(this)' data-likes='0'>Like (0)</button>";
  newPost = newPost + "</div>";

  // put new post on TOP of the others
  var feed = document.getElementById('feed_area');
  feed.innerHTML = newPost + feed.innerHTML;

  // clear the box
  document.getElementById('new_post_text').value = '';
}

// adds 1 to the like button that was clicked
function likePost(btn) {
  // the number is saved in the data-likes thing on the button
  var num = parseInt(btn.getAttribute('data-likes'));
  num = num + 1;
  btn.setAttribute('data-likes', num);
  btn.innerHTML = 'Like (' + num + ')';
}

// ---------- settings ----------

// save button on settings page
function saveSettings() {
  var newName = document.getElementById('set_name').value;
  var newBio = document.getElementById('set_bio').value;

  // doesnt really save, just shows a message
  document.getElementById('save_msg').innerHTML = 'saved! (name: ' + newName + ')';
  console.log('bio is now ' + newBio);
}

// changes the background color depending on the dropdown
function changeTheme() {
  var theme = document.getElementById('theme_pick').value;

  if (theme == 'light') {
    document.body.style.backgroundColor = 'powderblue';
  } else if (theme == 'dark') {
    document.body.style.backgroundColor = 'gray';
  } else {
    document.body.style.backgroundColor = 'pink';
  }
}